import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { Users, Phone, MapPin, Shield, MessageCircle } from 'lucide-react';
import { formatDateFrench, calculateAge } from '@/lib/member-utils';

export default async function MinistryMembersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  const userMemberId = (session.user as any).memberId;
  const managedMinistryId = (session.user as any).managedMinistryId;

  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL' && role !== 'MINISTRY_LEADER') {
    redirect('/connexion');
  }

  // Obtenir le ministère dirigé
  let ministry = null;

  if (managedMinistryId) {
    ministry = await prisma.ministry.findUnique({
      where: { id: managedMinistryId },
      include: {
        memberships: {
          include: { member: true },
          orderBy: { member: { lastName: 'asc' } },
        },
      },
    });
  }

  if (!ministry && userMemberId) {
    const ledMinistryRecord = await prisma.ministryLeader.findFirst({
      where: { memberId: userMemberId },
      include: {
        ministry: {
          include: {
            memberships: {
              include: { member: true },
              orderBy: { member: { lastName: 'asc' } },
            },
          },
        },
      },
    });
    ministry = ledMinistryRecord?.ministry || null;
  }

  if (!ministry) {
    ministry = await prisma.ministry.findFirst({
      include: {
        memberships: {
          include: { member: true },
          orderBy: { member: { lastName: 'asc' } },
        },
      },
    }) as any;
  }

  if (!ministry) {
    return <div className="p-8 text-center text-slate-500">Aucun ministère assigné.</div>;
  }

  const memberships = ministry.memberships;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <Users className="w-6 h-6 mr-2 text-emerald-700" />
          Membres du Ministère : {ministry.name}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          {memberships.length} membre(s) inscrit(s) • Communication directe et planification de votre groupe
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4">Matricule</th>
              <th className="py-3 px-4">Nom & Prénom</th>
              <th className="py-3 px-4">Rôle dans le groupe</th>
              <th className="py-3 px-4">Coordonnées</th>
              <th className="py-3 px-4">Quartier</th>
              <th className="py-3 px-4 text-right">Contacter</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {memberships.map((m: any) => {
              const phoneForWa = (m.member.secondaryPhone || m.member.phone || '').replace(/[^0-9]/g, '');
              const waMessage = encodeURIComponent(
                `Bonjour ${m.member.firstName}, message du responsable de "${ministry?.name}" (Église Baptiste Jérusalem de Pignon) concernant nos prochaines activités. Que Dieu vous bénisse !`
              );
              return (
                <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-700">
                    {m.member.memberNumber}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-900 text-sm block">
                      {m.member.firstName} {m.member.lastName}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {calculateAge(m.member.birthDate)} ans • {m.member.gender === 'MALE' ? 'Homme' : 'Femme'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      {m.roleInMinistry}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {m.member.phone ? (
                      <a href={`tel:${m.member.phone}`} className="text-church-700 font-semibold hover:underline">
                        📞 {m.member.phone}
                      </a>
                    ) : (
                      <span className="text-slate-400 italic">Non renseigné</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {m.member.neighborhood || 'Pignon'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {phoneForWa ? (
                      <a
                        href={`https://wa.me/${phoneForWa}?text=${waMessage}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 bg-green-600 hover:bg-green-700 text-white font-bold px-2.5 py-1 rounded-lg text-[11px] shadow-sm transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    ) : (
                      <span className="text-slate-400 text-[10px]">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
