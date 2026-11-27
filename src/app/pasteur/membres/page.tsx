import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import {
  Users,
  Search,
  Filter,
  UserPlus,
  ChevronRight,
  Home,
  ShieldCheck,
} from 'lucide-react';
import { formatDateFrench, calculateAge } from '@/lib/member-utils';
import Pagination from '@/components/Pagination';

export default async function PastorMembersPage({
  searchParams,
}: {
  searchParams: { q?: string; status?: string; neighborhood?: string; page?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !['ADMIN', 'PASTOR_COUNCIL'].includes((session.user as any).role)) {
    redirect('/connexion');
  }

  const query = searchParams.q || '';
  const statusFilter = searchParams.status || '';
  const neighborhoodFilter = searchParams.neighborhood || '';
  const page = Math.max(1, parseInt(searchParams.page || '1', 10));
  const pageSize = 20;

  const whereClause: any = {};

  if (query) {
    whereClause.OR = [
      { firstName: { contains: query, mode: 'insensitive' } },
      { lastName: { contains: query, mode: 'insensitive' } },
      { memberNumber: { contains: query, mode: 'insensitive' } },
      { phone: { contains: query } },
    ];
  }

  if (statusFilter && statusFilter !== 'ALL') {
    whereClause.status = statusFilter;
  }

  if (neighborhoodFilter && neighborhoodFilter !== 'ALL') {
    whereClause.neighborhood = neighborhoodFilter;
  }

  const [totalCount, members, neighborhoods] = await Promise.all([
    prisma.member.count({ where: whereClause }),
    prisma.member.findMany({
      where: whereClause,
      include: {
        family: true,
        memberships: {
          include: {
            ministry: true,
          },
        },
      },
      orderBy: [
        { lastName: 'asc' },
        { firstName: 'asc' },
      ],
      take: pageSize,
      skip: (page - 1) * pageSize,
    }),
    prisma.neighborhood.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
            <Users className="w-6 h-6 mr-2 text-church-800" />
            Registre des Âmes & Dossiers des Familles
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {totalCount} âme(s) répertoriée(s) sous la charge pastorale
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            href="/secretariat/membres/nouveau"
            className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm transition-colors flex items-center space-x-1.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>Nouveau Membre</span>
          </Link>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <form method="GET" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="Rechercher par nom, prénom, matricule, tél..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          <div>
            <select
              name="status"
              defaultValue={statusFilter}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="ALL">Tous les statuts paroissiaux</option>
              <option value="ACTIVE">Actif (Résident)</option>
              <option value="STUDYING_WORKING_AWAY">Mobilité / Études</option>
              <option value="TRANSFERRED">Transféré</option>
              <option value="INACTIVE">Inactif</option>
              <option value="DECEASED">Décédé</option>
            </select>
          </div>

          <div className="flex space-x-2">
            <select
              name="neighborhood"
              defaultValue={neighborhoodFilter}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="ALL">Tous les quartiers</option>
              {neighborhoods.map((n) => (
                <option key={n.id} value={n.name}>
                  {n.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-2 rounded-xl text-xs shrink-0 shadow-sm transition-colors"
            >
              Filtrer
            </button>
          </div>
        </form>
      </div>

      {/* Tableau des membres */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5">Matricule</th>
                <th className="px-5 py-3.5">Nom & Prénoms</th>
                <th className="px-5 py-3.5">Âge / Catégorie</th>
                <th className="px-5 py-3.5">Quartier & Téléphone</th>
                <th className="px-5 py-3.5">Statut</th>
                <th className="px-5 py-3.5 text-right">Dossier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    Aucun membre ne correspond à vos critères de recherche.
                  </td>
                </tr>
              ) : (
                members.map((m) => {
                  const age = calculateAge(m.birthDate);
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-mono font-bold text-church-900">
                        {m.memberNumber}
                      </td>
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/admin/membres/${m.id}`}
                          className="font-bold text-slate-900 hover:text-church-900 block"
                        >
                          {m.firstName} {m.lastName}
                        </Link>
                        {m.family && (
                          <span className="text-[10px] text-slate-400 flex items-center mt-0.5">
                            <Home className="w-3 h-3 mr-1 text-slate-300" />
                            {m.family.name}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-slate-800">{age} ans</span>
                        <span className="text-[10px] text-slate-400 block">
                          Né(e) le {formatDateFrench(m.birthDate)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-medium text-slate-800 block">
                          {m.neighborhood || 'Pignon'}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {m.phone || 'Non renseigné'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            m.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : m.status === 'STUDYING_WORKING_AWAY'
                              ? 'bg-blue-100 text-blue-800'
                              : m.status === 'TRANSFERRED'
                              ? 'bg-amber-100 text-amber-800'
                              : m.status === 'DECEASED'
                              ? 'bg-slate-200 text-slate-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {m.status === 'ACTIVE'
                            ? 'Actif'
                            : m.status === 'STUDYING_WORKING_AWAY'
                            ? 'Mobilité'
                            : m.status === 'TRANSFERRED'
                            ? 'Transféré'
                            : m.status === 'DECEASED'
                            ? 'Décédé'
                            : 'Inactif'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/admin/membres/${m.id}`}
                          className="inline-flex items-center text-xs font-bold text-church-800 hover:text-church-900 bg-church-50 hover:bg-church-100 px-3 py-1.5 rounded-xl transition-colors"
                        >
                          <span>Consulter</span>
                          <ChevronRight className="w-3.5 h-3.5 ml-1" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={totalCount}
            pageSize={pageSize}
            basePath="/pasteur/membres"
            queryParams={{ q: query, status: statusFilter, neighborhood: neighborhoodFilter }}
          />
        </div>
      </div>
    </div>
  );
}
