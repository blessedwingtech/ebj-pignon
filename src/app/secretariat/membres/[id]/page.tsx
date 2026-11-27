import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Home,
  CheckCircle,
  CreditCard,
  Layers,
  ArrowLeft,
  ShieldCheck,
  Droplet,
  MessageCircle,
  IdCard,
  Briefcase,
  Calendar,
} from 'lucide-react';
import { formatDateFrench, calculateAge, isMinor, getInitials } from '@/lib/member-utils';
import MembershipCardView from '@/components/MembershipCardView';
import { generateQrCodeDataUrl } from '@/lib/qr-generator';

export default async function SecretaryMemberDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (
    role !== 'ADMIN' &&
    role !== 'PASTOR_COUNCIL' &&
    role !== 'SECRETARY' &&
    role !== 'CHILDREN_SECRETARY'
  ) {
    redirect('/connexion');
  }

  const member = await prisma.member.findUnique({
    where: { id: params.id },
    include: {
      neighborhoodRel: true,
      family: {
        include: {
          members: {
            orderBy: { birthDate: 'asc' },
          },
        },
      },
      memberships: {
        include: {
          ministry: true,
        },
      },
      attendances: {
        include: {
          service: true,
        },
        orderBy: { service: { date: 'desc' } },
        take: 8,
      },
    },
  });

  if (!member) {
    notFound();
  }

  const age = calculateAge(member.birthDate);
  const minor = isMinor(member.birthDate);

  // Règle stricte : les dossiers des mineurs ne sont accessibles qu'au pasteur/comité et à leurs parents déclarés
  if (minor && role === 'SECRETARY') {
    return (
      <div className="max-w-xl mx-auto bg-amber-50 border-2 border-amber-300 rounded-3xl p-8 text-center space-y-4 my-12">
        <div className="w-14 h-14 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-amber-950">Dossier Protégé (Membre Mineur)</h2>
        <p className="text-xs text-amber-800 leading-relaxed">
          Conformément au règlement de protection de l&apos;Église Baptiste Jérusalem de Pignon, les dossiers des membres mineurs (&lt; 18 ans) sont strictement réservés au Pasteur/Comité et aux parents déclarés. Le secrétariat ne peut consulter ce dossier sans autorisation pastorale expresse.
        </p>
        <Link
          href="/secretariat/membres"
          className="inline-block bg-church-900 text-white font-bold px-5 py-2.5 rounded-xl text-xs"
        >
          Retour à la liste des membres
        </Link>
      </div>
    );
  }

  const qrData = {
    id: member.id,
    num: member.memberNumber,
    name: `${member.firstName} ${member.lastName}`,
    church: 'EBJP-PIGNON',
  };
  const qrCodeDataUrl = await generateQrCodeDataUrl(qrData);

  const familyMembers = member.family?.members || [];
  const parents = familyMembers.filter((m) => m.familyRole === 'HEAD' || m.familyRole === 'SPOUSE');
  const children = familyMembers.filter((m) => m.familyRole === 'CHILD');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print">
        <Link
          href="/secretariat/membres"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span>Retour aux membres</span>
        </Link>
        <div className="flex items-center space-x-2">
          <Link
            href={`/secretariat/membres/${params.id}/modifier`}
            className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-1.5 rounded-lg text-xs transition-colors"
          >
            ✏️ Modifier le dossier
          </Link>
          <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-3 py-1 rounded-lg border border-slate-200">
            {member.memberNumber}
          </span>
        </div>
      </div>

      {/* Profil Secrétariat */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
        <div className="flex items-start space-x-4">
          <div className="w-20 h-20 rounded-2xl bg-church-900 text-white flex items-center justify-center font-black text-2xl shrink-0">
            {member.photoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={member.photoUrl} alt="" className="w-full h-full object-cover rounded-2xl" />
            ) : (
              getInitials(member.firstName, member.lastName)
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900">
                {member.firstName} {member.lastName}
              </h1>
              {member.churchMembershipStatus === 'BAPTIZED_MEMBER' ? (
                <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  Membre baptisé
                </span>
              ) : (
                <span className="bg-sky-100 text-sky-900 border border-sky-300 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  Non-baptisé
                </span>
              )}
              {member.status === 'STUDYING_WORKING_AWAY' && (
                <span className="bg-blue-100 text-blue-800 border border-blue-300 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center">
                  <Briefcase className="w-3 h-3 mr-1" /> En mobilité
                </span>
              )}
            </div>
            {member.maidenName && (
              <p className="text-xs text-slate-500 mt-0.5">Nom de jeune fille : {member.maidenName}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 mt-2 font-medium">
              <span className="flex items-center">
                <User className="w-3.5 h-3.5 mr-1 text-slate-400" />
                {member.gender === 'MALE' ? 'Homme' : 'Femme'} • {age} ans
              </span>
              <span className="flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                {member.ageCategory === 'ADULT' ? 'Adulte' : member.ageCategory === 'YOUTH' ? 'Jeune' : 'Enfant'}
              </span>
              {member.phone && (
                <a href={`tel:${member.phone}`} className="flex items-center text-church-700 hover:underline">
                  <Phone className="w-3.5 h-3.5 mr-1" />
                  {member.phone}
                </a>
              )}
              {member.secondaryPhone && (
                <a
                  href={`https://wa.me/${member.secondaryPhone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center text-green-700 hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5 mr-1" />
                  WhatsApp
                </a>
              )}
              {(member.neighborhoodRel || member.neighborhood) && (
                <span className="flex items-center">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  {member.neighborhoodRel?.name || member.neighborhood}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Parcours et état civil */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-church-700" />
              Parcours Spirituel & État Civil
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-400 block font-bold text-[10px] uppercase">Statut Matrimonial</span>
                <span className="font-bold text-slate-900 text-sm mt-0.5 block">
                  {member.maritalStatus === 'SINGLE' && 'Célibataire'}
                  {member.maritalStatus === 'MARRIED' && 'Marié(e)'}
                  {member.maritalStatus === 'WIDOWED' && 'Veuf / Veuve'}
                  {member.maritalStatus === 'DIVORCED' && 'Divorcé(e)'}
                  {member.maritalStatus === 'COMMON_LAW' && 'Union libre'}
                  {member.maritalStatus === 'ENGAGED' && 'Fiancé(e)'}
                </span>
                {member.weddingDate && (
                  <span className="text-[11px] text-slate-500">Mariage : {formatDateFrench(member.weddingDate)}</span>
                )}
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-400 block font-bold text-[10px] uppercase">Conversion</span>
                <span className="font-bold text-slate-900 text-sm mt-0.5 block">{member.conversionDate ? formatDateFrench(member.conversionDate) : 'Non renseignée'}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-400 block font-bold text-[10px] uppercase">Baptême</span>
                <span className="font-bold text-slate-900 text-sm mt-0.5 block">{member.baptismDate ? formatDateFrench(member.baptismDate) : 'Non renseigné'}</span>
              </div>

              {member.churchRole && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-bold text-[10px] uppercase">Fonction dans l&apos;Église</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{member.churchRole}</span>
                </div>
              )}

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-400 block font-bold text-[10px] uppercase">Activité / Profession</span>
                <span className="font-bold text-slate-900 text-sm mt-0.5 block">
                  {member.activitySector === 'COMMERCE' && 'Commerce'}
                  {member.activitySector === 'FARMER' && 'Agriculteur'}
                  {member.activitySector === 'STUDENT_SCHOOL' && 'Élève'}
                  {member.activitySector === 'STUDENT_UNIVERSITY' && 'Étudiant'}
                  {member.activitySector === 'EMPLOYEE' && 'Employé'}
                  {member.activitySector === 'OTHER' && 'Autre'}
                  {!member.activitySector && 'Non renseignée'}
                </span>
                {member.occupationDetails && (
                  <span className="text-[11px] text-slate-500">{member.occupationDetails}</span>
                )}
              </div>

              {member.bloodGroup && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-bold text-[10px] uppercase">Groupe Sanguin</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block flex items-center">
                    <Droplet className="w-3.5 h-3.5 mr-1 text-red-500" />
                    {member.bloodGroup}
                  </span>
                </div>
              )}

              {member.nationalId && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-bold text-[10px] uppercase">CIN / NIF</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block flex items-center">
                    <IdCard className="w-3.5 h-3.5 mr-1 text-slate-500" />
                    {member.nationalId}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Ministères */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center">
              <Layers className="w-4 h-4 mr-2 text-church-700" />
              Participation aux Ministères
            </h3>
            {member.memberships.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {member.memberships.map((m) => (
                  <div key={m.id} className="p-3 rounded-xl bg-church-50 border border-church-200 text-xs">
                    <span className="font-bold text-church-950 block">{m.ministry.name}</span>
                    <span className="text-church-700 font-semibold">{m.roleInMinistry}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">Aucun ministère affilié.</p>
            )}
          </div>
        </div>

        {/* Vue Famille & Carte */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center">
              <Home className="w-4 h-4 mr-2 text-church-700" />
              Vue Famille
            </h3>
            {member.family ? (
              <div className="space-y-3 text-xs">
                <span className="font-bold text-slate-700 block">{member.family.name}</span>
                {parents.map((p) => (
                  <div key={p.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="font-bold block">{p.firstName} {p.lastName}</span>
                    <span className="text-[10px] text-slate-500">{p.familyRole}</span>
                  </div>
                ))}
                {children.map((c) => (
                  <div key={c.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="font-bold block">{c.firstName} {c.lastName}</span>
                    <span className="text-[10px] text-slate-500">Enfant ({calculateAge(c.birthDate)} ans)</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">Aucun foyer associé.</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center">
              <CreditCard className="w-4 h-4 mr-2 text-church-700" />
              Carte de Membre
            </h3>
            <MembershipCardView
              member={member}
              qrCodeDataUrl={qrCodeDataUrl}
              canDownload={['ADMIN', 'PASTOR_COUNCIL'].includes((session.user as any).role)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
