import { PrismaClient, Role, Gender, MemberStatus, MaritalStatus, FamilyRole, ServiceType, AttendanceStatus, AlertStatus, PrayerStatus, CertificateType, CertificateStatus, MessageType, ChurchMembershipStatus, AgeCategory, ActivitySector } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Nettoyage de la base de données... ---');
  await prisma.passwordResetToken.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.systemMessage.deleteMany();
  await prisma.membershipCard.deleteMany();
  await prisma.certificateRequest.deleteMany();
  await prisma.prayerRequest.deleteMany();
  await prisma.servicePlan.deleteMany();
  await prisma.absenceAlert.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.pastoralNote.deleteMany();
  await prisma.membershipInMinistry.deleteMany();
  await prisma.ministryLeader.deleteMany();
  await prisma.service.deleteMany();
  await prisma.ministry.deleteMany();
  await prisma.user.deleteMany();
  await prisma.member.deleteMany();
  await prisma.neighborhood.deleteMany();
  await prisma.family.deleteMany();

  console.log('--- Création des Quartiers de Pignon ---');
  const neighborhoods = await Promise.all([
    prisma.neighborhood.create({ data: { name: 'Lacoste', code: 'LACOSTE', description: 'Zone Lacoste, Pignon' } }),
    prisma.neighborhood.create({ data: { name: 'Centre-ville', code: 'CENTRE', description: 'Centre-ville de Pignon' } }),
    prisma.neighborhood.create({ data: { name: 'Savane Plate', code: 'SAVANE_PLATE', description: 'Zone Savane Plate' } }),
    prisma.neighborhood.create({ data: { name: 'Guichard', code: 'GUICHARD', description: 'Zone Guichard' } }),
    prisma.neighborhood.create({ data: { name: 'Barrière Battant', code: 'BARRIERE_BATTANT', description: 'Zone Barrière Battant' } }),
    prisma.neighborhood.create({ data: { name: 'Pignon Haut', code: 'PIGNON_HAUT', description: 'Zone Pignon Haut' } }),
    prisma.neighborhood.create({ data: { name: 'Nan Palmis', code: 'NAN_PALMIS', description: 'Zone Nan Palmis' } }),
    prisma.neighborhood.create({ data: { name: 'La Belle Mère', code: 'BELLE_MERE', description: 'Zone La Belle Mère' } }),
  ]);
  const neighborhoodByName = Object.fromEntries(neighborhoods.map(n => [n.name, n]));

  console.log('--- Création des Ministères & Chorales de l\'EBJP ---');
  const ministries = await Promise.all([
    prisma.ministry.create({
      data: {
        code: 'JEUNESSE',
        name: 'La Jeunesse',
        description: 'Département de la jeunesse chrétienne de l\'Église Baptiste Jérusalem de Pignon.',
      }
    }),
    prisma.ministry.create({
      data: {
        code: 'CHORALE_SERAPHINS',
        name: 'Chœur des Séraphins',
        description: 'Chorale d\'adoration et de louange.',
      }
    }),
    prisma.ministry.create({
      data: {
        code: 'CHORALE_SHEKINAH',
        name: 'Chorale Shekinah',
        description: 'Chorale Shekinah de l\'EBJP.',
      }
    }),
    prisma.ministry.create({
      data: {
        code: 'CHORALE_PHILADELPHIE',
        name: 'Chorale Philadelphie',
        description: 'Chorale Philadelphie de l\'EBJP.',
      }
    }),
    prisma.ministry.create({
      data: {
        code: 'CHORALE_MARANATHA',
        name: 'Chorale Maranatha',
        description: 'Chorale Maranatha de l\'EBJP.',
      }
    }),
    prisma.ministry.create({
      data: {
        code: 'CHORALE_SAINTETE',
        name: 'Chorale Sainteté Divine',
        description: 'Chorale Sainteté Divine de l\'EBJP.',
      }
    }),
    prisma.ministry.create({
      data: {
        code: 'CHORALE_PHARE',
        name: 'Chorale Phare',
        description: 'Chorale Le Phare de l\'EBJP.',
      }
    }),
    prisma.ministry.create({
      data: {
        code: 'CHORALE_ENFANTS',
        name: 'Chorale des Enfants',
        description: 'Chorale des enfants de l\'École du Dimanche.',
      }
    }),
    prisma.ministry.create({
      data: {
        code: 'MUSIQUE',
        name: 'Musique & Orchestre',
        description: 'Instrumentistes, pianistes, guitaristes, batteurs et direction musicale.',
      }
    }),
    prisma.ministry.create({
      data: {
        code: 'ECOLE_DIMANCHE',
        name: 'École Dominicale (EDD)',
        description: 'Département de l\'École du Dimanche : formation biblique des enfants et des adultes.',
      }
    }),
    prisma.ministry.create({
      data: {
        code: 'EVANGELISATION',
        name: 'Évangélisation',
        description: 'Équipe missionnaire, campagnes en plein air et visites dans les quartiers de Pignon.',
      }
    }),
    prisma.ministry.create({
      data: {
        code: 'VISITE_CONSOLATION',
        name: 'Visite & Consolation',
        description: 'Visite aux malades, personnes âgées, personnes endeuillées et assistance fraternelle.',
      }
    }),
  ]);

  const ministryByCode = Object.fromEntries(ministries.map(m => [m.code, m]));

  console.log('--- Création des Familles ---');
  const famJeanBaptiste = await prisma.family.create({
    data: {
      name: 'Famille Jean-Baptiste',
      address: 'Rue Principale, Face École Nationale',
      phone: '+509 3700-1001',
      notes: 'Famille engagée depuis la fondation du quartier.',
    }
  });

  const famPierreLouis = await prisma.family.create({
    data: {
      name: 'Famille Pierre-Louis',
      address: 'Quartier Savane Plate',
      phone: '+509 3700-1002',
    }
  });

  const famSaintFleur = await prisma.family.create({
    data: {
      name: 'Famille Saint-Fleur',
      address: 'Zone Guichard',
      phone: '+509 3700-1003',
    }
  });

  const famDesrosiers = await prisma.family.create({
    data: {
      name: 'Famille Desrosiers',
      address: 'Pignon Haut',
      phone: '+509 3700-1004',
    }
  });

  const famCharles = await prisma.family.create({
    data: {
      name: 'Famille Charles',
      address: 'Barrière Battant',
      phone: '+509 3700-1005',
    }
  });

  console.log('--- Création des Membres ---');
  // Mot de passe standard haché
  const adminPasswordHash = await bcrypt.hash('Admin2026!', 10);
  const defaultPasswordHash = await bcrypt.hash('Password2026!', 10);
  const pastorPasswordHash = await bcrypt.hash('Pasteur2026!', 10);
  const secretaryPasswordHash = await bcrypt.hash('Secretariat2026!', 10);
  const leaderPasswordHash = await bcrypt.hash('Jeunesse2026!', 10);
  const memberPasswordHash = await bcrypt.hash('Membre2026!', 10);

  // 1. Pasteur Principal
  const memberPastor = await prisma.member.create({
    data: {
      memberNumber: 'EBJP-2015-0001',
      firstName: 'Emmanuel',
      lastName: 'Jean-Baptiste',
      birthDate: new Date('1972-04-14'),
      gender: Gender.MALE,
      phone: '+509 3700-1111',
      email: 'pasteur@ebjpignon.org',
      address: 'Rue Principale, Face École Nationale',
      neighborhood: 'Centre-ville',
      maritalStatus: MaritalStatus.MARRIED,
      weddingDate: new Date('1998-07-18'),
      conversionDate: new Date('1988-03-20'),
      baptismDate: new Date('1988-12-25'),
      status: MemberStatus.ACTIVE,
      familyId: famJeanBaptiste.id,
      familyRole: FamilyRole.HEAD,
      notes: 'Pasteur titulaire de l\'église depuis 2015.',
    }
  });

  // 2. Épouse du Pasteur
  const memberPastorWife = await prisma.member.create({
    data: {
      memberNumber: 'EBJP-2015-0002',
      firstName: 'Marie Rose',
      lastName: 'Jean-Baptiste',
      maidenName: 'Augustin',
      birthDate: new Date('1976-09-17'), // Anniversaire AUJOURD'HUI pour tester le widget d'anniversaire !
      gender: Gender.FEMALE,
      phone: '+509 3700-1112',
      email: 'marierose.jb@ebjpignon.org',
      address: 'Rue Principale, Face École Nationale',
      neighborhood: 'Centre-ville',
      maritalStatus: MaritalStatus.MARRIED,
      weddingDate: new Date('1998-07-18'),
      conversionDate: new Date('1990-05-12'),
      baptismDate: new Date('1990-11-04'),
      status: MemberStatus.ACTIVE,
      familyId: famJeanBaptiste.id,
      familyRole: FamilyRole.SPOUSE,
    }
  });

  // 3. Fille aînée du Pasteur (Étudiante à Cap-Haïtien - statut mobilité)
  const memberPastorChild1 = await prisma.member.create({
    data: {
      memberNumber: 'EBJP-2020-0015',
      firstName: 'Ruth',
      lastName: 'Jean-Baptiste',
      birthDate: new Date('2002-08-11'),
      gender: Gender.FEMALE,
      phone: '+509 3700-1113',
      email: 'ruth.jb@gmail.com',
      address: 'Cap-Haïtien (Campus Universitaire)',
      neighborhood: 'Centre-ville',
      maritalStatus: MaritalStatus.SINGLE,
      conversionDate: new Date('2014-06-15'),
      baptismDate: new Date('2015-01-11'),
      status: MemberStatus.STUDYING_WORKING_AWAY,
      familyId: famJeanBaptiste.id,
      familyRole: FamilyRole.CHILD,
      notes: 'Étudiante en sciences infirmières à Cap-Haïtien. Rentre pour les vacances.',
    }
  });

  // 4. Fils mineur du Pasteur (< 18 ans, pas de compte autonome)
  const memberPastorChild2 = await prisma.member.create({
    data: {
      memberNumber: 'EBJP-2023-0045',
      firstName: 'David',
      lastName: 'Jean-Baptiste',
      birthDate: new Date('2012-05-22'), // ~14 ans (mineur)
      gender: Gender.MALE,
      neighborhood: 'Centre-ville',
      status: MemberStatus.ACTIVE,
      familyId: famJeanBaptiste.id,
      familyRole: FamilyRole.CHILD,
      notes: 'Élève à l\'École du Dimanche classe des Cadets.',
    }
  });

  // 5. Secrétaire de l'église
  const memberSecretary = await prisma.member.create({
    data: {
      memberNumber: 'EBJP-2017-0010',
      firstName: 'Guirlene',
      lastName: 'Pierre-Louis',
      birthDate: new Date('1985-11-20'),
      gender: Gender.FEMALE,
      phone: '+509 3700-2222',
      email: 'secretariat@ebjpignon.org',
      address: 'Quartier Savane Plate',
      neighborhood: 'Savane Plate',
      maritalStatus: MaritalStatus.MARRIED,
      weddingDate: new Date('2010-12-18'),
      conversionDate: new Date('2000-08-14'),
      baptismDate: new Date('2001-04-15'),
      status: MemberStatus.ACTIVE,
      familyId: famPierreLouis.id,
      familyRole: FamilyRole.HEAD,
      notes: 'Secrétaire administrative permanente.',
    }
  });

  // 6. Mari de la secrétaire
  const memberSecretaryHusband = await prisma.member.create({
    data: {
      memberNumber: 'EBJP-2017-0011',
      firstName: 'Jean Claude',
      lastName: 'Pierre-Louis',
      birthDate: new Date('1982-03-05'),
      gender: Gender.MALE,
      phone: '+509 3700-2223',
      address: 'Quartier Savane Plate',
      neighborhood: 'Savane Plate',
      maritalStatus: MaritalStatus.MARRIED,
      weddingDate: new Date('2010-12-18'),
      conversionDate: new Date('1999-04-10'),
      baptismDate: new Date('2000-01-09'),
      status: MemberStatus.ACTIVE,
      familyId: famPierreLouis.id,
      familyRole: FamilyRole.SPOUSE,
    }
  });

  // 7. Enfant mineur Pierre-Louis (< 18 ans)
  const memberPierreLouisChild = await prisma.member.create({
    data: {
      memberNumber: 'EBJP-2022-0038',
      firstName: 'Samuel',
      lastName: 'Pierre-Louis',
      birthDate: new Date('2015-02-14'),
      gender: Gender.MALE,
      neighborhood: 'Savane Plate',
      status: MemberStatus.ACTIVE,
      familyId: famPierreLouis.id,
      familyRole: FamilyRole.CHILD,
    }
  });

  // 8. Responsable Jeunesse
  const memberLeaderYouth = await prisma.member.create({
    data: {
      memberNumber: 'EBJP-2018-0025',
      firstName: 'Kensley',
      lastName: 'Saint-Fleur',
      birthDate: new Date('1995-07-03'),
      gender: Gender.MALE,
      phone: '+509 3700-3333',
      email: 'jeunesse@ebjpignon.org',
      address: 'Zone Guichard',
      neighborhood: 'Guichard',
      maritalStatus: MaritalStatus.SINGLE,
      conversionDate: new Date('2010-09-12'),
      baptismDate: new Date('2011-03-27'),
      status: MemberStatus.ACTIVE,
      familyId: famSaintFleur.id,
      familyRole: FamilyRole.HEAD,
      notes: 'Président du comité de jeunesse (JEP).',
    }
  });

  // 9. Membre régulier de test
  const memberRegular = await prisma.member.create({
    data: {
      memberNumber: 'EBJP-2019-0030',
      firstName: 'Jean',
      lastName: 'Desrosiers',
      birthDate: new Date('1990-10-25'),
      gender: Gender.MALE,
      phone: '+509 3700-4444',
      email: 'jean.baptiste@ebjpignon.org',
      address: 'Pignon Haut',
      neighborhood: 'Pignon Haut',
      maritalStatus: MaritalStatus.MARRIED,
      weddingDate: new Date('2018-06-23'),
      conversionDate: new Date('2008-04-12'),
      baptismDate: new Date('2009-01-18'),
      status: MemberStatus.ACTIVE,
      familyId: famDesrosiers.id,
      familyRole: FamilyRole.HEAD,
      notes: 'Membre actif, engagé dans l\'équipe de sonorisation.',
    }
  });

  // 10. Membre avec alertes d'absences (absent aux 3 derniers cultes)
  const memberAbsentee = await prisma.member.create({
    data: {
      memberNumber: 'EBJP-2021-0052',
      firstName: 'Joceline',
      lastName: 'Charles',
      birthDate: new Date('1980-01-15'),
      gender: Gender.FEMALE,
      phone: '+509 3700-5555',
      address: 'Barrière Battant',
      neighborhood: 'Barrière Battant',
      maritalStatus: MaritalStatus.WIDOWED,
      status: MemberStatus.ACTIVE,
      familyId: famCharles.id,
      familyRole: FamilyRole.HEAD,
      notes: 'Signalée souffrante ces dernières semaines.',
    }
  });

  // 11. Membre issu de la Fiche de Recensement Réelle (Fich Resansman EBJP)
  const memberSylviePrevilus = await prisma.member.create({
    data: {
      memberNumber: 'EBJP-2026-0005',
      firstName: 'M. Sylvie',
      lastName: 'Previlus',
      birthDate: new Date('1985-10-29'),
      gender: Gender.FEMALE,
      phone: '+509 3700-7890',
      secondaryPhone: '+509 3700-7890',
      address: 'Lacoste, Pignon',
      neighborhood: 'Lacoste',
      neighborhoodId: neighborhoodByName['Lacoste']?.id,
      churchMembershipStatus: ChurchMembershipStatus.BAPTIZED_MEMBER, // Manb
      ageCategory: AgeCategory.YOUTH, // Jèn
      activitySector: ActivitySector.EMPLOYEE, // Anplwaye
      churchRole: 'membre',
      nationalId: '1070385398',
      maritalStatus: MaritalStatus.SINGLE,
      status: MemberStatus.ACTIVE,
      notes: 'Fiche de recensement officielle - Secteur Lacoste.',
    }
  });

  // Création de 20 membres additionnels pour un effectif réaliste de 30 membres
  const additionalMembersData = [
    { fn: 'Wilner', ln: 'Augustin', g: Gender.MALE, b: '1975-06-12', st: MemberStatus.ACTIVE, n: 'Centre-ville', ms: MaritalStatus.MARRIED, p: '+509 3700-6001' },
    { fn: 'Chantal', ln: 'Augustin', g: Gender.FEMALE, b: '1979-02-18', st: MemberStatus.ACTIVE, n: 'Centre-ville', ms: MaritalStatus.MARRIED, p: '+509 3700-6002' },
    { fn: 'Marc', ln: 'Joseph', g: Gender.MALE, b: '1988-11-30', st: MemberStatus.ACTIVE, n: 'La Belle Mère', ms: MaritalStatus.SINGLE, p: '+509 3700-6003' },
    { fn: 'Nadege', ln: 'Joseph', g: Gender.FEMALE, b: '1992-04-05', st: MemberStatus.ACTIVE, n: 'La Belle Mère', ms: MaritalStatus.SINGLE, p: '+509 3700-6004' },
    { fn: 'Pierre Richard', ln: 'Dorsainvil', g: Gender.MALE, b: '1984-08-22', st: MemberStatus.ACTIVE, n: 'Savane Plate', ms: MaritalStatus.MARRIED, p: '+509 3700-6005' },
    { fn: 'Esther', ln: 'Dorsainvil', g: Gender.FEMALE, b: '1987-12-09', st: MemberStatus.ACTIVE, n: 'Savane Plate', ms: MaritalStatus.MARRIED, p: '+509 3700-6006' },
    { fn: 'Frantz', ln: 'Célestin', g: Gender.MALE, b: '1998-03-14', st: MemberStatus.STUDYING_WORKING_AWAY, n: 'Guichard', ms: MaritalStatus.SINGLE, p: '+509 3700-6007', notes: 'Étudiant en agronomie aux Cayes.' },
    { fn: 'Mirlande', ln: 'Beauvoir', g: Gender.FEMALE, b: '1970-05-19', st: MemberStatus.ACTIVE, n: 'Centre-ville', ms: MaritalStatus.WIDOWED, p: '+509 3700-6008' },
    { fn: 'Dieunor', ln: 'Toussaint', g: Gender.MALE, b: '1965-09-08', st: MemberStatus.ACTIVE, n: 'Pignon Haut', ms: MaritalStatus.MARRIED, p: '+509 3700-6009' },
    { fn: 'Roseline', ln: 'Toussaint', g: Gender.FEMALE, b: '1968-10-24', st: MemberStatus.ACTIVE, n: 'Pignon Haut', ms: MaritalStatus.MARRIED, p: '+509 3700-6010' },
    { fn: 'Stevenson', ln: 'Toussaint', g: Gender.MALE, b: '2001-01-20', st: MemberStatus.ACTIVE, n: 'Pignon Haut', ms: MaritalStatus.SINGLE, p: '+509 3700-6011' },
    { fn: 'Judeline', ln: 'Noel', g: Gender.FEMALE, b: '1996-07-29', st: MemberStatus.ACTIVE, n: 'Barrière Battant', ms: MaritalStatus.SINGLE, p: '+509 3700-6012' },
    { fn: 'Clermont', ln: 'Hyppolite', g: Gender.MALE, b: '1958-12-02', st: MemberStatus.ACTIVE, n: 'Centre-ville', ms: MaritalStatus.MARRIED, p: '+509 3700-6013' },
    { fn: 'Guerda', ln: 'Hyppolite', g: Gender.FEMALE, b: '1962-03-17', st: MemberStatus.ACTIVE, n: 'Centre-ville', ms: MaritalStatus.MARRIED, p: '+509 3700-6014' },
    { fn: 'Jameson', ln: 'Belizaire', g: Gender.MALE, b: '2000-09-15', st: MemberStatus.STUDYING_WORKING_AWAY, n: 'Savane Plate', ms: MaritalStatus.SINGLE, p: '+509 3700-6015', notes: 'Travaille à Port-au-Prince dans le secteur bancaire.' },
    { fn: 'Blandine', ln: 'Moïse', g: Gender.FEMALE, b: '1993-06-25', st: MemberStatus.ACTIVE, n: 'La Belle Mère', ms: MaritalStatus.SINGLE, p: '+509 3700-6016' },
    { fn: 'Peterson', ln: 'Paul', g: Gender.MALE, b: '1989-08-01', st: MemberStatus.ACTIVE, n: 'Guichard', ms: MaritalStatus.MARRIED, p: '+509 3700-6017' },
    { fn: 'Manouchka', ln: 'Paul', g: Gender.FEMALE, b: '1991-04-18', st: MemberStatus.ACTIVE, n: 'Guichard', ms: MaritalStatus.MARRIED, p: '+509 3700-6018' },
    { fn: 'Anel', ln: 'Siméon', g: Gender.MALE, b: '1978-01-30', st: MemberStatus.TRANSFERRED, n: 'Centre-ville', ms: MaritalStatus.MARRIED, p: '+509 3700-6019', notes: 'Transféré à l\'Église Baptiste de Saint-Raphaël.' },
    { fn: 'Fabienne', ln: 'Victor', g: Gender.FEMALE, b: '2004-11-12', st: MemberStatus.ACTIVE, n: 'Pignon Haut', ms: MaritalStatus.SINGLE, p: '+509 3700-6020' },
  ];

  const createdExtraMembers = [];
  let counter = 55;
  for (const m of additionalMembersData) {
    const mem = await prisma.member.create({
      data: {
        memberNumber: `EBJP-2022-${String(counter++).padStart(4, '0')}`,
        firstName: m.fn,
        lastName: m.ln,
        gender: m.g,
        birthDate: new Date(m.b),
        status: m.st,
        neighborhood: m.n,
        maritalStatus: m.ms,
        phone: m.p,
        conversionDate: new Date('2015-05-10'),
        baptismDate: new Date('2016-01-10'),
        notes: m.notes,
      }
    });
    createdExtraMembers.push(mem);
  }

  console.log('--- Création des Comptes Utilisateurs (Users) ---');
  // 0. Compte ADMIN Suprême (Gestion globale & création des comptes)
  const userAdmin = await prisma.user.create({
    data: {
      email: 'admin@ebjpignon.org',
      phone: '+509 3700-0000',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      isLogisticsManager: true,
      isActive: true,
    }
  });

  // 1. Compte Pasteur (avec droits d'accès affiches / logistique)
  const userPastor = await prisma.user.create({
    data: {
      email: 'pasteur@ebjpignon.org',
      phone: '+509 3700-1111',
      passwordHash: pastorPasswordHash,
      role: Role.PASTOR_COUNCIL,
      isLogisticsManager: true,
      memberId: memberPastor.id,
      isActive: true,
    }
  });

  // 2. Compte Secrétariat Général
  const userSecretary = await prisma.user.create({
    data: {
      email: 'secretariat@ebjpignon.org',
      phone: '+509 3700-2222',
      passwordHash: secretaryPasswordHash,
      role: Role.SECRETARY,
      isLogisticsManager: true,
      memberId: memberSecretary.id,
      isActive: true,
    }
  });

  // 3. Compte Responsable Logistique dédié
  const userLogistics = await prisma.user.create({
    data: {
      email: 'logistique@ebjpignon.org',
      phone: '+509 3700-8888',
      passwordHash: secretaryPasswordHash,
      role: Role.MINISTRY_LEADER,
      isLogisticsManager: true,
      isActive: true,
    }
  });

  // 4. Compte Responsable Département des Enfants (EDD)
  const userChildrenSecretary = await prisma.user.create({
    data: {
      email: 'edd.secretaire@ebjpignon.org',
      phone: '+509 3700-2225',
      passwordHash: secretaryPasswordHash,
      role: Role.CHILDREN_SECRETARY,
      isActive: true,
    }
  });

  // 5. Compte Responsable Jeunesse
  const userLeaderYouth = await prisma.user.create({
    data: {
      email: 'jeunesse@ebjpignon.org',
      phone: '+509 3700-3333',
      passwordHash: leaderPasswordHash,
      role: Role.MINISTRY_LEADER,
      memberId: memberLeaderYouth.id,
      managedMinistryId: ministryByCode['JEUNESSE'].id,
      isActive: true,
    }
  });

  // 6. Compte Responsable Chorale Shekinah
  const userLeaderShekinah = await prisma.user.create({
    data: {
      email: 'shekinah@ebjpignon.org',
      phone: '+509 3700-7777',
      passwordHash: defaultPasswordHash,
      role: Role.MINISTRY_LEADER,
      managedMinistryId: ministryByCode['CHORALE_SHEKINAH'].id,
      isActive: true,
    }
  });

  // 7. Compte Membre Régulier
  const userRegular = await prisma.user.create({
    data: {
      email: 'jean.baptiste@ebjpignon.org',
      phone: '+509 3700-4444',
      passwordHash: memberPasswordHash,
      role: Role.MEMBER,
      memberId: memberRegular.id,
      isActive: true,
    }
  });

  // 8. Création automatique de comptes Membre pour les autres membres créés
  const allSeededMembers = [
    memberPastorWife,
    memberPastorChild1,
    memberSecretaryHusband,
    memberAbsentee,
    memberSylviePrevilus,
    ...createdExtraMembers,
  ];

  for (const m of allSeededMembers) {
    // Si adulte ou jeune avec un contact, créer son compte utilisateur
    if (m.phone || m.email) {
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [
            m.email ? { email: m.email } : {},
            m.phone ? { phone: m.phone } : {},
          ].filter(Boolean),
        },
      });
      if (!existingUser) {
        await prisma.user.create({
          data: {
            email: m.email || null,
            phone: m.phone || null,
            passwordHash: memberPasswordHash,
            role: Role.MEMBER,
            memberId: m.id,
            isActive: true,
          },
        });
      }
    }
  }

  console.log('--- Assignation des Responsabilités et Membres aux Ministères ---');
  // Leader de la jeunesse
  await prisma.ministryLeader.create({
    data: {
      ministryId: ministryByCode['JEUNESSE'].id,
      memberId: memberLeaderYouth.id,
    }
  });

  // Leader de Visite & Consolation (Wilner Augustin)
  await prisma.ministryLeader.create({
    data: {
      ministryId: ministryByCode['VISITE_CONSOLATION'].id,
      memberId: createdExtraMembers[0].id,
    }
  });

  // Inscriptions dans la Jeunesse
  const youthMembers = [memberLeaderYouth, memberPastorChild1, memberRegular, createdExtraMembers[6], createdExtraMembers[10], createdExtraMembers[11], createdExtraMembers[19]];
  for (const ym of youthMembers) {
    await prisma.membershipInMinistry.create({
      data: {
        ministryId: ministryByCode['JEUNESSE'].id,
        memberId: ym.id,
        roleInMinistry: ym.id === memberLeaderYouth.id ? 'Président' : 'Membre',
      }
    });
  }

  // Inscriptions dans la Chorale Shekinah
  const shekinahMembers = [memberPastorWife, memberSecretary, createdExtraMembers[1], createdExtraMembers[3], createdExtraMembers[7], createdExtraMembers[15]];
  for (const cm of shekinahMembers) {
    await prisma.membershipInMinistry.create({
      data: {
        ministryId: ministryByCode['CHORALE_SHEKINAH'].id,
        memberId: cm.id,
        roleInMinistry: 'Choriste',
      }
    });
  }

  // Musique & Orchestre
  await prisma.membershipInMinistry.create({
    data: {
      ministryId: ministryByCode['MUSIQUE'].id,
      memberId: memberRegular.id,
      roleInMinistry: 'Pianiste / Musicien',
    }
  });

  console.log('--- Création des Cartes de Membre avec QR Code ---');
  await prisma.membershipCard.create({
    data: {
      memberId: memberPastor.id,
      cardNumber: 'EBJP-CARD-0001',
      qrCodeData: JSON.stringify({ id: memberPastor.id, num: memberPastor.memberNumber, name: 'Emmanuel Jean-Baptiste', type: 'EBJP_MEMBER_VERIFIED' }),
    }
  });

  await prisma.membershipCard.create({
    data: {
      memberId: memberRegular.id,
      cardNumber: 'EBJP-CARD-0030',
      qrCodeData: JSON.stringify({ id: memberRegular.id, num: memberRegular.memberNumber, name: 'Jean Desrosiers', type: 'EBJP_MEMBER_VERIFIED' }),
    }
  });

  console.log('--- Création des Notes Pastorales Confidentielles ---');
  await prisma.pastoralNote.create({
    data: {
      memberId: memberAbsentee.id,
      authorId: userPastor.id,
      title: 'Visite pastorale - Soutien pour maladie',
      content: 'Soeur Joceline est alitée depuis deux semaines suite à un accès fébrile. J\'ai prié avec elle et confié au diaconat la remise d\'un panier de provisions.',
      isConfidential: true,
    }
  });

  await prisma.pastoralNote.create({
    data: {
      memberId: memberRegular.id,
      authorId: userPastor.id,
      title: 'Entretien pré-diaconat',
      content: 'Frère Jean a manifesté un vif désir de servir l\'assemblée. Échange très encourageant sur son témoignage de vie et sa disponibilité pour l\'église.',
      isConfidential: true,
    }
  });

  console.log('--- Création des Cultes et Historique de Présences ---');
  // Cultes des 3 dimanches précédents
  const sunday1 = new Date(); sunday1.setDate(sunday1.getDate() - 21);
  const sunday2 = new Date(); sunday2.setDate(sunday2.getDate() - 14);
  const sunday3 = new Date(); sunday3.setDate(sunday3.getDate() - 7);
  // Culte d'AUJOURD'HUI (en cours pour tester le bouton "Je suis présent(e)" en ligne !)
  const todayServiceDate = new Date();

  const servicePast1 = await prisma.service.create({
    data: {
      title: 'Culte d\'Adoration Dominical',
      type: ServiceType.SUNDAY_MORNING,
      date: sunday1,
      startTime: '08:00',
      endTime: '11:30',
      notes: 'Série sur les Béatitudes.',
    }
  });

  const servicePast2 = await prisma.service.create({
    data: {
      title: 'Culte d\'Adoration Dominical',
      type: ServiceType.SUNDAY_MORNING,
      date: sunday2,
      startTime: '08:00',
      endTime: '11:30',
      notes: 'Culte de sainte-cène.',
    }
  });

  const servicePast3 = await prisma.service.create({
    data: {
      title: 'Culte d\'Adoration Dominical',
      type: ServiceType.SUNDAY_MORNING,
      date: sunday3,
      startTime: '08:00',
      endTime: '11:30',
      notes: 'Thème : La fidélité de Dieu.',
    }
  });

  const serviceToday = await prisma.service.create({
    data: {
      title: 'Culte d\'Adoration Dominical - Ce Jour',
      type: ServiceType.SUNDAY_MORNING,
      date: todayServiceDate,
      startTime: '07:00',
      endTime: '23:59', // Grande fenêtre pour permettre le test direct du pointage en ligne
      isCheckinOpen: true,
      notes: 'Culte spécial d\'action de grâce.',
    }
  });

  // Présences pour les cultes passés :
  // Le membre régulier était présent à tous
  await prisma.attendance.create({
    data: { memberId: memberRegular.id, serviceId: servicePast1.id, status: AttendanceStatus.SELF_CHECKIN }
  });
  await prisma.attendance.create({
    data: { memberId: memberRegular.id, serviceId: servicePast2.id, status: AttendanceStatus.MANUAL_SECRETARY }
  });
  await prisma.attendance.create({
    data: { memberId: memberRegular.id, serviceId: servicePast3.id, status: AttendanceStatus.SELF_CHECKIN }
  });

  // Présence des membres principaux
  const coreMembers = [memberPastor, memberPastorWife, memberSecretary, memberLeaderYouth, createdExtraMembers[0], createdExtraMembers[1]];
  for (const m of coreMembers) {
    await prisma.attendance.create({
      data: { memberId: m.id, serviceId: servicePast1.id, status: AttendanceStatus.MANUAL_SECRETARY }
    });
    await prisma.attendance.create({
      data: { memberId: m.id, serviceId: servicePast2.id, status: AttendanceStatus.MANUAL_SECRETARY }
    });
    await prisma.attendance.create({
      data: { memberId: m.id, serviceId: servicePast3.id, status: AttendanceStatus.MANUAL_SECRETARY }
    });
  }

  // Membre Absentee absent aux 3 cultes consécutifs -> Alerte d'absence générée !
  await prisma.absenceAlert.create({
    data: {
      memberId: memberAbsentee.id,
      consecutiveAbsences: 3,
      threshold: 3,
      lastServiceDate: sunday1,
      status: AlertStatus.PENDING,
      pastorNotes: '3 absences consécutives détectées automatiquement par le système. Visite diaconale recommandée.',
    }
  });

  console.log('--- Création du Planning de Culte (Service Plans) ---');
  await prisma.servicePlan.create({
    data: {
      serviceId: serviceToday.id,
      roleName: 'Prédicateur',
      memberId: memberPastor.id,
      notes: 'Texte biblique : Romains 12:1-2',
    }
  });

  await prisma.servicePlan.create({
    data: {
      serviceId: serviceToday.id,
      roleName: 'Dirigeant de culte',
      memberId: memberSecretaryHusband.id,
    }
  });

  await prisma.servicePlan.create({
    data: {
      serviceId: serviceToday.id,
      roleName: 'Technicien Son & Médias',
      memberId: memberRegular.id,
      notes: 'Tester les micros sans fil avant 07h30.',
    }
  });

  console.log('--- Création des Demandes de Prière et Certificats ---');
  await prisma.prayerRequest.create({
    data: {
      memberId: memberRegular.id,
      subject: 'Guérison de ma mère à Hinche',
      description: 'Priez pour ma mère malade hospitalisée à Hinche pour qu\'elle retrouve ses forces.',
      isConfidential: false,
      status: PrayerStatus.IN_PRAYER,
    }
  });

  await prisma.certificateRequest.create({
    data: {
      memberId: memberRegular.id,
      type: CertificateType.MEMBERSHIP,
      reason: 'Démarche administrative pour visa d\'études',
      status: CertificateStatus.PENDING,
    }
  });

  console.log('--- Création des Messages Système ---');
  await prisma.systemMessage.create({
    data: {
      recipientId: memberPastorWife.id,
      type: MessageType.BIRTHDAY,
      title: 'Joyeux Anniversaire !',
      content: 'Chère Sœur Marie Rose, toute l\'Église Baptiste Jérusalem de Pignon vous souhaite un très heureux anniversaire sous la grâce abondante du Seigneur ! (Psaume 90:12)',
      isRead: false,
    }
  });

  await prisma.systemMessage.create({
    data: {
      recipientId: memberRegular.id,
      type: MessageType.SERVICE_REMINDER,
      title: 'Rappel de service pour dimanche',
      content: 'Frère Jean, vous êtes assigné à la sonorisation pour le culte dominical à 08:00.',
      isRead: false,
      linkUrl: '/espace-membre/planning',
    }
  });

  console.log('=== SEED TERMINÉ AVEC SUCCÈS ! ===');
  console.log('Comptes de test disponibles :');
  console.log('1. Administrateur Global  : admin@ebjpignon.org          | Mot de passe: Admin2026!');
  console.log('2. Pasteur (Comité)       : pasteur@ebjpignon.org        | Mot de passe: Pasteur2026!');
  console.log('3. Secrétariat Général    : secretariat@ebjpignon.org    | Mot de passe: Secretariat2026!');
  console.log('4. Resp. Logistique       : logistique@ebjpignon.org     | Mot de passe: Secretariat2026!');
  console.log('5. Secrétariat Enfants EDD: edd.secretaire@ebjpignon.org | Mot de passe: Secretariat2026!');
  console.log('6. Resp. Jeunesse         : jeunesse@ebjpignon.org       | Mot de passe: Jeunesse2026!');
  console.log('7. Resp. Chorale Shekinah : shekinah@ebjpignon.org       | Mot de passe: Password2026!');
  console.log('8. Membre Régulier        : jean.baptiste@ebjpignon.org  | Mot de passe: Membre2026! (ou matricule EBJP-2019-0030)');
  console.log('9. Membres simples        : Matricule / Code d\'accès      | Mot de passe: Membre2026!');
}

main()
  .catch((e) => {
    console.error('Erreur lors du seed :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
