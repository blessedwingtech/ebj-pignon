'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Users,
  Shield,
  FileText,
  Calendar,
  HeartHandshake,
  Cake,
  Baby,
  Truck,
  Filter,
  RotateCcw,
  UserCheck,
  CheckCircle,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  MapPin,
  Clock,
  MessageCircle,
  Download,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';
import { formatDateFrench, calculateAge } from '@/lib/member-utils';

export interface DashboardMember {
  id: string;
  memberNumber: string;
  firstName: string;
  lastName: string;
  gender: 'MALE' | 'FEMALE';
  birthDate: string;
  ageCategory: string;
  maritalStatus: string;
  churchMembershipStatus: string;
  status: string;
  neighborhood?: string | null;
  phone?: string | null;
  baptismDate?: string | null;
  conversionDate?: string | null;
  createdAt: string;
  ministries: { id: string; name: string; code: string }[];
}

export interface DashboardService {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  attendancesCount: number;
  assignedRolesCount: number;
}

export interface ExecutiveDashboardProps {
  initialTab?: 'pasteur' | 'secretaire' | 'admin' | 'logistique' | 'enfants';
  showRoleTabs?: boolean;
  members: DashboardMember[];
  services: DashboardService[];
  neighborhoods: { id: string; name: string }[];
  ministries: { id: string; name: string; code: string }[];
  todayAnniversaries: any[];
  upcoming7DaysAnniversaries: any[];
  pendingAlerts: any[];
  newPrayers: any[];
  childPresentationsCount: number;
  marriagesCount: number;
  funeralsCount: number;
  usersCount: number;
  auditLogsCount: number;
  isLogisticsUser?: boolean;
}

export default function ExecutiveDashboard({
  initialTab = 'pasteur',
  showRoleTabs = true,
  members,
  services,
  neighborhoods,
  ministries,
  todayAnniversaries,
  upcoming7DaysAnniversaries,
  pendingAlerts,
  newPrayers,
  childPresentationsCount,
  marriagesCount,
  funeralsCount,
  usersCount,
  auditLogsCount,
  isLogisticsUser = false,
}: ExecutiveDashboardProps) {
  const { language, t } = useTranslation();
  const isCreole = language === 'ht';

  // Onglet actif
  const [activeTab, setActiveTab] = useState<'pasteur' | 'secretaire' | 'admin' | 'logistique' | 'enfants'>(initialTab);

  // Filtres Démographiques Dynamiques
  const [filterGender, setFilterGender] = useState<string>('ALL');
  const [filterMinistry, setFilterMinistry] = useState<string>('ALL');
  const [filterMarital, setFilterMarital] = useState<string>('ALL');
  const [filterAgeCategory, setFilterAgeCategory] = useState<string>('ALL');
  const [filterNeighborhood, setFilterNeighborhood] = useState<string>('ALL');
  const [filterChurchStatus, setFilterChurchStatus] = useState<string>('ALL');
  const [filterSearch, setFilterSearch] = useState<string>('');

  const hasActiveFilters =
    filterGender !== 'ALL' ||
    filterMinistry !== 'ALL' ||
    filterMarital !== 'ALL' ||
    filterAgeCategory !== 'ALL' ||
    filterNeighborhood !== 'ALL' ||
    filterChurchStatus !== 'ALL' ||
    filterSearch.trim() !== '';

  const handleResetFilters = () => {
    setFilterGender('ALL');
    setFilterMinistry('ALL');
    setFilterMarital('ALL');
    setFilterAgeCategory('ALL');
    setFilterNeighborhood('ALL');
    setFilterChurchStatus('ALL');
    setFilterSearch('');
  };

  // Filtrage réactif des membres
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      // 1. Sexe
      if (filterGender !== 'ALL' && m.gender !== filterGender) return false;

      // 2. Ministère
      if (filterMinistry !== 'ALL') {
        const inMinistry = m.ministries.some((min) => min.id === filterMinistry || min.code === filterMinistry);
        if (!inMinistry) return false;
      }

      // 3. État matrimonial
      if (filterMarital !== 'ALL' && m.maritalStatus !== filterMarital) return false;

      // 4. Catégorie d'âge
      if (filterAgeCategory !== 'ALL') {
        const age = calculateAge(new Date(m.birthDate));
        if (filterAgeCategory === 'CHILD' && age >= 12) return false;
        if (filterAgeCategory === 'YOUTH' && (age < 12 || age > 25)) return false;
        if (filterAgeCategory === 'ADULT' && (age < 26 || age > 60)) return false;
        if (filterAgeCategory === 'SENIOR' && age <= 60) return false;
      }

      // 5. Quartier
      if (filterNeighborhood !== 'ALL' && m.neighborhood !== filterNeighborhood) return false;

      // 6. Statut d'Église
      if (filterChurchStatus !== 'ALL' && m.churchMembershipStatus !== filterChurchStatus) return false;

      // 7. Recherche textuelle
      if (filterSearch.trim()) {
        const query = filterSearch.toLowerCase();
        const fullName = `${m.firstName} ${m.lastName}`.toLowerCase();
        const mat = m.memberNumber.toLowerCase();
        if (!fullName.includes(query) && !mat.includes(query)) return false;
      }

      return true;
    });
  }, [
    members,
    filterGender,
    filterMinistry,
    filterMarital,
    filterAgeCategory,
    filterNeighborhood,
    filterChurchStatus,
    filterSearch,
  ]);

  // Statistiques calculées sur l'échantillon filtré
  const stats = useMemo(() => {
    const total = filteredMembers.length;
    let males = 0;
    let females = 0;
    let baptized = 0;
    let under12 = 0; // Enfants
    let youth12to25 = 0;
    let adult26to60 = 0;
    let senior60Plus = 0;
    let totalAge = 0;

    const neighborhoodCounts: Record<string, number> = {};
    const maritalCounts: Record<string, number> = {};

    for (const m of filteredMembers) {
      if (m.gender === 'MALE') males++;
      else females++;

      if (m.churchMembershipStatus === 'BAPTIZED_MEMBER') baptized++;

      const age = calculateAge(new Date(m.birthDate));
      totalAge += age;

      if (age < 12) under12++;
      else if (age <= 25) youth12to25++;
      else if (age <= 60) adult26to60++;
      else senior60Plus++;

      const n = m.neighborhood || (isCreole ? 'Pa presize' : 'Non précisé');
      neighborhoodCounts[n] = (neighborhoodCounts[n] || 0) + 1;

      maritalCounts[m.maritalStatus] = (maritalCounts[m.maritalStatus] || 0) + 1;
    }

    return {
      total,
      males,
      females,
      baptized,
      averageAge: total > 0 ? Math.round(totalAge / total) : 0,
      under12,
      youth12to25,
      adult26to60,
      senior60Plus,
      neighborhoodCounts,
      maritalCounts,
    };
  }, [filteredMembers, isCreole]);

  // Statistiques spécifiques au Département des Enfants
  const childrenStats = useMemo(() => {
    const allChildren = members.filter((m) => calculateAge(new Date(m.birthDate)) < 12);
    let boys = 0;
    let girls = 0;
    let bracket0to2 = 0; // Pouponnière
    let bracket3to5 = 0; // Petite enfance
    let bracket6to8 = 0; // Primaires
    let bracket9to11 = 0; // Cadets

    const childrenNeighborhoods: Record<string, number> = {};

    for (const c of allChildren) {
      if (c.gender === 'MALE') boys++;
      else girls++;

      const age = calculateAge(new Date(c.birthDate));
      if (age <= 2) bracket0to2++;
      else if (age <= 5) bracket3to5++;
      else if (age <= 8) bracket6to8++;
      else bracket9to11++;

      const n = c.neighborhood || (isCreole ? 'Pa presize' : 'Non précisé');
      childrenNeighborhoods[n] = (childrenNeighborhoods[n] || 0) + 1;
    }

    return {
      totalChildren: allChildren.length,
      boys,
      girls,
      bracket0to2,
      bracket3to5,
      bracket6to8,
      bracket9to11,
      childrenNeighborhoods,
      childrenList: allChildren,
    };
  }, [members, isCreole]);

  return (
    <div className="space-y-6">
      {/* 1. SÉLECTEUR D'ONGLETS EXÉCUTIFS (réservé à l'Administrateur Global) */}
      {showRoleTabs && (
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-1.5 overflow-x-auto scrollbar-thin">
        <button
          onClick={() => setActiveTab('pasteur')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'pasteur'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>{isCreole ? '1. Vue Pastè' : '1. Vue Pasteur'}</span>
        </button>

        <button
          onClick={() => setActiveTab('secretaire')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'secretaire'
              ? 'bg-church-900 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>{isCreole ? '2. Vue Sekretarya' : '2. Vue Secrétaire'}</span>
        </button>

        <button
          onClick={() => setActiveTab('admin')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'admin'
              ? 'bg-rose-700 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>{isCreole ? '3. Vue Admin' : '3. Vue Administrateur'}</span>
        </button>

        <button
          onClick={() => setActiveTab('logistique')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'logistique'
              ? 'bg-amber-500 text-church-950 shadow-md font-black'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>{isCreole ? '4. Vue Lojistik' : '4. Vue Resp. Logistique'}</span>
        </button>

        <button
          onClick={() => setActiveTab('enfants')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'enfants'
              ? 'bg-purple-700 text-white shadow-md font-black'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Baby className="w-4 h-4" />
          <span>{isCreole ? '5. Depatman Timoun' : '5. Département des Enfants'}</span>
        </button>
      </div>
      )}

      {/* 2. BARRE DE FILTRES DÉMOGRAPHIQUES MULTI-CRITÈRES */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-church-50 text-church-900 rounded-xl">
              <Filter className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2">
                <span>Filtres de Taille & Démographie</span>
                <span className="bg-church-100 text-church-900 text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {stats.total} / {members.length} membres ({members.length > 0 ? Math.round((stats.total / members.length) * 100) : 0}%)
                </span>
              </h3>
              <p className="text-[11px] text-slate-500">
                Affinez les statistiques par sexe, ministère, tranche d&apos;âge, zone ou état matrimonial
              </p>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center space-x-1.5 text-xs text-rose-700 hover:text-rose-900 font-bold bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-xl border border-rose-200 transition-colors w-fit"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Réinitialiser les filtres</span>
            </button>
          )}
        </div>

        {/* Ligne des sélecteurs de filtres */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
          {/* Sexe */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Sexe
            </label>
            <select
              value={filterGender}
              onChange={(e) => setFilterGender(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-church-600"
            >
              <option value="ALL">Tous les sexes</option>
              <option value="MALE">Hommes ({members.filter((m) => m.gender === 'MALE').length})</option>
              <option value="FEMALE">Femmes ({members.filter((m) => m.gender === 'FEMALE').length})</option>
            </select>
          </div>

          {/* Ministère */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Ministère / Chorale
            </label>
            <select
              value={filterMinistry}
              onChange={(e) => setFilterMinistry(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-church-600"
            >
              <option value="ALL">Tous les ministères</option>
              {ministries.map((min) => (
                <option key={min.id} value={min.id}>
                  {min.name}
                </option>
              ))}
            </select>
          </div>

          {/* État matrimonial */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              État matrimonial
            </label>
            <select
              value={filterMarital}
              onChange={(e) => setFilterMarital(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-church-600"
            >
              <option value="ALL">Tous états civils</option>
              <option value="SINGLE">Célibataire</option>
              <option value="MARRIED">Marié(e)</option>
              <option value="WIDOWED">Veuf / Veuve</option>
              <option value="DIVORCED">Divorcé(e)</option>
            </select>
          </div>

          {/* Âge / Tranche */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Tranche d&apos;âge
            </label>
            <select
              value={filterAgeCategory}
              onChange={(e) => setFilterAgeCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-church-600"
            >
              <option value="ALL">Tous âges</option>
              <option value="CHILD">Enfants (&lt; 12 ans)</option>
              <option value="YOUTH">Jeunes (12 - 25 ans)</option>
              <option value="ADULT">Adultes (26 - 60 ans)</option>
              <option value="SENIOR">Aînés (&gt; 60 ans)</option>
            </select>
          </div>

          {/* Zone / Quartier */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Zone / Quartier
            </label>
            <select
              value={filterNeighborhood}
              onChange={(e) => setFilterNeighborhood(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-church-600"
            >
              <option value="ALL">Tous les quartiers</option>
              {neighborhoods.map((n) => (
                <option key={n.id} value={n.name}>
                  {n.name}
                </option>
              ))}
            </select>
          </div>

          {/* Recherche Nom / Matricule */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Recherche Nom / Mat.
            </label>
            <input
              type="text"
              placeholder="ex: Jean ou EBJP..."
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-church-600"
            />
          </div>
        </div>

        {/* Synthèse des chiffres filtrés */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Effectif Filtré</span>
            <span className="text-xl font-black text-slate-900">{stats.total}</span>
          </div>

          <div className="p-3 bg-blue-50/70 rounded-2xl border border-blue-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 block">Hommes / Femmes</span>
            <span className="text-base font-black text-blue-950">
              {stats.males} H ({stats.total > 0 ? Math.round((stats.males / stats.total) * 100) : 0}%) • {stats.females} F
            </span>
          </div>

          <div className="p-3 bg-amber-50/70 rounded-2xl border border-amber-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">Membres Baptisés</span>
            <span className="text-base font-black text-amber-950">
              {stats.baptized} ({stats.total > 0 ? Math.round((stats.baptized / stats.total) * 100) : 0}%)
            </span>
          </div>

          <div className="p-3 bg-emerald-50/70 rounded-2xl border border-emerald-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">Âge Moyen</span>
            <span className="text-base font-black text-emerald-950">{stats.averageAge} ans</span>
          </div>

          <div className="p-3 bg-purple-50/70 rounded-2xl border border-purple-100 col-span-2 sm:col-span-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 block">Enfants / Jeunes</span>
            <span className="text-base font-black text-purple-950">
              {stats.under12} enf. • {stats.youth12to25} jèn
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          CONTENU DE L'ONGLET 1 : VUE PASTEUR
      ========================================================================= */}
      {activeTab === 'pasteur' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Carte 1 : Alertes d'absences fraternelles & visites */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-rose-50 text-rose-700 rounded-xl">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Visites & Suivi Fraternel</h4>
                    <p className="text-[11px] text-slate-500">Membres absents 3+ cultes consécutifs</p>
                  </div>
                </div>
                <span className="bg-rose-100 text-rose-900 px-2 py-0.5 rounded-full font-bold text-xs">
                  {pendingAlerts.length}
                </span>
              </div>

              {pendingAlerts.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs">
                  <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                  Aucune alerte d&apos;absence en attente. Tout le troupeau est fidèle !
                </div>
              ) : (
                <div className="space-y-2">
                  {pendingAlerts.slice(0, 4).map((alt) => (
                    <div
                      key={alt.id}
                      className="p-3 bg-rose-50/50 rounded-2xl border border-rose-100 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900 block">
                          {alt.member.firstName} {alt.member.lastName}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {alt.member.neighborhood || 'Pignon'} • {alt.consecutiveAbsences} absences
                        </span>
                      </div>
                      <Link
                        href="/pasteur/alertes"
                        className="px-2.5 py-1 bg-white border border-rose-300 text-rose-800 rounded-lg font-bold text-[10px] hover:bg-rose-100 transition-colors"
                      >
                        Visiter
                      </Link>
                    </div>
                  ))}
                </div>
              )}

              <Link
                href="/pasteur/alertes"
                className="block text-center text-xs font-bold text-church-800 hover:text-church-900 pt-1"
              >
                Gérer toutes les alertes de visite →
              </Link>
            </div>

            {/* Carte 2 : Requêtes d'intercession et prières */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Requêtes de Prière</h4>
                    <p className="text-[11px] text-slate-500">Besoins soumis par les familles</p>
                  </div>
                </div>
                <span className="bg-indigo-100 text-indigo-900 px-2 py-0.5 rounded-full font-bold text-xs">
                  {newPrayers.length}
                </span>
              </div>

              {newPrayers.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs">
                  Aucune nouvelle requête soumise pour le moment.
                </div>
              ) : (
                <div className="space-y-2">
                  {newPrayers.slice(0, 4).map((pr) => (
                    <div
                      key={pr.id}
                      className="p-3 bg-indigo-50/40 rounded-2xl border border-indigo-100 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">
                          {pr.member ? `${pr.member.firstName} ${pr.member.lastName}` : 'Membre confidentiel'}
                        </span>
                        <span className="text-[10px] text-indigo-700 font-semibold bg-indigo-100 px-2 py-0.2 rounded">
                          Nouveau
                        </span>
                      </div>
                      <p className="text-slate-600 line-clamp-1 italic">« {pr.title} »</p>
                    </div>
                  ))}
                </div>
              )}

              <Link
                href="/pasteur/prieres"
                className="block text-center text-xs font-bold text-church-800 hover:text-church-900 pt-1"
              >
                Accéder au registre d&apos;intercession pastorale →
              </Link>
            </div>

            {/* Carte 3 : Prochain Culte & Planning pastoral */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-amber-50 text-amber-800 rounded-xl">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Planning des Cultes</h4>
                    <p className="text-[11px] text-slate-500">Officiants & programme liturgique</p>
                  </div>
                </div>
              </div>

              {services.length > 0 ? (
                <div className="p-4 bg-church-50/60 rounded-2xl border border-church-100 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-church-800 block">
                    Prochain Office
                  </span>
                  <h5 className="font-bold text-slate-900 text-sm">{services[0].title}</h5>
                  <p className="text-xs text-slate-600 flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    {formatDateFrench(services[0].date)} • {services[0].startTime} - {services[0].endTime}
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/pasteur/planning"
                      className="inline-block bg-church-900 hover:bg-church-800 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl shadow-sm transition-colors"
                    >
                      Planifier les Prédicateurs & Rôles
                    </Link>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">Aucun culte programmé prochainement.</p>
              )}

              <Link
                href="/pasteur/planning"
                className="block text-center text-xs font-bold text-church-800 hover:text-church-900 pt-1"
              >
                Voir le calendrier annuel complet →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CONTENU DE L'ONGLET 2 : VUE SECRÉTAIRE
      ========================================================================= */}
      {activeTab === 'secretaire' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-900 flex items-center justify-center font-bold">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 block leading-tight">{members.length}</span>
                <span className="text-xs text-slate-500">Membres Enregistrés</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-900 flex items-center justify-center font-bold">
                <Baby className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 block leading-tight">
                  {childPresentationsCount}
                </span>
                <span className="text-xs text-slate-500">Présentations au Temple</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-900 flex items-center justify-center font-bold">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 block leading-tight">
                  {marriagesCount}
                </span>
                <span className="text-xs text-slate-500">Mariages Célébrés</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 block leading-tight">
                  {funeralsCount}
                </span>
                <span className="text-xs text-slate-500">Registre Décès / Funérailles</span>
              </div>
            </div>
          </div>

          {/* Raccourcis Registres Ecclésiaux */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center justify-between">
              <span>Registres Ecclésiaux Officiels</span>
              <Link href="/secretariat/registres" className="text-xs text-church-800 hover:underline">
                Accéder aux registres complets →
              </Link>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                href="/secretariat/registres?tab=presentations"
                className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors block"
              >
                <span className="text-xs font-bold text-slate-900 block">Présentations d&apos;Enfants</span>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Enregistrer un acte de bénédiction et dédicace au temple
                </span>
              </Link>
              <Link
                href="/secretariat/registres?tab=marriages"
                className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors block"
              >
                <span className="text-xs font-bold text-slate-900 block">Registre des Mariages</span>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Consigner les unions chrétiennes célébrées à l&apos;EBJP
                </span>
              </Link>
              <Link
                href="/secretariat/registres?tab=funerals"
                className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors block"
              >
                <span className="text-xs font-bold text-slate-900 block">Funérailles & Décès</span>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Mise à jour des statuts paroissiaux et actes d&apos;obsèques
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CONTENU DE L'ONGLET 3 : VUE ADMINISTRATEUR
      ========================================================================= */}
      {activeTab === 'admin' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-900 flex items-center justify-center font-bold">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 block leading-tight">{usersCount}</span>
                <span className="text-xs text-slate-500">Comptes Utilisateurs Actifs</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-900 flex items-center justify-center font-bold">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 block leading-tight">{auditLogsCount}</span>
                <span className="text-xs text-slate-500">Actions Traçées dans l&apos;Audit</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-900 flex items-center justify-center font-bold">
                <Settings className="w-6 h-6" />
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 block leading-tight">Actif</span>
                <span className="text-xs text-slate-500">Paramètres de l&apos;Église</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              href="/admin/utilisateurs"
              className="p-5 bg-white rounded-3xl border border-slate-200 hover:border-church-500 shadow-sm transition-all group block"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="font-bold text-slate-900 text-sm group-hover:text-church-900">
                    Gestion des Utilisateurs & Rôles
                  </h5>
                  <p className="text-xs text-slate-500 mt-1">
                    Création des comptes, attribution des privilèges, réinitialisation de mot de passe
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-church-900" />
              </div>
            </Link>

            <Link
              href="/admin/audit"
              className="p-5 bg-white rounded-3xl border border-slate-200 hover:border-church-500 shadow-sm transition-all group block"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="font-bold text-slate-900 text-sm group-hover:text-church-900">
                    Journal d&apos;Audit Sécurisé
                  </h5>
                  <p className="text-xs text-slate-500 mt-1">
                    Traçabilité complète des modifications administratives et de sécurité
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-church-900" />
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* =========================================================================
          CONTENU DE L'ONGLET 4 : VUE RESPONSABLE LOGISTIQUE
      ========================================================================= */}
      {activeTab === 'logistique' && (
        <div className="space-y-6">
          <div className="bg-amber-500/10 border-2 border-amber-400 p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-amber-500 text-church-950 rounded-2xl font-bold shrink-0">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-sm sm:text-base">
                  Centre Logistique & Fêtes Fraternelles
                </h4>
                <p className="text-xs text-amber-900 mt-0.5">
                  Rappels anniversaires J-7, affiches commémoratives HD, messages WhatsApp & calendrier des cultes
                </p>
              </div>
            </div>

            <Link
              href="/logistique/anniversaires"
              className="inline-flex items-center space-x-2 bg-church-900 hover:bg-church-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-all shrink-0 w-fit"
            >
              <Cake className="w-4 h-4 text-gold-400" />
              <span>Générateur d&apos;Affiches HD & Vœux</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Anniversaires J-7 imminents */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <Cake className="w-5 h-5 text-amber-600" />
                  <h4 className="font-bold text-slate-900 text-sm">
                    {isCreole ? 'Annivèsè k ap vini (J-7)' : 'Anniversaires Imminents (J-7)'}
                  </h4>
                </div>
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold text-xs">
                  {upcoming7DaysAnniversaries.length}
                </span>
              </div>

              {upcoming7DaysAnniversaries.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4 text-center">
                  Aucun anniversaire dans les 7 prochains jours.
                </p>
              ) : (
                <div className="space-y-2">
                  {upcoming7DaysAnniversaries.map((ann: any) => {
                    const cleanPhone = ann.phone ? ann.phone.replace(/[\s\-\+\(\)]/g, '') : null;
                    const waText = encodeURIComponent(
                      `Tout kominote Legliz Batis Jerizalèm nan Piyon ap swete w yon trè bèl fèt ${ann.firstName} ${ann.lastName} anba favè Bondye ! (Sòm 90:12)`
                    );

                    return (
                      <div
                        key={ann.id}
                        className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900 block">
                            {ann.firstName} {ann.lastName}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {ann.typeLabel} • Dans {ann.daysUntil} jour(s)
                          </span>
                        </div>

                        <div className="flex items-center space-x-1.5">
                          {cleanPhone && (
                            <a
                              href={`https://wa.me/${cleanPhone}?text=${waText}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm"
                              title="Envoyer vœux WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <Link
                            href="/logistique/anniversaires"
                            className="px-2.5 py-1 bg-church-900 text-white rounded-lg font-bold text-[10px]"
                          >
                            Affiche HD
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Calendrier Annuel et Préparation des Cultes */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-church-800" />
                  <h4 className="font-bold text-slate-900 text-sm">Calendrier Annuel des Cultes</h4>
                </div>
                <Link
                  href="/logistique/planning"
                  className="text-xs font-bold text-church-800 hover:underline"
                >
                  Ouvrir le calendrier →
                </Link>
              </div>

              <div className="space-y-2.5">
                {services.slice(0, 3).map((srv) => (
                  <div
                    key={srv.id}
                    className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900 block">{srv.title}</span>
                      <span className="text-[10px] text-slate-500">
                        {formatDateFrench(srv.date)} • {srv.startTime} - {srv.endTime}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold bg-church-100 text-church-900 px-2 py-0.5 rounded">
                      {srv.assignedRolesCount} officiant(s)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CONTENU DE L'ONGLET 5 : DÉPARTEMENT DES ENFANTS
      ========================================================================= */}
      {activeTab === 'enfants' && (
        <div className="space-y-6">
          <div className="bg-purple-900 text-white p-6 rounded-3xl shadow-md relative overflow-hidden">
            <div className="flex items-center space-x-3 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-purple-700 text-white flex items-center justify-center font-bold shadow">
                <Baby className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xs uppercase font-bold text-purple-200 tracking-wider">
                  Direction Spécialisée
                </span>
                <h3 className="text-xl font-black tracking-tight">
                  Département des Enfants de l&apos;EBJP
                </h3>
                <p className="text-xs text-purple-200 mt-0.5">
                  Effectif pédiatrique, répartition par âges, présentations au temple et suivi des familles
                </p>
              </div>
            </div>
          </div>

          {/* 4 Tranches d'âge pédiatriques de l'église */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 block">
                0 - 2 ans (Pouponnière)
              </span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                {childrenStats.bracket0to2}
              </span>
              <span className="text-[11px] text-slate-400">Bébés & Berceau</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 block">
                3 - 5 ans (Petite Enfance)
              </span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                {childrenStats.bracket3to5}
              </span>
              <span className="text-[11px] text-slate-400">Éveil à la foi</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 block">
                6 - 8 ans (Primaires)
              </span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                {childrenStats.bracket6to8}
              </span>
              <span className="text-[11px] text-slate-400">Apprentissage biblique</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 block">
                9 - 11 ans (Cadets / Juniors)
              </span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                {childrenStats.bracket9to11}
              </span>
              <span className="text-[11px] text-slate-400">Pré-adolescence chrétienne</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Répartition Garçons / Filles */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm uppercase tracking-wider border-b border-slate-100 pb-2">
                Répartition Garçons & Filles
              </h4>
              <div className="flex items-center gap-4">
                <div className="flex-1 p-4 bg-blue-50/70 rounded-2xl border border-blue-100 text-center">
                  <span className="text-xs text-blue-800 font-bold block">Garçons</span>
                  <span className="text-2xl font-black text-blue-950 mt-1 block">{childrenStats.boys}</span>
                  <span className="text-[10px] text-blue-700">
                    {childrenStats.totalChildren > 0
                      ? Math.round((childrenStats.boys / childrenStats.totalChildren) * 100)
                      : 0}%
                  </span>
                </div>

                <div className="flex-1 p-4 bg-pink-50/70 rounded-2xl border border-pink-100 text-center">
                  <span className="text-xs text-pink-800 font-bold block">Filles</span>
                  <span className="text-2xl font-black text-pink-950 mt-1 block">{childrenStats.girls}</span>
                  <span className="text-[10px] text-pink-700">
                    {childrenStats.totalChildren > 0
                      ? Math.round((childrenStats.girls / childrenStats.totalChildren) * 100)
                      : 0}%
                  </span>
                </div>
              </div>
            </div>

            {/* Répartition géographique des enfants */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm uppercase tracking-wider border-b border-slate-100 pb-2">
                Distribution des Enfants par Quartier
              </h4>
              <div className="space-y-1.5 max-h-48 overflow-y-auto text-xs">
                {Object.entries(childrenStats.childrenNeighborhoods).map(([qName, count]) => (
                  <div
                    key={qName}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <span className="font-medium text-slate-800">{qName}</span>
                    <span className="font-bold text-purple-900 bg-purple-100 px-2 py-0.5 rounded-full text-[10px]">
                      {count} enfant(s)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
