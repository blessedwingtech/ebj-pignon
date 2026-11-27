import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { Users, Search, MapPin, Briefcase } from 'lucide-react';
import { getInitials, isMinor } from '@/lib/member-utils';

export default async function MemberDirectoryPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const query = searchParams.q || '';

  const whereClause: any = {
    status: { in: ['ACTIVE', 'STUDYING_WORKING_AWAY'] },
    // Règles de confidentialité : seuls les membres adultes ou ayant accord public
    birthDate: {
      lte: new Date(new Date().setFullYear(new Date().getFullYear() - 18)),
    },
  };

  if (query) {
    whereClause.OR = [
      { firstName: { contains: query, mode: 'insensitive' } },
      { lastName: { contains: query, mode: 'insensitive' } },
      { neighborhood: { contains: query, mode: 'insensitive' } },
    ];
  }

  const members = await prisma.member.findMany({
    where: whereClause,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      photoUrl: true,
      isPhotoPublic: true,
      neighborhood: true,
      status: true,
      memberships: {
        select: {
          ministry: {
            select: { name: true },
          },
          roleInMinistry: true,
        },
      },
    },
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <Users className="w-6 h-6 mr-2 text-church-800" />
          Annuaire des Fidèles & Fraternité
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Annuaire communautaire de l&apos;Église Baptiste Jérusalem de Pignon (données publiques autorisées)
        </p>
      </div>

      {/* Barre de recherche */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm max-w-md">
        <form method="GET" className="relative">
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Rechercher par nom, quartier..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
          />
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
        </form>
      </div>

      {/* Cartes membres publiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {members.map((m) => (
          <div
            key={m.id}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center text-center space-y-2 hover:shadow-md transition-shadow"
          >
            <div className="w-16 h-16 rounded-2xl bg-church-900 text-white flex items-center justify-center font-bold text-lg shadow">
              {m.photoUrl && m.isPhotoPublic !== false ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={m.photoUrl} alt="" className="w-full h-full object-cover rounded-2xl" />
              ) : (
                getInitials(m.firstName, m.lastName)
              )}
            </div>

            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                {m.firstName} {m.lastName}
              </h3>
              <p className="text-[11px] text-slate-500 flex items-center justify-center mt-0.5">
                <MapPin className="w-3 h-3 mr-1 text-slate-400" />
                {m.neighborhood || 'Pignon'}
              </p>
            </div>

            {m.status === 'STUDYING_WORKING_AWAY' && (
              <span className="inline-flex items-center text-[10px] font-bold text-blue-800 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                <Briefcase className="w-3 h-3 mr-1" /> En déplacement
              </span>
            )}

            <div className="pt-2 border-t border-slate-100 w-full">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Ministère(s)
              </span>
              <div className="flex flex-wrap justify-center gap-1">
                {m.memberships.length > 0 ? (
                  m.memberships.map((ms, i) => (
                    <span key={i} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                      {ms.ministry.name}
                    </span>
                  ))
                ) : (
                  <span className="text-[10px] text-slate-400 italic">Membre d&apos;assemblée</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
