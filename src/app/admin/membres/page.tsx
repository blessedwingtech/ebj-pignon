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
  Briefcase,
  ChevronRight,
  ShieldAlert,
  Home,
} from 'lucide-react';
import { formatDateFrench, calculateAge, isMinor } from '@/lib/member-utils';
import Pagination from '@/components/Pagination';

export default async function AdminMembersPage({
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
            Dossiers des Membres & Familles
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {totalCount} membre(s) répertorié(s) selon vos critères de recherche
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            href="/admin/import"
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold px-4 py-2 rounded-xl text-xs transition-colors"
          >
            Import CSV / Excel
          </Link>
          <Link
            href="/admin/membres/nouveau"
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
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            />
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          </div>

          <div>
            <select
              name="status"
              defaultValue={statusFilter}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
            >
              <option value="ALL">Tous les statuts</option>
              <option value="ACTIVE">Actifs sur place</option>
              <option value="STUDYING_WORKING_AWAY">En études/travail ailleurs</option>
              <option value="TRANSFERRED">Transférés</option>
              <option value="INACTIVE">Inactifs</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <select
              name="neighborhood"
              defaultValue={neighborhoodFilter}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600 focus:bg-white"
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
              className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-2 rounded-xl text-xs shrink-0"
            >
              Filtrer
            </button>
          </div>
        </form>
      </div>

      {/* Tableau responsive des membres */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Matricule</th>
                <th className="py-3 px-4">Nom & Prénom</th>
                <th className="py-3 px-4">Âge / Sexe</th>
                <th className="py-3 px-4">Quartier & Téléphone</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4">Famille</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {members.length > 0 ? (
                members.map((m) => {
                  const age = calculateAge(m.birthDate);
                  const minor = isMinor(m.birthDate);

                  return (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-church-900">
                        {m.memberNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 text-sm flex items-center space-x-1.5">
                          <span>{m.firstName} {m.lastName}</span>
                          {minor && (
                            <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-1.5 py-0.2 rounded border border-amber-300">
                              Mineur ({age} ans)
                            </span>
                          )}
                        </div>
                        {m.maidenName && (
                          <span className="text-[11px] text-slate-400">épouse {m.maidenName}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {age} ans • {m.gender === 'MALE' ? 'M' : 'F'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-slate-800 font-semibold">{m.neighborhood || '-'}</span>
                        <div className="text-[11px] text-slate-500">{m.phone || 'Pas de tél.'}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        {m.status === 'ACTIVE' && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Actif
                          </span>
                        )}
                        {m.status === 'STUDYING_WORKING_AWAY' && (
                          <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center w-max">
                            <Briefcase className="w-3 h-3 mr-1" /> Ailleurs
                          </span>
                        )}
                        {m.status === 'TRANSFERRED' && (
                          <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Transféré
                          </span>
                        )}
                        {m.status === 'INACTIVE' && (
                          <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Inactif
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {m.family ? (
                          <span className="text-slate-700 font-semibold flex items-center">
                            <Home className="w-3 h-3 mr-1 text-slate-400" />
                            {m.family.name}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">-</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1">
                        {m.phone && (
                          <a
                            href={`https://wa.me/${m.phone.replace(/[\s\-\+\(\)]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-xs font-bold text-green-700 hover:text-green-900 bg-green-50 hover:bg-green-100 px-2.5 py-1.5 rounded-lg transition-colors"
                            title="Contacter par WhatsApp"
                          >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.75.75 0 00.917.918l4.458-1.495A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.37 0-4.567-.8-6.32-2.144l-.44-.348-3.166 1.061 1.061-3.166-.348-.44A9.955 9.955 0 012 12C2 6.486 6.486 2 12 2s10 4.486 10 10-4.486 10-10 10z"/></svg>
                          </a>
                        )}
                        <Link
                          href={`/admin/membres/${m.id}`}
                          className="inline-flex items-center text-xs font-bold text-church-800 hover:text-church-950 bg-church-50 hover:bg-church-100 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          <span>Dossier</span>
                          <ChevronRight className="w-3.5 h-3.5 ml-1" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Aucun membre ne correspond à votre recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={totalCount}
            pageSize={pageSize}
            basePath="/admin/membres"
            queryParams={{ q: query, status: statusFilter, neighborhood: neighborhoodFilter }}
          />
        </div>
      </div>
    </div>
  );
}
