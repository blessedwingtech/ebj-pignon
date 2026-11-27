import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import {
  User,
  Users,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Home,
  CheckCircle,
  Briefcase,
  Heart,
  Lock,
  CreditCard,
  Layers,
  Clock,
  ArrowLeft,
  Droplet,
  MessageCircle,
  IdCard,
} from 'lucide-react';
import { formatDateFrench, calculateAge, isMinor, getInitials } from '@/lib/member-utils';
import PastoralNoteForm from '@/components/PastoralNoteForm';
import MembershipCardView from '@/components/MembershipCardView';
import { generateQrCodeDataUrl } from '@/lib/qr-generator';

export default async function MemberDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'PASTOR_COUNCIL') {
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
      pastoralNotes: {
        include: {
          author: true,
        },
        orderBy: { createdAt: 'desc' },
      },
      attendances: {
        include: {
          service: true,
        },
        orderBy: { service: { date: 'desc' } },
        take: 10,
      },
    },
  });

  if (!member) {
    notFound();
  }

  const age = calculateAge(member.birthDate);
  const minor = isMinor(member.birthDate);

  // Données QR Code
  const qrData = {
    id: member.id,
    num: member.memberNumber,
    name: `${member.firstName} ${member.lastName}`,
    church: 'EBJP-PIGNON',
  };
  const qrCodeDataUrl = await generateQrCodeDataUrl(qrData);

  // Trier les membres de la famille par catégorie
  const familyMembers = member.family?.members || [];
  const parents = familyMembers.filter((m) => m.familyRole === 'HEAD' || m.familyRole === 'SPOUSE');
  const children = familyMembers.filter((m) => m.familyRole === 'CHILD');
  const siblings = familyMembers.filter((m) => m.familyRole === 'CHILD' && m.id !== member.id);

  return (
    <div className="space-y-6">
      {/* Retour et Actions */}
      <div className="flex items-center justify-between no-print">
        <Link
          href="/admin/membres"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span>Retour à la liste des membres</span>
        </Link>
        <div className="flex items-center space-x-2">
          <Link
            href={`/admin/membres/${params.id}/modifier`}
            className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-1.5 rounded-lg text-xs transition-colors"
          >
            ✏️ Modifier le dossier
          </Link>
          <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-3 py-1 rounded-lg border border-slate-200">
            {member.memberNumber}
          </span>
        </div>
      </div>

      {/* En-tête profil */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center space-x-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-tr from-church-900 to-church-800 text-white flex items-center justify-center font-black text-2xl sm:text-3xl shadow-lg shrink-0 border-2 border-gold-400">
              {member.photoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={member.photoUrl}
                  alt={`${member.firstName} ${member.lastName}`}
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                getInitials(member.firstName, member.lastName)
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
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
                {minor && (
                  <span className="bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold px-2.5 py-0.5 rounded-full">
                    Mineur (&lt; 18 ans)
                  </span>
                )}
                {member.status === 'STUDYING_WORKING_AWAY' && (
                  <span className="bg-blue-100 text-blue-800 border border-blue-300 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center">
                    <Briefcase className="w-3 h-3 mr-1" /> En mobilité / Ailleurs
                  </span>
                )}
              </div>

              {member.maidenName && (
                <p className="text-xs text-slate-500 mt-0.5">Nom de jeune fille : {member.maidenName}</p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 mt-2 font-medium">
                <span className="flex items-center">
                  <User className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  {member.gender === 'MALE' ? 'Homme' : 'Femme'} • {age} ans ({formatDateFrench(member.birthDate)})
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
      </div>

      {/* Grille principale : Informations & Vue Famille */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne 1 & 2 : Détails spirituels, contacts, ministères et notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Parcours spirituel et état civil */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-church-700" />
              Parcours Spirituel & État Civil
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-400 block font-bold uppercase tracking-wider text-[10px]">Statut Matrimonial</span>
                <span className="text-slate-900 font-bold text-sm mt-0.5 block">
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
                <span className="text-slate-400 block font-bold uppercase tracking-wider text-[10px]">Conversion</span>
                <span className="text-slate-900 font-bold text-sm mt-0.5 block">
                  {member.conversionDate ? formatDateFrench(member.conversionDate) : 'Non renseignée'}
                </span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-400 block font-bold uppercase tracking-wider text-[10px]">Baptême par immersion</span>
                <span className="text-slate-900 font-bold text-sm mt-0.5 block">
                  {member.baptismDate ? formatDateFrench(member.baptismDate) : 'Non renseigné'}
                </span>
              </div>

              {member.churchRole && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-bold uppercase tracking-wider text-[10px]">Fonction dans l&apos;Église</span>
                  <span className="text-slate-900 font-bold text-sm mt-0.5 block">{member.churchRole}</span>
                </div>
              )}

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-400 block font-bold uppercase tracking-wider text-[10px]">Activité / Profession</span>
                <span className="text-slate-900 font-bold text-sm mt-0.5 block">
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
                  <span className="text-slate-400 block font-bold uppercase tracking-wider text-[10px]">Groupe Sanguin</span>
                  <span className="text-slate-900 font-bold text-sm mt-0.5 block flex items-center">
                    <Droplet className="w-3.5 h-3.5 mr-1 text-red-500" />
                    {member.bloodGroup}
                  </span>
                </div>
              )}

              {member.nationalId && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block font-bold uppercase tracking-wider text-[10px]">CIN / NIF</span>
                  <span className="text-slate-900 font-bold text-sm mt-0.5 block flex items-center">
                    <IdCard className="w-3.5 h-3.5 mr-1 text-slate-500" />
                    {member.nationalId}
                  </span>
                </div>
              )}
            </div>

            {member.notes && (
              <div className="mt-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700">
                <span className="font-bold text-slate-900 block mb-1">Remarques générales :</span>
                {member.notes}
              </div>
            )}
          </div>

          {/* Ministères */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center">
              <Layers className="w-4 h-4 mr-2 text-church-700" />
              Engagement dans les Ministères
            </h3>

            {member.memberships.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {member.memberships.map((m) => (
                  <div key={m.id} className="p-3.5 rounded-xl bg-church-50/60 border border-church-200 text-xs">
                    <span className="font-bold text-church-950 text-sm block">{m.ministry.name}</span>
                    <span className="text-church-700 font-semibold mt-0.5 inline-block">Rôle : {m.roleInMinistry}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">Aucun ministère affilié pour l&apos;instant.</p>
            )}
          </div>

          {/* SECTION STRICTEMENT CONFIDENTIELLE : Notes Pastorales */}
          <div className="bg-amber-50/40 p-6 rounded-2xl border-2 border-amber-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-amber-200 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-amber-500 text-white rounded-lg">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-amber-950">
                    Suivi Pastoral & Notes Confidentielles
                  </h3>
                  <p className="text-[11px] text-amber-800">
                    Visibles exclusivement par le Pasteur et le Comité de direction
                  </p>
                </div>
              </div>

              <PastoralNoteForm memberId={member.id} />
            </div>

            {member.pastoralNotes.length > 0 ? (
              <div className="space-y-3">
                {member.pastoralNotes.map((note) => (
                  <div key={note.id} className="bg-white p-4 rounded-xl border border-amber-200 shadow-sm text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-900 text-sm">{note.title}</span>
                      <span className="text-[11px] text-slate-400">{formatDateFrench(note.createdAt)}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{note.content}</p>
                    <span className="text-[10px] text-slate-400 block mt-2">
                      Rédigé par : {note.author.email || note.author.phone}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-amber-800/70 italic">Aucune note pastorale enregistrée pour ce membre.</p>
            )}
          </div>

          {/* Historique des présences récentes */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center">
              <Clock className="w-4 h-4 mr-2 text-church-700" />
              Dernières Présences aux Cultes
            </h3>

            {member.attendances.length > 0 ? (
              <div className="divide-y divide-slate-100 text-xs">
                {member.attendances.map((att) => (
                  <div key={att.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-800">{att.service.title}</span>
                      <span className="text-[11px] text-slate-400 block">{formatDateFrench(att.service.date)}</span>
                    </div>
                    <div>
                      {att.status === 'SELF_CHECKIN' && (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Auto-pointé en ligne
                        </span>
                      )}
                      {att.status === 'MANUAL_SECRETARY' && (
                        <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Saisie Secrétariat
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">Aucune présence récente enregistrée.</p>
            )}
          </div>
        </div>

        {/* Colonne 3 : VUE FAMILLE DYNAMIQUE (CDC exigence clé) & Carte */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center">
                <Home className="w-4 h-4 mr-2 text-church-700" />
                Vue Famille
              </h3>
              <p className="text-xs text-slate-500">
                {member.family ? member.family.name : 'Aucun regroupement familial'}
              </p>
            </div>

            {member.family ? (
              <div className="space-y-4 text-xs">
                {/* Parents / Conjoint */}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    Chef de famille & Conjoint(e)
                  </span>
                  <div className="space-y-2">
                    {parents.map((p) => (
                      <Link
                        key={p.id}
                        href={`/admin/membres/${p.id}`}
                        className={`flex items-center justify-between p-2.5 rounded-xl border transition-colors ${
                          p.id === member.id ? 'bg-church-50 border-church-300' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div>
                          <span className="font-bold text-slate-900 block">{p.firstName} {p.lastName}</span>
                          <span className="text-[10px] text-slate-500">
                            {p.familyRole === 'HEAD' ? 'Chef de famille' : 'Conjoint(e)'} • {calculateAge(p.birthDate)} ans
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-church-700">Voir →</span>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Enfants / Fratrie */}
                {children.length > 0 && (
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Enfants ({children.length})
                    </span>
                    <div className="space-y-2">
                      {children.map((c) => (
                        <Link
                          key={c.id}
                          href={`/admin/membres/${c.id}`}
                          className={`flex items-center justify-between p-2.5 rounded-xl border transition-colors ${
                            c.id === member.id ? 'bg-church-50 border-church-300' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <div>
                            <div className="flex items-center space-x-1">
                              <span className="font-bold text-slate-900">{c.firstName} {c.lastName}</span>
                              {isMinor(c.birthDate) && (
                                <span className="bg-amber-100 text-amber-900 text-[9px] font-bold px-1 rounded">
                                  Mineur
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-500">
                              {calculateAge(c.birthDate)} ans
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-church-700">Voir →</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">
                Ce membre n&apos;est rattaché à aucune famille. Vous pouvez modifier son dossier pour le lier à un foyer.
              </p>
            )}
          </div>

          {/* Carte de membre numérique */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center">
              <CreditCard className="w-4 h-4 mr-2 text-church-700" />
              Carte Officielle de Membre
            </h3>
            <MembershipCardView member={member} qrCodeDataUrl={qrCodeDataUrl} canDownload={true} />
          </div>
        </div>
      </div>
    </div>
  );
}
