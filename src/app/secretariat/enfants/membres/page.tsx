import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import {
  Baby,
  Search,
  UserPlus,
  ChevronRight,
  Home,
  MapPin,
  Calendar,
} from 'lucide-react';
import { formatDateFrench, calculateAge } from '@/lib/member-utils';

export default async function ChildrenSecretaryMembersPage({
  searchParams,
}: {
  searchParams: { q?: string; neighborhood?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY' && role !== 'CHILDREN_SECRETARY') {
    redirect('/connexion');
  }

  const query = searchParams.q || '';
  const neighborhoodFilter = searchParams.neighborhood || '';

  // Dix-huit ans en arrière pour mineurs
  const eighteenYearsAgo = new Date();
  eighteenYearsAgo.setFullYear(eighteenYearsAgo.getFullYear() - 18);

  const whereClause: any = {
    OR: [
      { ageCategory: 'CHILD' },
      { birthDate: { gte: eighteenYearsAgo } },
    ],
  };

  if (query) {
    whereClause.AND = [
      {
        OR: [
          { firstName: { contains: query, mode: 'insensitive' } },
          { lastName: { contains: query, mode: 'insensitive' } },
          { memberNumber: { contains: query, mode: 'insensitive' } },
        ],
      },
    ];
  }

  if (neighborhoodFilter && neighborhoodFilter !== 'ALL') {
    whereClause.neighborhood = neighborhoodFilter;
  }

  const [children, neighborhoods] = await Promise.all([
    prisma.member.findMany({
      where: whereClause,
      include: {
        family: true,
        neighborhoodRel: true,
      },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    }),
    prisma.neighborhood.findMany({ orderBy: { name: 'asc' } }),
  ]);

  return (
    <div className="space-y-6">
      {/* En-tête de section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center">
            <Baby className="w-7 h-7 mr-2.5 text-purple-700" />
            École du Dimanche (EDD) — Enfants & Juniors
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Gestion des effectifs mineurs (&lt; 18 ans) et suivi des classes de l&apos;Église Baptiste Jérusalem de Pignon
          </p>
        </div>

        <Link
          href="/secretariat/membres/nouveau"
          className="inline-flex items-center space-x-2 bg-purple-700 hover:bg-purple-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-sm transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          <span>Inscrire un Enfant</span>
        </Link>
      </div>

      {/* Barre de filtre & recherche */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <form method="GET" className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="Rechercher par prénom, nom, matricule..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <select
            name="neighborhood"
            defaultValue={neighborhoodFilter}
            className="text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white"
          >
            <option value="ALL">Tous les quartiers</option>
            {neighborhoods.map((n) => (
              <option key={n.id} value={n.name}>{n.name}</option>
            ))}
          </select>
          <button
            type="submit"
            className="bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-slate-800"
          >
            Filtrer
          </button>
        </form>
      </div>

      {/* Liste des enfants */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <span className="text-xs font-bold text-slate-700">
            Total inscrits à l&apos;EDD : <span className="text-purple-700">{children.length} enfants</span>
          </span>
        </div>

        {children.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            Aucun enfant trouvé selon les critères sélectionnés.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {children.map((c) => {
              const age = calculateAge(c.birthDate);
              return (
                <div
                  key={c.id}
                  className="p-4 hover:bg-purple-50/30 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3.5">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-900 font-black text-sm flex items-center justify-center shrink-0">
                      {c.firstName.charAt(0)}{c.lastName.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 text-sm">
                          {c.firstName} {c.lastName}
                        </span>
                        <span className="bg-purple-100 text-purple-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {age} ans
                        </span>
                        <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                          {c.memberNumber}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mt-1">
                        <span className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1 text-slate-400" />
                          Né(e) le {formatDateFrench(c.birthDate)}
                        </span>
                        {c.family && (
                          <span className="flex items-center">
                            <Home className="w-3 h-3 mr-1 text-slate-400" />
                            Foyer : {c.family.name}
                          </span>
                        )}
                        {(c.neighborhoodRel || c.neighborhood) && (
                          <span className="flex items-center">
                            <MapPin className="w-3 h-3 mr-1 text-slate-400" />
                            {c.neighborhoodRel?.name || c.neighborhood}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/secretariat/membres/${c.id}`}
                    className="p-2 text-slate-400 hover:text-purple-700 hover:bg-purple-100/50 rounded-xl transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
