import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { generateMemberNumber } from '@/lib/member-utils';
import { Gender, MemberStatus, MaritalStatus, FamilyRole } from '@prisma/client';

function parseDateSafe(val: any): Date | null {
  if (!val) return null;
  if (val instanceof Date && !isNaN(val.getTime())) return val;
  if (typeof val === 'number') {
    // Excel serial number
    const date = new Date((val - 25569) * 86400 * 1000);
    return isNaN(date.getTime()) ? null : date;
  }
  const str = String(val).trim();
  if (!str) return null;

  // DD/MM/YYYY
  if (str.includes('/')) {
    const parts = str.split('/');
    if (parts.length === 3) {
      const d = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const y = parseInt(parts[2], 10);
      const date = new Date(y, m, d);
      if (!isNaN(date.getTime())) return date;
    }
  }

  // YYYY-MM-DD
  const date = new Date(str);
  return isNaN(date.getTime()) ? null : date;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const role = (session.user as any).role;
    if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY') {
      return NextResponse.json(
        { error: 'Seul le pasteur, le secrétariat ou l\'administrateur peut importer des dossiers.' },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const isPreview = formData.get('preview') === 'true';

    if (!file) {
      return NextResponse.json({ error: 'Aucun fichier transmis.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileName = file.name.toLowerCase();

    let rawRows: any[] = [];

    if (fileName.endsWith('.csv')) {
      const csvText = buffer.toString('utf-8');
      const parseResult = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (h) => h.trim(),
      });
      rawRows = parseResult.data;
    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const firstSheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[firstSheetName];
      rawRows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    } else {
      return NextResponse.json(
        { error: 'Format de fichier non supporté. Veuillez utiliser un fichier CSV ou Excel (.xlsx).' },
        { status: 400 }
      );
    }

    if (!rawRows || rawRows.length === 0) {
      return NextResponse.json({ error: 'Le fichier ne contient aucune ligne de données.' }, { status: 400 });
    }

    const errors: { row: number; name: string; message: string }[] = [];
    const duplicates: { row: number; name: string; reason: string; existingMatricule?: string }[] = [];
    const validRows: any[] = [];
    let importedCount = 0;

    // Récupérer les ministères pour liaison
    const ministries = await prisma.ministry.findMany();
    const ministryMap = new Map<string, string>();
    for (const m of ministries) {
      ministryMap.set(m.name.toLowerCase(), m.id);
      ministryMap.set(m.code.toLowerCase(), m.id);
    }

    for (let i = 0; i < rawRows.length; i++) {
      const row = rawRows[i];
      const rowIndex = i + 2;

      const lastName = (row['Nom'] || row['nom'] || row['LAST_NAME'] || '').trim();
      const firstName = (row['Prenom'] || row['Prénom'] || row['prenom'] || row['FIRST_NAME'] || '').trim();

      if (!lastName || !firstName) {
        errors.push({
          row: rowIndex,
          name: `${lastName} ${firstName}`.trim() || 'Inconnu',
          message: 'Nom ou prénom manquant.',
        });
        continue;
      }

      const birthDate = parseDateSafe(row['DateNaissance'] || row['Date de naissance'] || row['date_naissance']);
      if (!birthDate) {
        errors.push({
          row: rowIndex,
          name: `${firstName} ${lastName}`,
          message: 'Date de naissance manquante ou format invalide (utiliser YYYY-MM-DD ou DD/MM/YYYY).',
        });
        continue;
      }

      const phone = (row['Telephone'] || row['Téléphone'] || row['phone'] || '').trim() || null;
      const email = (row['Email'] || row['email'] || '').trim() || null;

      // Détection de doublons stricts
      const orConditions: any[] = [];
      if (phone) orConditions.push({ phone });
      if (email) orConditions.push({ email });
      orConditions.push({
        firstName: { equals: firstName, mode: 'insensitive' as const },
        lastName: { equals: lastName, mode: 'insensitive' as const },
        birthDate: birthDate,
      });

      const existing = await prisma.member.findFirst({
        where: {
          OR: orConditions,
        },
        select: { id: true, memberNumber: true, firstName: true, lastName: true },
      });

      if (existing) {
        duplicates.push({
          row: rowIndex,
          name: `${firstName} ${lastName}`,
          reason: `Fidèle déjà présent dans la base de données.`,
          existingMatricule: existing.memberNumber,
        });
        continue;
      }

      // Sexe
      const rawGender = (row['Sexe'] || row['Genre'] || row['gender'] || '').toUpperCase().trim();
      const gender = rawGender.startsWith('F') ? Gender.FEMALE : Gender.MALE;

      // Statut membre
      const rawStatus = (row['Statut'] || '').toUpperCase().trim();
      let status: MemberStatus = MemberStatus.ACTIVE;
      if (rawStatus.includes('ETUDE') || rawStatus.includes('AILLEURS')) {
        status = MemberStatus.STUDYING_WORKING_AWAY;
      } else if (rawStatus.includes('TRANSF')) {
        status = MemberStatus.TRANSFERRED;
      } else if (rawStatus.includes('INACTIF')) {
        status = MemberStatus.INACTIVE;
      }

      // Statut matrimonial
      const rawMarital = (row['StatutMatrimonial'] || row['EtatCivil'] || '').toUpperCase().trim();
      let maritalStatus: MaritalStatus = MaritalStatus.SINGLE;
      if (rawMarital.includes('MARI')) maritalStatus = MaritalStatus.MARRIED;
      else if (rawMarital.includes('VEUF')) maritalStatus = MaritalStatus.WIDOWED;
      else if (rawMarital.includes('DIVORC')) maritalStatus = MaritalStatus.DIVORCED;

      // Dates spirituelles
      const weddingDate = parseDateSafe(row['DateMariage']);
      const conversionDate = parseDateSafe(row['DateConversion']);
      const baptismDate = parseDateSafe(row['DateBapteme'] || row['DateBaptême']);

      // Famille obligatoire : si vide, auto-créer 'Famille LASTNAME'
      const familyName = (row['FamilleNom'] || row['Famille'] || `Famille ${lastName.toUpperCase()}`).trim();

      // Rôle familial
      const rawFamilyRole = (row['FamilleRole'] || '').toUpperCase().trim();
      let familyRole: FamilyRole = FamilyRole.OTHER;
      if (rawFamilyRole.includes('CHEF')) familyRole = FamilyRole.HEAD;
      else if (rawFamilyRole.includes('CONJOINT') || rawFamilyRole.includes('EPOUS')) familyRole = FamilyRole.SPOUSE;
      else if (rawFamilyRole.includes('ENFANT')) familyRole = FamilyRole.CHILD;

      const preparedRow = {
        firstName,
        lastName,
        maidenName: (row['NomJeuneFille'] || '').trim() || null,
        birthDate,
        gender,
        phone,
        email,
        address: (row['Adresse'] || '').trim() || null,
        neighborhood: (row['Quartier'] || '').trim() || null,
        maritalStatus,
        weddingDate,
        conversionDate,
        baptismDate,
        status,
        familyName,
        familyRole,
        notes: (row['Notes'] || '').trim() || null,
        ministriesStr: (row['Ministeres'] || row['Ministères'] || '').trim(),
      };

      validRows.push(preparedRow);

      // Si c'est seulement la prévisualisation (Step 2), on ne persiste rien
      if (isPreview) {
        continue;
      }

      // Mode Confirmer (Step 3) : insertion effective
      try {
        let family = await prisma.family.findFirst({
          where: { name: { equals: familyName, mode: 'insensitive' as const } },
        });
        if (!family) {
          family = await prisma.family.create({
            data: {
              name: familyName,
              address: preparedRow.address,
            },
          });
        }

        const memberNumber = await generateMemberNumber();

        const newMember = await prisma.member.create({
          data: {
            memberNumber,
            firstName: preparedRow.firstName,
            lastName: preparedRow.lastName,
            maidenName: preparedRow.maidenName,
            birthDate: preparedRow.birthDate,
            gender: preparedRow.gender,
            phone: preparedRow.phone,
            email: preparedRow.email,
            address: preparedRow.address,
            neighborhood: preparedRow.neighborhood,
            maritalStatus: preparedRow.maritalStatus,
            weddingDate: preparedRow.weddingDate,
            conversionDate: preparedRow.conversionDate,
            baptismDate: preparedRow.baptismDate,
            status: preparedRow.status,
            familyId: family.id,
            familyRole: preparedRow.familyRole,
            notes: preparedRow.notes,
          },
        });

        // Association aux ministères
        if (preparedRow.ministriesStr) {
          const parts = preparedRow.ministriesStr.split(/[,;]/);
          for (const p of parts) {
            const cleanP = p.trim().toLowerCase();
            for (const [key, id] of Array.from(ministryMap.entries())) {
              if (key.includes(cleanP) || cleanP.includes(key)) {
                await prisma.membershipInMinistry.upsert({
                  where: {
                    memberId_ministryId: {
                      memberId: newMember.id,
                      ministryId: id,
                    },
                  },
                  create: {
                    memberId: newMember.id,
                    ministryId: id,
                    roleInMinistry: 'Membre',
                  },
                  update: {},
                });
                break;
              }
            }
          }
        }

        importedCount++;
      } catch (err: any) {
        errors.push({
          row: rowIndex,
          name: `${firstName} ${lastName}`,
          message: `Erreur d'insertion : ${err.message}`,
        });
      }
    }

    // Si prévisualisation
    if (isPreview) {
      return NextResponse.json({
        preview: true,
        totalRows: rawRows.length,
        validCount: validRows.length,
        duplicateCount: duplicates.length,
        errorCount: errors.length,
        sampleValidRows: validRows.slice(0, 10).map((r) => ({
          name: `${r.firstName} ${r.lastName}`,
          gender: r.gender,
          birthDate: r.birthDate.toISOString().split('T')[0],
          phone: r.phone,
          familyName: r.familyName,
        })),
        duplicates,
        errors,
      });
    }

    // Log d'audit
    await prisma.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: 'BATCH_IMPORT_MEMBERS',
        targetType: 'MEMBER',
        targetId: 'BATCH',
        details: JSON.stringify({
          fileName,
          totalRows: rawRows.length,
          importedCount,
          duplicateCount: duplicates.length,
          errorCount: errors.length,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      totalRows: rawRows.length,
      importedCount,
      duplicateCount: duplicates.length,
      errorCount: errors.length,
      duplicates,
      errors,
    });
  } catch (err: any) {
    console.error('Erreur import fichier:', err);
    return NextResponse.json({ error: 'Erreur lors du traitement du fichier d\'import.' }, { status: 500 });
  }
}
