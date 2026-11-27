'use client';

import React from 'react';
import { Printer, ArrowLeft, Shield, Church } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { formatDateFrench } from '@/lib/member-utils';

interface PrintableCertificateProps {
  certificateNumber: string;
  request: {
    id: string;
    type: string;
    reason?: string | null;
    customCategory?: string | null;
    createdAt: Date | string;
  };
  member: {
    id: string;
    firstName: string;
    lastName: string;
    maidenName?: string | null;
    memberNumber: string;
    birthDate: Date | string;
    gender: string;
    nationalId?: string | null;
    baptismDate?: Date | string | null;
    churchRole?: string | null;
    neighborhood?: string | null;
  };
}

export default function PrintableCertificate({
  certificateNumber,
  request,
  member,
}: PrintableCertificateProps) {
  const router = useRouter();

  const handlePrint = () => {
    window.print();
  };

  const getTitle = () => {
    switch (request.type) {
      case 'BAPTISM':
        return 'CERTIFICAT OFFICIEL DE BAPTÊME';
      case 'MEMBERSHIP':
        return "ATTESTATION D'APPARTENANCE ET DE COMMUNION";
      case 'RECOMMENDATION':
        return 'LETTRE DE RECOMMANDATION PASTORALE';
      default:
        return request.customCategory?.toUpperCase() || 'ATTESTATION OFFICIELLE';
    }
  };

  const todayStr = formatDateFrench(new Date());

  return (
    <div className="space-y-6">
      {/* Barre d'action non imprimée */}
      <div className="print:hidden flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm max-w-4xl mx-auto">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          <span>Retour aux demandes</span>
        </button>

        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-5 py-2.5 bg-church-800 hover:bg-church-900 text-white font-bold text-xs rounded-xl shadow-md transition-all"
        >
          <Printer className="w-4 h-4" />
          <span>Imprimer le certificat (A4)</span>
        </button>
      </div>

      {/* DOCUMENT OFFICIEL FORMAT A4 */}
      <div className="bg-white max-w-4xl mx-auto p-12 sm:p-16 rounded-3xl border-2 border-slate-200 print:border-none print:shadow-none shadow-xl print:p-8 space-y-10 text-slate-900 font-serif relative overflow-hidden">
        {/* Filigrane en arrière plan */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
          <Church className="w-[500px] h-[500px]" />
        </div>

        {/* 1. EN-TÊTE OFFICIELLE DE L'ÉGLISE */}
        <div className="text-center border-b-2 border-slate-900 pb-6 space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black tracking-wider uppercase text-slate-900 font-sans">
            ÉGLISE BAPTISE JÉRUSALEM DE PIGNON
          </h1>
          <p className="text-xs uppercase tracking-widest text-slate-600 font-sans font-bold">
            Pignon, Département du Nord, République d&apos;Haïti
          </p>
          <p className="text-[11px] text-slate-500 font-sans">
            Affiliée à la Convention Baptiste d&apos;Haïti (CBH) • Tél : +509 3700-0000 • Email : contact@ebjpignon.org
          </p>
        </div>

        {/* 2. NUMÉRO DE REGISTRE & DATE */}
        <div className="flex items-center justify-between font-sans text-xs border-b border-slate-200 pb-3">
          <div>
            <span className="font-bold text-slate-500">N° REGISTRE OFFICIEL : </span>
            <span className="font-mono font-bold text-slate-900 text-sm">{certificateNumber}</span>
          </div>
          <div>
            <span className="font-bold text-slate-500">DÉLIVRÉ À PIGNON LE : </span>
            <span className="font-bold text-slate-900">{todayStr}</span>
          </div>
        </div>

        {/* 3. TITRE DU DOCUMENT */}
        <div className="text-center py-4">
          <h2 className="text-xl sm:text-2xl font-black tracking-wide uppercase underline decoration-2 underline-offset-8">
            {getTitle()}
          </h2>
        </div>

        {/* 4. CORPS DU CERTIFICAT */}
        <div className="text-sm sm:text-base leading-relaxed space-y-5 text-justify">
          <p>
            Nous, soussignés, <strong>Emmanuel Jean-Baptiste</strong>, Pasteur Titulaire, et le Conseil Administratif de
            l&apos;<strong>Église Baptiste Jérusalem de Pignon</strong>, certifions et attestons par la présente que :
          </p>

          <div className="bg-slate-50/80 p-6 rounded-2xl border border-slate-200 font-sans space-y-2 my-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-500">Nom & Prénom : </span>
                <span className="font-bold text-slate-900 text-sm">
                  {member.firstName} {member.lastName}
                  {member.maidenName ? ` (née ${member.maidenName})` : ''}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Matricule Ecclésial Officiel : </span>
                <span className="font-mono font-bold text-slate-900">{member.memberNumber}</span>
              </div>
              <div>
                <span className="text-slate-500">Date de naissance : </span>
                <span className="font-bold text-slate-900">{formatDateFrench(member.birthDate)}</span>
              </div>
              <div>
                <span className="text-slate-500">Identification Nationale (CIN/NIF) : </span>
                <span className="font-mono font-bold text-slate-900">{member.nationalId || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-500">Secteur / Quartier : </span>
                <span className="font-bold text-slate-900">{member.neighborhood || 'Pignon'}</span>
              </div>
              <div>
                <span className="text-slate-500">Fonction / Rôle : </span>
                <span className="font-bold text-slate-900">{member.churchRole || 'Membre actif'}</span>
              </div>
            </div>
          </div>

          {request.type === 'BAPTISM' ? (
            <p>
              A été baptisé(e) par immersion d&apos;eau selon l&apos;ordonnance de notre Seigneur Jésus-Christ,
              en confession publique de sa foi en Dieu le Père, le Fils et le Saint-Esprit, le{' '}
              <strong>{member.baptismDate ? formatDateFrench(member.baptismDate) : 'date officielle'}</strong>, et demeure
              en pleine communion fraternelle avec notre assemblée.
            </p>
          ) : (
            <p>
              Est membre actif et en pleine communion fraternelle au sein de notre assemblée locale.
              La présente attestation est délivrée à l&apos;intéressé(e) sur sa demande, pour servir et valoir
              ce que de droit auprès de toute autorité ecclésiastique, civile ou consulaire compétente.
            </p>
          )}

          {request.reason && (
            <p className="text-xs text-slate-500 italic">
              Mention de délivrance : « {request.reason} »
            </p>
          )}
        </div>

        {/* 5. SIGNATURES & SCEAU */}
        <div className="pt-16 grid grid-cols-2 gap-8 text-center font-sans">
          <div className="space-y-16">
            <div>
              <p className="font-bold text-xs uppercase tracking-wider text-slate-700">Pour le Secrétariat Général</p>
              <p className="text-[11px] text-slate-500">Guirlene Pierre-Louis, Secrétaire</p>
            </div>
            <div className="border-t border-slate-400 w-48 mx-auto pt-1 text-[11px] text-slate-400 italic">
              Signature & Paraphe
            </div>
          </div>

          <div className="space-y-16">
            <div>
              <p className="font-bold text-xs uppercase tracking-wider text-slate-700">Le Pasteur Titulaire</p>
              <p className="text-[11px] text-slate-500">Pasteur Emmanuel Jean-Baptiste</p>
            </div>
            <div className="border-t border-slate-400 w-48 mx-auto pt-1 text-[11px] text-slate-400 italic">
              Signature & Sceau Officiel
            </div>
          </div>
        </div>

        {/* Sceau visuel */}
        <div className="pt-10 text-center font-sans text-[10px] text-slate-400 border-t border-slate-100">
          Ce certificat porte le sceau authentique de l&apos;Église Baptiste Jérusalem de Pignon. Toute altération le rend nul et sans effet.
        </div>
      </div>
    </div>
  );
}
