'use client';

import React, { useState } from 'react';
import {
  Baby,
  Heart,
  FileText,
  Plus,
  Search,
  Calendar,
  User,
  Shield,
  Printer,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Phone,
} from 'lucide-react';

interface PresentationItem {
  id: string;
  childFirstName: string;
  childLastName: string;
  gender: string;
  birthDate: string;
  birthPlace: string | null;
  fatherName: string | null;
  motherName: string | null;
  presentationDate: string;
  officiatingPastor: string;
  certificateNumber: string | null;
  notes: string | null;
}

interface MarriageItem {
  id: string;
  marriageDate: string;
  groomName: string;
  brideName: string;
  officiatingPastor: string;
  witnesses: string | null;
  certificateNumber: string | null;
  notes: string | null;
}

interface FuneralItem {
  id: string;
  deceasedName: string;
  dateOfDeath: string;
  dateOfFuneral: string | null;
  burialPlace: string | null;
  officiatingPastor: string | null;
  familyContactName: string | null;
  familyContactPhone: string | null;
  condolenceNotes: string | null;
  member?: {
    id: string;
    memberNumber: string;
    firstName: string;
    lastName: string;
  } | null;
}

interface MemberOption {
  id: string;
  memberNumber: string;
  firstName: string;
  lastName: string;
}

export default function ParishRegistriesManager({
  initialPresentations,
  initialMarriages,
  initialFunerals,
  members,
  currentUserRole,
}: {
  initialPresentations: PresentationItem[];
  initialMarriages: MarriageItem[];
  initialFunerals: FuneralItem[];
  members: MemberOption[];
  currentUserRole?: string;
}) {
  const isChildrenSecretary = currentUserRole === 'CHILDREN_SECRETARY';
  const [activeTab, setActiveTab] = useState<'presentations' | 'marriages' | 'funerals'>('presentations');
  const [presentations, setPresentations] = useState<PresentationItem[]>(initialPresentations);
  const [marriages, setMarriages] = useState<MarriageItem[]>(initialMarriages);
  const [funerals, setFunerals] = useState<FuneralItem[]>(initialFunerals);

  const [modalType, setModalType] = useState<'presentation' | 'marriage' | 'funeral' | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; isError: boolean } | null>(null);

  // Formulaires
  const [presForm, setPresForm] = useState({
    childFirstName: '',
    childLastName: '',
    gender: 'MALE',
    birthDate: '',
    birthPlace: 'Pignon, Haïti',
    fatherName: '',
    motherName: '',
    presentationDate: new Date().toISOString().split('T')[0],
    officiatingPastor: '',
    notes: '',
  });

  const [marrForm, setMarrForm] = useState({
    marriageDate: new Date().toISOString().split('T')[0],
    groomName: '',
    groomMemberId: '',
    brideName: '',
    brideMemberId: '',
    officiatingPastor: '',
    witnesses: '',
    notes: '',
  });

  const [funForm, setFunForm] = useState({
    memberId: '',
    deceasedName: '',
    dateOfDeath: new Date().toISOString().split('T')[0],
    dateOfFuneral: '',
    burialPlace: 'Cimetière Municipal de Pignon',
    officiatingPastor: '',
    familyContactName: '',
    familyContactPhone: '',
    condolenceNotes: '',
  });

  const handleCreatePresentation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/registries/presentations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(presForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setPresentations([data.presentation, ...presentations]);
      setModalType(null);
      setMsg({ text: 'Présentation d’enfant enregistrée avec succès !', isError: false });
      setTimeout(() => setMsg(null), 4000);
    } catch (err: any) {
      setMsg({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMarriage = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/registries/marriages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(marrForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMarriages([data.marriage, ...marriages]);
      setModalType(null);
      setMsg({ text: 'Acte de mariage enregistré avec succès !', isError: false });
      setTimeout(() => setMsg(null), 4000);
    } catch (err: any) {
      setMsg({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFuneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/registries/funerals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(funForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setFunerals([data.funeral, ...funerals]);
      setModalType(null);
      setMsg({ text: 'Acte de décès / funérailles consigné dans le registre !', isError: false });
      setTimeout(() => setMsg(null), 4000);
    } catch (err: any) {
      setMsg({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-church-100 text-church-900 border border-church-300 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center">
              {isChildrenSecretary ? (
                <>
                  <Baby className="w-3.5 h-3.5 mr-1 text-church-800" />
                  Département des Enfants (EDD)
                </>
              ) : (
                <>
                  <FileText className="w-3.5 h-3.5 mr-1 text-church-800" />
                  Secrétariat Ecclésial
                </>
              )}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            {isChildrenSecretary
              ? "Registre des Présentations d'Enfants"
              : 'Registres Ecclésiaux Officiels'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {isChildrenSecretary
              ? "Consignation officielle et archivage ecclésial des présentations d'enfants au temple"
              : "Présentations d'enfants au temple, célébrations de mariages et registres de funérailles & décès"}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {(!isChildrenSecretary ? activeTab === 'presentations' : true) && (
            <button
              onClick={() => setModalType('presentation')}
              className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Enregistrer une Présentation</span>
            </button>
          )}
          {!isChildrenSecretary && activeTab === 'marriages' && (
            <button
              onClick={() => setModalType('marriage')}
              className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Enregistrer un Mariage</span>
            </button>
          )}
          {!isChildrenSecretary && activeTab === 'funerals' && (
            <button
              onClick={() => setModalType('funeral')}
              className="bg-rose-900 hover:bg-rose-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-md transition-all flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Consigner un Décès</span>
            </button>
          )}
        </div>
      </div>

      {msg && (
        <div
          className={`p-4 rounded-2xl flex items-center space-x-3 text-xs font-semibold shadow-sm ${
            msg.isError
              ? 'bg-rose-50 border border-rose-300 text-rose-900'
              : 'bg-emerald-50 border border-emerald-300 text-emerald-900'
          }`}
        >
          {msg.isError ? <AlertCircle className="w-5 h-5 text-rose-600" /> : <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Onglets des 3 registres (ou vue unique pour Secrétariat Enfants) */}
      {!isChildrenSecretary ? (
        <div className="flex border-b border-slate-200 gap-4 text-xs font-bold">
          <button
            onClick={() => setActiveTab('presentations')}
            className={`pb-3 border-b-2 flex items-center space-x-2 transition-all ${
              activeTab === 'presentations'
                ? 'border-church-900 text-church-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Baby className="w-4 h-4" />
            <span>Présentations au Temple ({presentations.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('marriages')}
            className={`pb-3 border-b-2 flex items-center space-x-2 transition-all ${
              activeTab === 'marriages'
                ? 'border-church-900 text-church-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Mariages Célébrés ({marriages.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('funerals')}
            className={`pb-3 border-b-2 flex items-center space-x-2 transition-all ${
              activeTab === 'funerals'
                ? 'border-rose-800 text-rose-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Funérailles & Décès ({funerals.length})</span>
          </button>
        </div>
      ) : (
        <div className="flex border-b border-slate-200 gap-4 text-xs font-bold">
          <div className="pb-3 border-b-2 border-church-900 text-church-900 flex items-center space-x-2">
            <Baby className="w-4 h-4" />
            <span>Présentations au Temple consignées ({presentations.length})</span>
          </div>
        </div>
      )}

      {/* 1. ONGLET PRÉSENTATIONS D'ENFANTS */}
      {activeTab === 'presentations' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[10px]">
              <tr>
                <th className="py-3 px-4">N° Certificat</th>
                <th className="py-3 px-4">Enfant & Sexe</th>
                <th className="py-3 px-4">Parents</th>
                <th className="py-3 px-4">Date Présentation</th>
                <th className="py-3 px-4">Officiant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {presentations.length > 0 ? (
                presentations.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-church-900">{p.certificateNumber || '-'}</td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-900 block">{p.childFirstName} {p.childLastName}</span>
                      <span className="text-[10px] text-slate-500">{p.gender === 'MALE' ? 'Garçon' : 'Fille'}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <div>Père : {p.fatherName || '-'}</div>
                      <div>Mère : {p.motherName || '-'}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">
                      {new Date(p.presentationDate).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-slate-800 font-semibold">{p.officiatingPastor}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">Aucune présentation enregistrée dans le registre.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 2. ONGLET MARIAGES */}
      {activeTab === 'marriages' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[10px]">
              <tr>
                <th className="py-3 px-4">N° Registre</th>
                <th className="py-3 px-4">Époux</th>
                <th className="py-3 px-4">Épouse</th>
                <th className="py-3 px-4">Date Célébration</th>
                <th className="py-3 px-4">Pasteur Officiant</th>
                <th className="py-3 px-4">Témoins</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {marriages.length > 0 ? (
                marriages.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-church-900">{m.certificateNumber || '-'}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{m.groomName}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{m.brideName}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{new Date(m.marriageDate).toLocaleDateString('fr-FR')}</td>
                    <td className="py-3 px-4 text-slate-800 font-semibold">{m.officiatingPastor}</td>
                    <td className="py-3 px-4 text-slate-600">{m.witnesses || '-'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">Aucun mariage consigné dans ce registre.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 3. ONGLET FUNÉRAILLES & DÉCÈS */}
      {activeTab === 'funerals' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-rose-50/60 border-b border-rose-100 text-rose-900 uppercase font-bold text-[10px]">
              <tr>
                <th className="py-3 px-4">Nom du Défunt</th>
                <th className="py-3 px-4">Date de Décès</th>
                <th className="py-3 px-4">Funérailles & Officiant</th>
                <th className="py-3 px-4">Lieu d&apos;Inhumation</th>
                <th className="py-3 px-4">Contact Famille</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {funerals.length > 0 ? (
                funerals.map((f) => (
                  <tr key={f.id} className="hover:bg-rose-50/30">
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-900 block">{f.deceasedName}</span>
                      {f.member && <span className="text-[10px] text-slate-500 font-mono">Membre : {f.member.memberNumber}</span>}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">
                      {new Date(f.dateOfDeath).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      <div>{f.dateOfFuneral ? new Date(f.dateOfFuneral).toLocaleDateString('fr-FR') : 'Non planifié'}</div>
                      <div className="text-[11px] text-slate-500">{f.officiatingPastor || 'Pasteur non assigné'}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{f.burialPlace || '-'}</td>
                    <td className="py-3 px-4 text-slate-700">
                      <div>{f.familyContactName || '-'}</div>
                      {f.familyContactPhone && <div className="text-[11px] text-slate-500">{f.familyContactPhone}</div>}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">Aucun enregistrement funéraire.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL PRÉSENTATION ENFANT */}
      {modalType === 'presentation' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 flex items-center">
                <Baby className="w-4 h-4 mr-2 text-church-800" />
                Acte de Présentation d&apos;Enfant au Temple
              </h3>
              <button onClick={() => setModalType(null)} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleCreatePresentation} className="space-y-3 mt-4 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Prénom de l&apos;enfant *</label>
                  <input
                    type="text"
                    required
                    value={presForm.childFirstName}
                    onChange={(e) => setPresForm({ ...presForm, childFirstName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nom de famille *</label>
                  <input
                    type="text"
                    required
                    value={presForm.childLastName}
                    onChange={(e) => setPresForm({ ...presForm, childLastName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Sexe *</label>
                  <select
                    value={presForm.gender}
                    onChange={(e) => setPresForm({ ...presForm, gender: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  >
                    <option value="MALE">Garçon</option>
                    <option value="FEMALE">Fille</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date de présentation *</label>
                  <input
                    type="date"
                    required
                    value={presForm.presentationDate}
                    onChange={(e) => setPresForm({ ...presForm, presentationDate: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nom du père</label>
                  <input
                    type="text"
                    value={presForm.fatherName}
                    onChange={(e) => setPresForm({ ...presForm, fatherName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nom de la mère</label>
                  <input
                    type="text"
                    value={presForm.motherName}
                    onChange={(e) => setPresForm({ ...presForm, motherName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Pasteur Officiant *</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Pasteur Principal"
                  value={presForm.officiatingPastor}
                  onChange={(e) => setPresForm({ ...presForm, officiatingPastor: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100">Annuler</button>
                <button type="submit" disabled={loading} className="bg-church-900 text-white font-bold px-4 py-2 rounded-xl">
                  {loading ? 'Enregistrement...' : 'Enregistrer dans le Registre'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL MARIAGE */}
      {modalType === 'marriage' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 flex items-center">
                <Heart className="w-4 h-4 mr-2 text-church-800" />
                Enregistrer un Acte de Mariage
              </h3>
              <button onClick={() => setModalType(null)} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleCreateMarriage} className="space-y-3 mt-4 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nom de l&apos;Époux *</label>
                  <input
                    type="text"
                    required
                    value={marrForm.groomName}
                    onChange={(e) => setMarrForm({ ...marrForm, groomName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nom de l&apos;Épouse *</label>
                  <input
                    type="text"
                    required
                    value={marrForm.brideName}
                    onChange={(e) => setMarrForm({ ...marrForm, brideName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date du Mariage *</label>
                  <input
                    type="date"
                    required
                    value={marrForm.marriageDate}
                    onChange={(e) => setMarrForm({ ...marrForm, marriageDate: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pasteur Célébrant *</label>
                  <input
                    type="text"
                    required
                    value={marrForm.officiatingPastor}
                    onChange={(e) => setMarrForm({ ...marrForm, officiatingPastor: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Témoins officiels</label>
                <input
                  type="text"
                  placeholder="ex: Témoin époux, Témoin épouse"
                  value={marrForm.witnesses}
                  onChange={(e) => setMarrForm({ ...marrForm, witnesses: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100">Annuler</button>
                <button type="submit" disabled={loading} className="bg-church-900 text-white font-bold px-4 py-2 rounded-xl">
                  {loading ? 'Enregistrement...' : 'Consigner le Mariage'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL FUNÉRAILLES */}
      {modalType === 'funeral' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-rose-200">
            <div className="flex items-center justify-between border-b border-rose-100 pb-3">
              <h3 className="font-bold text-rose-950 flex items-center">
                <FileText className="w-4 h-4 mr-2 text-rose-800" />
                Consigner un Décès au Registre Funéraire
              </h3>
              <button onClick={() => setModalType(null)} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleCreateFuneral} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Lier à un membre de l&apos;Église (optionnel)</label>
                <select
                  value={funForm.memberId}
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    const found = members.find((m) => m.id === selectedId);
                    setFunForm({
                      ...funForm,
                      memberId: selectedId,
                      deceasedName: found ? `${found.firstName} ${found.lastName}` : funForm.deceasedName,
                    });
                  }}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-slate-50"
                >
                  <option value="">— Non lié / Personne extérieure —</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.lastName} {m.firstName} ({m.memberNumber})
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-400 mt-0.5">Si lié, le statut du membre passera automatiquement à « Décédé ».</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nom du Défunt *</label>
                  <input
                    type="text"
                    required
                    value={funForm.deceasedName}
                    onChange={(e) => setFunForm({ ...funForm, deceasedName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date de Décès *</label>
                  <input
                    type="date"
                    required
                    value={funForm.dateOfDeath}
                    onChange={(e) => setFunForm({ ...funForm, dateOfDeath: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date des Funérailles</label>
                  <input
                    type="date"
                    value={funForm.dateOfFuneral}
                    onChange={(e) => setFunForm({ ...funForm, dateOfFuneral: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pasteur Officiant</label>
                  <input
                    type="text"
                    placeholder="ex: Pasteur Titulaire"
                    value={funForm.officiatingPastor}
                    onChange={(e) => setFunForm({ ...funForm, officiatingPastor: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Lieu d&apos;Inhumation</label>
                <input
                  type="text"
                  value={funForm.burialPlace}
                  onChange={(e) => setFunForm({ ...funForm, burialPlace: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Contact Famille</label>
                  <input
                    type="text"
                    placeholder="Nom du proche"
                    value={funForm.familyContactName}
                    onChange={(e) => setFunForm({ ...funForm, familyContactName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Téléphone Famille</label>
                  <input
                    type="text"
                    placeholder="+509 ..."
                    value={funForm.familyContactPhone}
                    onChange={(e) => setFunForm({ ...funForm, familyContactPhone: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100">Annuler</button>
                <button type="submit" disabled={loading} className="bg-rose-900 text-white font-bold px-4 py-2 rounded-xl">
                  {loading ? 'Enregistrement...' : 'Consigner le Décès'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
