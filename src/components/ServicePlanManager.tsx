'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  User,
  Plus,
  Loader2,
  Clock,
  BookOpen,
  Mic,
  CheckCircle2,
  XCircle,
  X,
  CalendarDays,
  FileText,
  Sparkles,
  Music,
  Flame,
  Wheat,
  Heart,
  Droplet,
  Layers,
  ChevronRight,
  Search,
  Users,
  CheckSquare,
  Square,
  AlertCircle,
} from 'lucide-react';
import { formatDateFrench } from '@/lib/member-utils';

interface ServiceItem {
  id: string;
  title: string;
  date: string | Date;
  startTime: string;
  endTime: string;
  notes?: string | null;
  requiresAttendance?: boolean;
  plans: {
    id: string;
    roleName: string;
    notes?: string | null;
    scripturePassage?: string | null;
    sermonTitle?: string | null;
    status: string;
    member?: {
      id: string;
      firstName: string;
      lastName: string;
      memberNumber: string;
    } | null;
  }[];
}

interface MemberOption {
  id: string;
  firstName: string;
  lastName: string;
  memberNumber: string;
}

const INDIVIDUAL_ROLES = [
  'Prédicateur / Orateur principal',
  'Dirigeant(e) de Service & Modérateur',
  'Conducteur de Louange & Musiciens',
  'Lecteur de la Bible',
  'Intercession Pastorale',
  'Technicien Son & Projection',
  'Comité d\'Accueil & Protocole',
  'Moniteur École du Dimanche (EDD)',
  'Responsable Garderie Enfants',
  'Autre Officiant / Intervenant',
];

const CHOIR_OPTIONS = [
  'Chorale Shekinah',
  'Chorale des Dames (EBJP)',
  'Chorale d\'Hommes (EBJP)',
  'Chœur des Enfants',
  'Chorale des Jeunes (JEP)',
  'Groupe de Louange & Musiciens',
  'Chorale Invitée',
];

const EVENT_PRESETS = [
  {
    category: 'Culte Dominical',
    defaultTitle: "Culte d'Adoration Dominical",
    defaultStartTime: '08:00',
    defaultEndTime: '11:30',
    type: 'SUNDAY_MORNING',
    badgeColor: 'bg-blue-100 text-blue-900 border-blue-200',
    icon: Calendar,
    requiresAttendance: true,
  },
  {
    category: 'Fête de Moisson',
    defaultTitle: 'Grande Fête de Moisson & Actions de Grâce',
    defaultStartTime: '09:00',
    defaultEndTime: '14:00',
    type: 'SPECIAL',
    badgeColor: 'bg-amber-100 text-amber-950 border-amber-300',
    icon: Wheat,
    requiresAttendance: true,
  },
  {
    category: 'Réveil Spirituel',
    defaultTitle: 'Campagne de Réveil & Restauration Spirituelle',
    defaultStartTime: '18:00',
    defaultEndTime: '21:00',
    type: 'SPECIAL',
    badgeColor: 'bg-purple-100 text-purple-900 border-purple-300',
    icon: Flame,
    requiresAttendance: true,
  },
  {
    category: 'Retraite Spirituelle',
    defaultTitle: 'Retraite Spirituelle & Journée de Jeûne',
    defaultStartTime: '07:00',
    defaultEndTime: '15:00',
    type: 'FASTING_WEDNESDAY',
    badgeColor: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    icon: BookOpen,
    requiresAttendance: true,
  },
  {
    category: 'Cérémonie de Baptêmes',
    defaultTitle: "Cérémonie Solennelle de Baptêmes d'Eau",
    defaultStartTime: '08:00',
    defaultEndTime: '12:00',
    type: 'SPECIAL',
    badgeColor: 'bg-cyan-100 text-cyan-950 border-cyan-300',
    icon: Droplet,
    requiresAttendance: false,
  },
  {
    category: 'Concert & Louange',
    defaultTitle: "Grand Concert & Nuit d'Adoration",
    defaultStartTime: '17:00',
    defaultEndTime: '21:30',
    type: 'SPECIAL',
    badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    icon: Music,
    requiresAttendance: false,
  },
  {
    category: 'Mission Évangélisation',
    defaultTitle: "Grande Mission & Évangélisation de Plein Air",
    defaultStartTime: '16:00',
    defaultEndTime: '19:30',
    type: 'SPECIAL',
    badgeColor: 'bg-orange-100 text-orange-900 border-orange-300',
    icon: Sparkles,
    requiresAttendance: false,
  },
  {
    category: 'Célébration de Mariage',
    defaultTitle: 'Bénédiction Nuptiale & Célébration de Mariage',
    defaultStartTime: '14:00',
    defaultEndTime: '17:00',
    type: 'SPECIAL',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    icon: Heart,
    requiresAttendance: false,
  },
  {
    category: 'Programme de Ministère',
    defaultTitle: 'Programme Spécial de Ministère',
    defaultStartTime: '15:00',
    defaultEndTime: '18:00',
    type: 'SPECIAL',
    badgeColor: 'bg-slate-100 text-slate-800 border-slate-300',
    icon: Layers,
    requiresAttendance: true,
  },
];

export default function ServicePlanManager({
  services,
  members,
}: {
  services: ServiceItem[];
  members: MemberOption[];
}) {
  const router = useRouter();
  const [activeView, setActiveView] = useState<'cards' | 'calendar'>('cards');
  const [openServiceId, setOpenServiceId] = useState<string | null>(null);
  const [newServiceModal, setNewServiceModal] = useState(false);

  // Mode d'assignation unitaire : 'INDIVIDUAL' (membre individuel) ou 'GROUP' (chorale/groupe)
  const [assignmentType, setAssignmentType] = useState<'INDIVIDUAL' | 'GROUP'>('INDIVIDUAL');
  const [roleName, setRoleName] = useState('Prédicateur / Orateur principal');
  const [selectedChoir, setSelectedChoir] = useState('Chorale Shekinah');
  const [customChoirName, setCustomChoirName] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [memberSearch, setMemberSearch] = useState('');
  const [scripturePassage, setScripturePassage] = useState('');
  const [sermonTitle, setSermonTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  // Formulaire de création avancée d'office/événement
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [newTitle, setNewTitle] = useState("Culte d'Adoration Dominical");
  const [newCategory, setNewCategory] = useState('Culte Dominical');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newStartTime, setNewStartTime] = useState('08:00');
  const [newEndTime, setNewEndTime] = useState('11:30');
  const [newType, setNewType] = useState('SUNDAY_MORNING');
  const [newNotes, setNewNotes] = useState('');
  const [newRequiresAttendance, setNewRequiresAttendance] = useState(true);

  // Officiants et chorales multiples à la création
  const [initPreacherId, setInitPreacherId] = useState('');
  const [initPreacherSearch, setInitPreacherSearch] = useState('');
  const [initSermonTitle, setInitSermonTitle] = useState('');
  const [initScripturePassage, setInitScripturePassage] = useState('');
  const [initWorshipLeaderId, setInitWorshipLeaderId] = useState('');
  const [initWorshipLeaderSearch, setInitWorshipLeaderSearch] = useState('');
  const [selectedChoirs, setSelectedChoirs] = useState<string[]>([]);
  const [customChoirInput, setCustomChoirInput] = useState('');
  const [initMinistryOrganizer, setInitMinistryOrganizer] = useState('');

  // Filtrage intelligent des membres
  const filteredMembers = useMemo(() => {
    if (!memberSearch.trim()) return members.slice(0, 25);
    const q = memberSearch.toLowerCase();
    return members
      .filter(
        (m) =>
          m.firstName.toLowerCase().includes(q) ||
          m.lastName.toLowerCase().includes(q) ||
          m.memberNumber.toLowerCase().includes(q)
      )
      .slice(0, 30);
  }, [members, memberSearch]);

  const selectedMemberObj = useMemo(
    () => members.find((m) => m.id === selectedMemberId),
    [members, selectedMemberId]
  );

  const preacherMemberObj = useMemo(
    () => members.find((m) => m.id === initPreacherId),
    [members, initPreacherId]
  );

  const worshipLeaderMemberObj = useMemo(
    () => members.find((m) => m.id === initWorshipLeaderId),
    [members, initWorshipLeaderId]
  );

  const handleSelectPreset = (index: number) => {
    setSelectedPresetIndex(index);
    const p = EVENT_PRESETS[index];
    setNewCategory(p.category);
    setNewTitle(p.defaultTitle);
    setNewStartTime(p.defaultStartTime);
    setNewEndTime(p.defaultEndTime);
    setNewType(p.type);
    setNewRequiresAttendance(p.requiresAttendance);
  };

  const handleToggleChoirSelection = (choir: string) => {
    setSelectedChoirs((prev) =>
      prev.includes(choir) ? prev.filter((c) => c !== choir) : [...prev, choir]
    );
  };

  const handleAddCustomChoir = () => {
    if (customChoirInput.trim() && !selectedChoirs.includes(customChoirInput.trim())) {
      setSelectedChoirs((prev) => [...prev, customChoirInput.trim()]);
      setCustomChoirInput('');
    }
  };

  const handleAddPlan = async (e: React.FormEvent, serviceId: string) => {
    e.preventDefault();

    const finalRoleName =
      assignmentType === 'INDIVIDUAL'
        ? roleName
        : customChoirName.trim() || selectedChoir;

    if (assignmentType === 'INDIVIDUAL' && !selectedMemberId) {
      alert('Veuillez sélectionner le fidèle / officiant assigné à ce rôle.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/planning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId,
          roleName: finalRoleName,
          memberId: selectedMemberId || null,
          scripturePassage: scripturePassage || null,
          sermonTitle: sermonTitle || null,
          notes: notes || null,
        }),
      });

      if (res.ok) {
        setOpenServiceId(null);
        setSelectedMemberId('');
        setMemberSearch('');
        setScripturePassage('');
        setSermonTitle('');
        setNotes('');
        setCustomChoirName('');
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || 'Erreur lors de l\'enregistrement.');
      }
    } catch (e) {
      console.error(e);
      alert('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          category: newCategory,
          date: newDate,
          startTime: newStartTime,
          endTime: newEndTime,
          type: newType,
          notes: newNotes,
          requiresAttendance: newRequiresAttendance,
          preacherMemberId: initPreacherId || undefined,
          sermonTitle: initSermonTitle || undefined,
          scripturePassage: initScripturePassage || undefined,
          worshipLeaderMemberId: initWorshipLeaderId || undefined,
          choirRoles: selectedChoirs.length > 0 ? selectedChoirs : undefined,
          ministryOrganizer: initMinistryOrganizer || undefined,
        }),
      });

      if (res.ok) {
        setNewServiceModal(false);
        setInitPreacherId('');
        setInitPreacherSearch('');
        setInitSermonTitle('');
        setInitScripturePassage('');
        setInitWorshipLeaderId('');
        setInitWorshipLeaderSearch('');
        setSelectedChoirs([]);
        setCustomChoirInput('');
        setInitMinistryOrganizer('');
        setNewNotes('');
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || 'Erreur lors de la création.');
      }
    } catch (e) {
      console.error(e);
      alert('Erreur réseau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Barre d'outils supérieure */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveView('cards')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeView === 'cards'
                ? 'bg-church-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Vue Services & Rôles ({services.length})
          </button>
          <button
            onClick={() => setActiveView('calendar')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeView === 'calendar'
                ? 'bg-church-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Calendrier Annuel Partagé</span>
          </button>
        </div>

        <button
          onClick={() => setNewServiceModal(true)}
          className="flex items-center justify-center space-x-2 bg-gradient-to-r from-church-900 to-church-800 hover:from-church-800 hover:to-church-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 text-gold-400" />
          <span>+ Planifier un Nouveau Service / Événement</span>
        </button>
      </div>

      {/* Vue 1 : Grille des Services & Assignations */}
      {activeView === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden"
            >
              <div>
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 mb-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-church-700 bg-church-50 px-2.5 py-0.5 rounded-full border border-church-200">
                      Office de l&apos;Église
                    </span>
                    <h3 className="font-extrabold text-base text-slate-900 mt-1">
                      {service.title}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatDateFrench(service.date)}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {service.startTime} - {service.endTime}
                      </span>
                    </p>
                  </div>
                  {service.requiresAttendance === false ? (
                    <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200 shrink-0">
                      Sans pointage
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                      Pointage requis
                    </span>
                  )}
                </div>

                {service.notes && (
                  <p className="text-xs text-slate-600 bg-amber-50/60 p-2.5 rounded-xl border border-amber-200/60 mb-3 italic">
                    {service.notes}
                  </p>
                )}

                {/* Liste des intervenants et chorales assignés */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 block">
                    Intervenants & Chorales assignés ({service.plans.length}) :
                  </span>
                  {service.plans.length === 0 ? (
                    <p className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded-2xl">
                      Aucun intervenant désigné pour cet office.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {service.plans.map((p) => {
                        const isPreacher =
                          p.roleName.toLowerCase().includes('prédicateur') ||
                          p.roleName.toLowerCase().includes('orateur');
                        const isChoir =
                          p.roleName.toLowerCase().includes('choral') ||
                          p.roleName.toLowerCase().includes('chœur') ||
                          p.roleName.toLowerCase().includes('louange');

                        return (
                          <div
                            key={p.id}
                            className={`p-3 rounded-2xl border flex items-start justify-between text-xs ${
                              isPreacher
                                ? 'bg-amber-50/70 border-amber-300/80'
                                : isChoir
                                ? 'bg-purple-50/60 border-purple-200'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div>
                              <div className="flex items-center space-x-1.5 font-bold text-slate-900">
                                {isChoir ? (
                                  <Music className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                                ) : (
                                  <User className="w-3.5 h-3.5 text-church-700 shrink-0" />
                                )}
                                <span>
                                  {p.member
                                    ? `${p.member.firstName} ${p.member.lastName}`
                                    : isChoir
                                    ? 'Prestation Chorale / Groupe'
                                    : 'Intervenant désigné'}
                                </span>
                                {p.member?.memberNumber && (
                                  <span className="text-[10px] text-slate-400 font-mono">
                                    ({p.member.memberNumber})
                                  </span>
                                )}
                              </div>
                              <span
                                className={`inline-block mt-1 font-semibold px-2 py-0.5 rounded text-[10px] ${
                                  isChoir
                                    ? 'bg-purple-100 text-purple-900'
                                    : 'bg-church-100 text-church-900'
                                }`}
                              >
                                {p.roleName}
                              </span>
                              {p.sermonTitle && (
                                <p className="text-slate-700 mt-1 italic font-serif">
                                  Thème : « {p.sermonTitle} » {p.scripturePassage ? `(${p.scripturePassage})` : ''}
                                </p>
                              )}
                              {p.notes && <p className="text-[10px] text-slate-500 mt-0.5">{p.notes}</p>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Formulaire d'assignation intelligent */}
              <div className="pt-3 border-t border-slate-100 mt-3">
                {openServiceId === service.id ? (
                  <form
                    onSubmit={(e) => handleAddPlan(e, service.id)}
                    className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                      <span className="font-bold text-xs text-slate-800">
                        Assigner un Rôle ou une Chorale
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenServiceId(null);
                          setSelectedMemberId('');
                          setMemberSearch('');
                        }}
                        className="text-slate-400 hover:text-slate-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Type d'assignation : Rôle individuel vs Chorale/Groupe */}
                    <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setAssignmentType('INDIVIDUAL')}
                        className={`flex-1 py-1 text-center rounded-lg text-xs font-bold transition-all ${
                          assignmentType === 'INDIVIDUAL'
                            ? 'bg-church-900 text-white shadow-sm'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Officiant Individuel
                      </button>
                      <button
                        type="button"
                        onClick={() => setAssignmentType('GROUP')}
                        className={`flex-1 py-1 text-center rounded-lg text-xs font-bold transition-all ${
                          assignmentType === 'GROUP'
                            ? 'bg-church-900 text-white shadow-sm'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Groupe / Chorale
                      </button>
                    </div>

                    {assignmentType === 'INDIVIDUAL' ? (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Rôle de service *
                          </label>
                          <select
                            value={roleName}
                            onChange={(e) => setRoleName(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
                          >
                            {INDIVIDUAL_ROLES.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Recherche intelligente de fidèle avec filtre textuel */}
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Fidèle / Intervenant *
                          </label>
                          {selectedMemberObj ? (
                            <div className="flex items-center justify-between p-2 bg-white border border-church-300 rounded-xl">
                              <div className="flex items-center space-x-2 truncate">
                                <User className="w-3.5 h-3.5 text-church-800 shrink-0" />
                                <span className="font-bold text-xs text-slate-900 truncate">
                                  {selectedMemberObj.firstName} {selectedMemberObj.lastName}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  ({selectedMemberObj.memberNumber})
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelectedMemberId('')}
                                className="text-xs text-rose-600 hover:underline font-bold shrink-0 ml-2"
                              >
                                Changer
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-1.5">
                              <div className="relative">
                                <input
                                  type="text"
                                  value={memberSearch}
                                  onChange={(e) => setMemberSearch(e.target.value)}
                                  placeholder="Rechercher par nom, prénom ou matricule..."
                                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-church-600"
                                />
                                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
                              </div>
                              <div className="max-h-36 overflow-y-auto bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs shadow-inner">
                                {filteredMembers.map((m) => (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => setSelectedMemberId(m.id)}
                                    className="w-full text-left px-3 py-1.5 hover:bg-church-50 flex items-center justify-between"
                                  >
                                    <span className="font-semibold text-slate-800">
                                      {m.lastName} {m.firstName}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono">
                                      {m.memberNumber}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {roleName.toLowerCase().includes('prédicateur') && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                Passage Biblique
                              </label>
                              <input
                                type="text"
                                placeholder="ex: Jean 3:16"
                                value={scripturePassage}
                                onChange={(e) => setScripturePassage(e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                Titre de la prédication
                              </label>
                              <input
                                type="text"
                                placeholder="ex: La Grâce Rédemptrice"
                                value={sermonTitle}
                                onChange={(e) => setSermonTitle(e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Mode Groupe / Chorale */
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Sélectionner la Chorale ou Groupe *
                          </label>
                          <select
                            value={selectedChoir}
                            onChange={(e) => setSelectedChoir(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
                          >
                            {CHOIR_OPTIONS.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>

                        {selectedChoir === 'Chorale Invitée' && (
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              Nom de la chorale / groupe invité *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="ex: Chorale Étoile de Bethléem"
                              value={customChoirName}
                              onChange={(e) => setCustomChoirName(e.target.value)}
                              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
                            />
                          </div>
                        )}

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Responsable / Maestro (Optionnel)
                          </label>
                          <select
                            value={selectedMemberId}
                            onChange={(e) => setSelectedMemberId(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
                          >
                            <option value="">— Aucun ou désigner plus tard —</option>
                            {members.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.lastName} {m.firstName} ({m.memberNumber})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => setOpenServiceId(null)}
                        className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-xl"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-1.5 bg-church-900 text-white rounded-xl text-xs font-bold hover:bg-church-800 disabled:opacity-50"
                      >
                        {loading ? 'Enregistrement...' : 'Confirmer'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => setOpenServiceId(service.id)}
                    className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-2xl text-xs flex items-center justify-center space-x-1.5 transition-colors border border-slate-200"
                  >
                    <Plus className="w-3.5 h-3.5 text-church-800" />
                    <span>+ Assigner un rôle ou une chorale pour ce culte</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Vue 2 : Calendrier Partagé */}
      {activeView === 'calendar' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Vue Chronologique des Cultes & Événements
              </h3>
              <p className="text-xs text-slate-500">
                Liste temporelle des prochains rassemblements de l&apos;Église
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {services.map((s) => (
              <div
                key={s.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors rounded-xl px-2"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-church-50 border border-church-200 text-church-900 flex flex-col items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{s.title}</h4>
                    <p className="text-xs text-slate-500">
                      {formatDateFrench(s.date)} • {s.startTime} - {s.endTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                    {s.plans.length} intervenant(s) / groupe(s)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal de planification d'événement complet */}
      {newServiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-lg text-slate-900">
                  Planifier un Service ou Grand Événement Ecclésial
                </h3>
                <p className="text-xs text-slate-500">
                  Calendrier annuel partagé : Pasteur, Secrétariat & Logistique
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewServiceModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateService} className="space-y-4 text-xs">
              {/* Presets */}
              <div>
                <label className="font-bold text-slate-700 block mb-2">
                  1. Modèle d&apos;Événement Prédéfini
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {EVENT_PRESETS.map((p, idx) => {
                    const isSelected = selectedPresetIndex === idx;
                    const Icon = p.icon;
                    return (
                      <button
                        key={p.category}
                        type="button"
                        onClick={() => handleSelectPreset(idx)}
                        className={`p-2.5 rounded-xl border text-left flex items-center space-x-2 transition-all ${
                          isSelected
                            ? 'bg-church-900 text-white border-church-900 shadow-sm'
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="font-semibold text-xs truncate">{p.category}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Titre & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">
                    Titre de l&apos;Événement / Service *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* Heures & Organisateur */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Heure de début</label>
                  <input
                    type="text"
                    value={newStartTime}
                    onChange={(e) => setNewStartTime(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Heure de clôture</label>
                  <input
                    type="text"
                    value={newEndTime}
                    onChange={(e) => setNewEndTime(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Ministère Organisateur
                  </label>
                  <input
                    type="text"
                    value={initMinistryOrganizer}
                    onChange={(e) => setInitMinistryOrganizer(e.target.value)}
                    placeholder="ex: Dames, Jeunesse, Louange..."
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* Option Pointage Obligatoire */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={newRequiresAttendance}
                    onChange={(e) => setNewRequiresAttendance(e.target.checked)}
                    className="w-4 h-4 rounded text-church-800 focus:ring-church-600"
                  />
                  <div>
                    <span className="font-bold text-slate-800 block">
                      Pointage nominatif des présences obligatoire pour cet événement
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Coché pour les cultes dominicaux et retraites spirituelles. Décoché pour les concerts, mariages et fêtes spéciales.
                    </span>
                  </div>
                </label>
              </div>

              {/* Officiants & Chorales multiples */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <span className="font-bold text-slate-800 text-xs block border-b border-slate-200 pb-1.5">
                  2. Officiants & Chorales d&apos;Adoration (Optionnel dès la création)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">
                      Prédicateur / Orateur principal
                    </label>
                    <select
                      value={initPreacherId}
                      onChange={(e) => setInitPreacherId(e.target.value)}
                      className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="">— À désigner plus tard —</option>
                      {members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.lastName} {m.firstName} ({m.memberNumber})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">
                      Dirigeant(e) / Modérateur
                    </label>
                    <select
                      value={initWorshipLeaderId}
                      onChange={(e) => setInitWorshipLeaderId(e.target.value)}
                      className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="">— À désigner plus tard —</option>
                      {members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.lastName} {m.firstName} ({m.memberNumber})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Sélection multiple de chorales (dynamique pour concerts, cultes spéciaux) */}
                <div>
                  <label className="font-semibold text-slate-600 block mb-1.5">
                    Chorales & Groupes participants (Sélectionnez une ou plusieurs)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {CHOIR_OPTIONS.map((c) => {
                      const isChecked = selectedChoirs.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => handleToggleChoirSelection(c)}
                          className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all ${
                            isChecked
                              ? 'bg-purple-100 text-purple-950 border-purple-400 font-bold'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {isChecked ? (
                            <CheckSquare className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                          ) : (
                            <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                          <span className="truncate">{c}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Ajout d'une chorale invitée personnalisée */}
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="text"
                      placeholder="Autre chorale ou groupe invité (ex: Chorale Béthanie)..."
                      value={customChoirInput}
                      onChange={(e) => setCustomChoirInput(e.target.value)}
                      className="flex-1 border border-slate-300 rounded-xl px-3 py-1.5 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomChoir}
                      className="px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs"
                    >
                      + Ajouter
                    </button>
                  </div>
                </div>
              </div>

              {/* Consignes & Besoins Logistiques */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  3. Consignes & Besoins Logistiques (Matériel, Sonorisation, Protocole)
                </label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="ex: Prévoir 4 micros HF, arrangement estrades, communion / sainte cène, protocole d'accueil..."
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNewServiceModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-church-900 text-white font-bold px-5 py-2.5 rounded-xl shadow-md hover:bg-church-800 disabled:opacity-50"
                >
                  {loading ? 'Planification en cours...' : 'Inscrire au Grand Calendrier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
