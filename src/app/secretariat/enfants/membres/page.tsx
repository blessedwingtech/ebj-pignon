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
  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY' && role !== 'CHILDREN_SECRETARY') {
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

  const [children, neighborhoods, presentationsCount] = await Promise.all([
    prisma.member.findMany({
      where: whereClause,
      include: {
        family: true,
        neighborhoodRel: true,
      },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    }),
    prisma.neighborhood.findMany({ orderBy: { name: 'asc' } }),
    (prisma as any).childPresentation?.count ? (prisma as any).childPresentation.count() : 0,
  ]);

  const settings = await prisma.churchSettings.findUnique({
    where: { id: 'default' },
  });
  const nurseryMax = settings?.nurseryMaxAge ?? 2;
  const earlyChildhoodMax = settings?.earlyChildhoodMaxAge ?? 5;
  const primaryMax = settings?.primaryMaxAge ?? 8;
  const childExitAge = settings?.childExitAge ?? 12;

  let boys = 0;
  let girls = 0;
  let bracket0to2 = 0;
  let bracket3to5 = 0;
  let bracket6to8 = 0;
  let bracket9to11 = 0;
  let eligibleForTransition = 0;

  for (const c of children) {
    if (c.gender === 'MALE') boys++;
    else girls++;

    const a = calculateAge(c.birthDate);
    if (a <= nurseryMax) bracket0to2++;
    else if (a <= earlyChildhoodMax) bracket3to5++;
    else if (a <= primaryMax) bracket6to8++;
    else bracket9to11++;

    if (a >= childExitAge - 1) {
      eligibleForTransition++;
    }
  }

  return (
    <div className="space-y-6">
      {/* En-tête de section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center">
            <Baby className="w-7 h-7 mr-2.5 text-purple-700" />
            Département des Enfants
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Gestion pastorale des enfants, suivi des familles, présentations au temple et passerelle vers la Jeunesse
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            href="/secretariat/enfants/transitions"
            className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-3.5 py-2.5 rounded-xl text-xs transition-colors"
          >
            <span>Passerelle Jeunesse</span>
            {eligibleForTransition > 0 && (
              <span className="bg-purple-700 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                {eligibleForTransition}
              </span>
            )}
          </Link>

          <Link
            href="/secretariat/enfants/nouveau"
            className="inline-flex items-center space-x-2 bg-purple-700 hover:bg-purple-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-sm transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>Inscrire un Enfant</span>
          </Link>
        </div>
      </div>

      {/* Statistiques Détaillées du Département des Enfants */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">
            0 - {nurseryMax} ans (Pouponnière)
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{bracket0to2}</span>
          <span className="text-[10px] text-slate-400">Bébés & Berceau</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">
            {nurseryMax + 1} - {earlyChildhoodMax} ans (Petite Enfance)
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{bracket3to5}</span>
          <span className="text-[10px] text-slate-400">Éveil à la foi</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">
            {earlyChildhoodMax + 1} - {primaryMax} ans (Primaires)
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{bracket6to8}</span>
          <span className="text-[10px] text-slate-400">Apprentissage biblique</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">
            {primaryMax + 1} - {childExitAge} ans (Juniors)
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{bracket9to11}</span>
          <span className="text-[10px] text-slate-400">Pré-adolescence chrétienne</span>
        </div>
      </div>

      {/* Synthèse Garçons / Filles & Présentations */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 block">Garçons</span>
            <span className="text-xl font-black text-blue-950 mt-0.5 block">{boys}</span>
          </div>
          <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
            {children.length > 0 ? Math.round((boys / children.length) * 100) : 0}%
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-pink-800 block">Filles</span>
            <span className="text-xl font-black text-pink-950 mt-0.5 block">{girls}</span>
          </div>
          <span className="text-xs font-bold text-pink-700 bg-pink-100 px-2 py-0.5 rounded-full">
            {children.length > 0 ? Math.round((girls / children.length) * 100) : 0}%
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 block">
              Présentations au Temple
            </span>
            <span className="text-xl font-black text-purple-950 mt-0.5 block">{presentationsCount}</span>
          </div>
          <Link
            href="/secretariat/registres?tab=presentations"
            className="text-[11px] font-bold text-purple-800 hover:underline"
          >
            Registre →
          </Link>
        </div>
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
            Total inscrits au Département des Enfants : <span className="text-purple-700">{children.length} enfants</span>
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
