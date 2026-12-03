'use client';

import React, { useState } from 'react';
import {
  UserPlus,
  Shield,
  KeyRound,
  CheckCircle,
  XCircle,
  Lock,
  Mail,
  Phone,
  Layers,
  Baby,
  Sparkles,
  Loader2,
  X,
  Search,
  MessageCircle,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';

interface UserItem {
  id: string;
  email: string | null;
  phone: string | null;
  role: string;
  isLogisticsManager: boolean;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  member: {
    id: string;
    memberNumber: string;
    firstName: string;
    lastName: string;
  } | null;
  managedMinistry: {
    id: string;
    name: string;
    code: string;
  } | null;
}

interface MinistryOption {
  id: string;
  name: string;
  code: string;
}

interface MemberOption {
  id: string;
  memberNumber: string;
  firstName: string;
  lastName: string;
}

interface UserManagerProps {
  initialUsers: UserItem[];
  ministries: MinistryOption[];
  members: MemberOption[];
}

export default function UserManager({ initialUsers, ministries, members }: UserManagerProps) {
  const { t, language } = useTranslation();
  const [users, setUsers] = useState<UserItem[]>(initialUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [resetModalUser, setResetModalUser] = useState<UserItem | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [createdCredentials, setCreatedCredentials] = useState<{
    identifier: string;
    password: string;
    roleLabel: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Formulaire d'ajout
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    password: '',
    role: 'PASTOR_COUNCIL',
    isLogisticsManager: false,
    managedMinistryId: '',
    memberId: '',
  });

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    try {
      const isLogisticsSelected = formData.role === 'LOGISTICS';
      const payload = {
        ...formData,
        role: isLogisticsSelected ? 'MINISTRY_LEADER' : formData.role,
        isLogisticsManager: isLogisticsSelected || formData.isLogisticsManager,
      };

      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur création compte');

      const roleDisplayNames: Record<string, string> = {
        PASTOR_COUNCIL: 'Pasteur / Comité de Direction',
        SECRETARY: 'Secrétariat Général',
        CHILDREN_SECRETARY: 'Responsable Département des Enfants',
        LOGISTICS: 'Responsable Logistique & Matériel',
        MINISTRY_LEADER: 'Responsable de Ministère',
        ADMIN: 'Administrateur Système',
        MEMBER: 'Membre',
      };

      setCreatedCredentials({
        identifier: formData.email || formData.phone,
        password: formData.password,
        roleLabel: roleDisplayNames[formData.role] || formData.role,
      });

      setMsg({ text: 'Compte créé avec succès ! Transmettez les identifiants au responsable ci-dessous.', isError: false });
      setModalOpen(false);
      setFormData({
        email: '',
        phone: '',
        password: '',
        role: 'PASTOR_COUNCIL',
        isLogisticsManager: false,
        managedMinistryId: '',
        memberId: '',
      });

      // Rafraîchir la liste
      const listRes = await fetch('/api/admin/users');
      if (listRes.ok) {
        const updatedList = await listRes.json();
        setUsers(updatedList);
      }
    } catch (err: any) {
      setMsg({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId: string) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, action: 'TOGGLE_STATUS' }),
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(users.map(u => u.id === userId ? { ...u, isActive: data.isActive } : u));
      }
    } catch {}
  };

  const handleChangeRole = async (userId: string, newRole: string) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, action: 'CHANGE_ROLE', newRole }),
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(users.map(u => u.id === userId ? { ...u, role: data.role, isLogisticsManager: data.isLogisticsManager } : u));
        setMsg({ text: 'Rôle modifié avec succès !', isError: false });
        setTimeout(() => setMsg(null), 3000);
      }
    } catch {
      setMsg({ text: 'Erreur lors du changement de rôle', isError: true });
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetModalUser || !newPassword) return;

    setLoading(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: resetModalUser.id,
          action: 'RESET_PASSWORD',
          newPassword,
        }),
      });
      if (res.ok) {
        setMsg({ text: 'Mot de passe réinitialisé avec succès !', isError: false });
        setResetModalUser(null);
        setNewPassword('');
      } else {
        const data = await res.json();
        setMsg({ text: data.error || 'Erreur réinitialisation', isError: true });
      }
    } catch (err: any) {
      setMsg({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      (u.email && u.email.toLowerCase().includes(term)) ||
      (u.phone && u.phone.includes(term)) ||
      (u.member && `${u.member.firstName} ${u.member.lastName} ${u.member.memberNumber}`.toLowerCase().includes(term)) ||
      (u.managedMinistry && u.managedMinistry.name.toLowerCase().includes(term));
    return matchesRole && matchesSearch;
  });

  const getRoleBadge = (role: string, isLogistics: boolean) => {
    if (isLogistics && role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
      return (
        <span className="bg-amber-100 text-amber-950 border border-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
          🚚 Responsable Logistique
        </span>
      );
    }
    switch (role) {
      case 'ADMIN':
        return <span className="bg-red-100 text-red-900 border border-red-300 text-[10px] font-bold px-2 py-0.5 rounded-full">Administrateur</span>;
      case 'PASTOR_COUNCIL':
        return <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full">Pasteur / Comité</span>;
      case 'SECRETARY':
        return <span className="bg-blue-100 text-blue-900 border border-blue-300 text-[10px] font-bold px-2 py-0.5 rounded-full">Secrétariat Général</span>;
      case 'CHILDREN_SECRETARY':
        return <span className="bg-purple-100 text-purple-900 border border-purple-300 text-[10px] font-bold px-2 py-0.5 rounded-full">Secrétariat Enfants (EDD)</span>;
      case 'MINISTRY_LEADER':
        return <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full">Responsable Ministère</span>;
      case 'MEMBER':
        return <span className="bg-slate-100 text-slate-800 border border-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full">Membre Simple</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Alerte message */}
      {msg && (
        <div className={`p-4 rounded-xl text-xs font-bold border ${msg.isError ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {msg.text}
        </div>
      )}

      {/* Identifiants créés prêts à être communiqués */}
      {createdCredentials && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-300 shadow-sm space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              <h3 className="font-black text-sm text-emerald-950">
                Coordonnées de Connexion à Transmettre
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {/* Bouton WhatsApp */}
              {(() => {
                const waMessage = encodeURIComponent(
                  `🏛️ *SIG-EBJP — Église Baptiste Jérusalem de Pignon*\n\nBonjou! Kont ou kreye nan sistèm jesyon legliz la.\n\n📋 *Vos identifiants de connexion :*\n👤 Rôle : ${createdCredentials.roleLabel}\n📧 Identifiant : ${createdCredentials.identifier}\n🔑 Mot de passe : ${createdCredentials.password}\n\n🔗 Lien de connexion :\nhttps://eglisebaptistejerusalem.org/connexion\n\n⚠️ Veuillez changer votre mot de passe après la première connexion.\nBondye beni w! 🙏`
                );
                // Utiliser le téléphone du membre lié ou ouvrir WhatsApp sans numéro
                const memberUser = users.find(u => 
                  (u.email === createdCredentials.identifier || u.phone === createdCredentials.identifier)
                );
                const phone = memberUser?.phone?.replace(/[\s\-\+\(\)]/g, '') || 
                              memberUser?.member ? '' : '';
                const waUrl = phone
                  ? `https://wa.me/${phone}?text=${waMessage}`
                  : `https://wa.me/?text=${waMessage}`;
                return (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center space-x-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Envoyer via WhatsApp</span>
                  </a>
                );
              })()}
              <button
                onClick={() => {
                  const text = `SIG-EBJP • Vos identifiants de connexion\nRôle : ${createdCredentials.roleLabel}\nIdentifiant : ${createdCredentials.identifier}\nMot de passe temporaire : ${createdCredentials.password}\nLien de connexion : https://eglisebaptistejerusalem.org/connexion`;
                  navigator.clipboard.writeText(text);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 3000);
                }}
                className="px-3.5 py-1.5 bg-church-900 hover:bg-church-800 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center space-x-1 cursor-pointer"
              >
                <span>{copied ? '✅ Copié !' : '📋 Copier'}</span>
              </button>
              <button
                onClick={() => setCreatedCredentials(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                title="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <p className="text-xs text-emerald-800">
            Communiquez ces identifiants au nouveau responsable. Il pourra modifier son mot de passe dès sa première connexion.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-xl border border-emerald-200 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] font-bold uppercase">Rôle assigné</span>
              <span className="font-bold text-slate-900">{createdCredentials.roleLabel}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] font-bold uppercase">Identifiant (Email / Tél)</span>
              <span className="font-mono font-bold text-church-900">{createdCredentials.identifier}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] font-bold uppercase">Mot de passe provisoire</span>
              <span className="font-mono font-bold text-emerald-700">{createdCredentials.password}</span>
            </div>
          </div>
        </div>
      )}

      {/* Barre d'action supérieure */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center">
            <Shield className="w-7 h-7 mr-2.5 text-church-900" />
            Gestion des Comptes & Personnel EBJP
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Création et supervision des comptes : Pasteurs, Secrétaires, Responsable Logistique, Enfants EDD, et Responsables de ministères.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center space-x-2 bg-gradient-to-r from-church-900 to-church-800 hover:from-church-800 hover:to-church-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-sm transition-all"
        >
          <UserPlus className="w-4 h-4 text-gold-400" />
          <span>Créer un Compte Staff</span>
        </button>
      </div>

      {/* Barre de filtres */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher par email, téléphone, nom ou ministère..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-church-500"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white"
        >
          <option value="ALL">Tous les rôles</option>
          <option value="ADMIN">Administrateur</option>
          <option value="PASTOR_COUNCIL">Pasteur / Comité</option>
          <option value="SECRETARY">Secrétariat & Logistique</option>
          <option value="CHILDREN_SECRETARY">Enfants (EDD)</option>
          <option value="MINISTRY_LEADER">Responsables Ministères</option>
          <option value="MEMBER">Membres Simples</option>
        </select>
      </div>

      {/* Tableau des comptes */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <span className="text-xs font-bold text-slate-700">
            Total : <strong className="text-church-900">{filteredUsers.length} comptes</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-4 py-3">Utilisateur / Fiche</th>
                <th className="px-4 py-3">Rôle Ecclésial</th>
                <th className="px-4 py-3">Ministère assigné</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-church-100 text-church-900 font-bold flex items-center justify-center shrink-0">
                        {u.member ? u.member.firstName.charAt(0) : (u.email ? u.email.charAt(0).toUpperCase() : 'U')}
                      </div>
                      <div>
                        {u.member ? (
                          <span className="font-bold text-slate-900 block">
                            {u.member.firstName} {u.member.lastName}
                            <span className="ml-1.5 font-mono text-[10px] text-slate-400 font-normal">
                              ({u.member.memberNumber})
                            </span>
                          </span>
                        ) : (
                          <span className="font-bold text-slate-800 block">Personnel sans fiche liée</span>
                        )}
                        <div className="flex items-center space-x-2 text-[11px] text-slate-400 mt-0.5">
                          {u.email && <span>{u.email}</span>}
                          {u.phone && <span>• {u.phone}</span>}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1.5">
                      <div>{getRoleBadge(u.role, u.isLogisticsManager)}</div>
                      <select
                        value={u.isLogisticsManager && u.role !== 'ADMIN' && u.role !== 'PASTOR_COUNCIL' ? 'LOGISTICS' : u.role}
                        onChange={(e) => handleChangeRole(u.id, e.target.value)}
                        className="text-[10px] font-bold border border-slate-200 rounded-lg px-1.5 py-0.5 bg-white hover:border-slate-400 focus:outline-none cursor-pointer text-slate-700 w-fit"
                        title="Changer le rôle de ce compte"
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="PASTOR_COUNCIL">PASTEUR</option>
                        <option value="SECRETARY">SECRÉTARIAT</option>
                        <option value="CHILDREN_SECRETARY">ENFANTS (EDD)</option>
                        <option value="LOGISTICS">LOGISTIQUE</option>
                        <option value="MINISTRY_LEADER">MINISTÈRE</option>
                        <option value="MEMBER">MEMBRE</option>
                      </select>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    {u.managedMinistry ? (
                      <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {u.managedMinistry.name}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">—</span>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <button
                      onClick={() => handleToggleStatus(u.id)}
                      className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                        u.isActive
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                      }`}
                    >
                      {u.isActive ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      <span>{u.isActive ? 'Actif' : 'Désactivé'}</span>
                    </button>
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => setResetModalUser(u)}
                      className="inline-flex items-center space-x-1 text-slate-600 hover:text-church-900 font-semibold px-2.5 py-1 rounded-lg hover:bg-slate-100 transition-colors"
                      title="Réinitialiser le mot de passe"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Mot de passe</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Création de Compte Staff */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-slate-900 text-base flex items-center">
                <UserPlus className="w-5 h-5 mr-2 text-church-900" />
                Créer un Compte Staff / Responsable
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Rôle du personnel *</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-church-500"
                >
                  <option value="PASTOR_COUNCIL">Pasteur / Comité de Direction</option>
                  <option value="SECRETARY">Secrétariat Général</option>
                  <option value="CHILDREN_SECRETARY">Responsable Département des Enfants</option>
                  <option value="LOGISTICS">Responsable Logistique & Matériel</option>
                  <option value="MINISTRY_LEADER">Responsable de Ministère (Jeunesse, Chorale...)</option>
                  <option value="ADMIN">Administrateur Système</option>
                </select>
              </div>

              {formData.role === 'MINISTRY_LEADER' && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Ministère ou Chorale assigné(e) *</label>
                  <select
                    value={formData.managedMinistryId}
                    onChange={(e) => setFormData({ ...formData, managedMinistryId: e.target.value })}
                    required
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 bg-emerald-50/50"
                  >
                    <option value="">— Sélectionner le groupe —</option>
                    {ministries.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Adresse Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="ex: prenom.nom@eglisebaptistejerusalem.org"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Téléphone (WhatsApp)</label>
                  <input
                    type="tel"
                    placeholder="ex: +509 3700-0000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mot de passe temporaire *</label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 caractères"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Lier à une fiche de membre existante (Optionnel)</label>
                <select
                  value={formData.memberId}
                  onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                >
                  <option value="">— Aucun membre lié —</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.firstName} {m.lastName} ({m.memberNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-church-900 hover:bg-church-800 text-white rounded-xl font-bold flex items-center space-x-1.5 disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Créer le compte</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Réinitialisation Mot de Passe */}
      {resetModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="font-black text-slate-900 text-sm flex items-center">
              <KeyRound className="w-4 h-4 mr-2 text-church-900" />
              Réinitialiser le mot de passe
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Pour : <strong>{resetModalUser.email || resetModalUser.phone}</strong>
            </p>

            <form onSubmit={handleResetPassword} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nouveau mot de passe</label>
                <input
                  type="password"
                  required
                  placeholder="Min 6 caractères"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetModalUser(null)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-1.5 bg-church-900 hover:bg-church-800 text-white rounded-xl font-bold flex items-center space-x-1 disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Enregistrer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
