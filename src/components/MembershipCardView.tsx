'use client';

import React, { useRef, useState } from 'react';
import { Church, Printer, Download, CheckCircle, ShieldCheck } from 'lucide-react';
import { formatDateFrench, getInitials } from '@/lib/member-utils';

interface MembershipCardViewProps {
  member: {
    id: string;
    memberNumber: string;
    firstName: string;
    lastName: string;
    gender: string;
    birthDate: string | Date;
    baptismDate?: string | Date | null;
    status: string;
    photoUrl?: string | null;
    neighborhood?: string | null;
  };
  qrCodeDataUrl: string;
}

export default function MembershipCardView({ member, qrCodeDataUrl }: MembershipCardViewProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadImage = async () => {
    // Rendu sur canvas pour téléchargement d'image haute fidélité
    setDownloading(true);
    try {
      // Création d'un canevas simple pour exporter une carte PNG nette
      const canvas = document.createElement('canvas');
      canvas.width = 1000;
      canvas.height = 630;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        // Fond dégradé
        const grad = ctx.createLinearGradient(0, 0, 1000, 630);
        grad.addColorStop(0, '#14234b');
        grad.addColorStop(1, '#1e3878');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1000, 630);

        // Bande dorée supérieure
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(0, 0, 1000, 20);

        // Bandeau titre
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px sans-serif';
        ctx.fillText('ÉGLISE BAPTISTE JÉRUSALEM DE PIGNON', 50, 75);

        ctx.fillStyle = '#fde68a';
        ctx.font = '22px sans-serif';
        ctx.fillText('CARTE OFFICIELLE DE MEMBRE • EBJP - HAÏTI', 50, 110);

        // Ligne de séparation
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(50, 130);
        ctx.lineTo(950, 130);
        ctx.stroke();

        // Cadre photo / Initiales
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(50, 160, 200, 240);
        ctx.fillStyle = '#14234b';
        ctx.font = 'bold 64px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(getInitials(member.firstName, member.lastName), 150, 300);
        ctx.textAlign = 'left';

        // Informations du membre
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 38px sans-serif';
        ctx.fillText(`${member.firstName} ${member.lastName}`, 280, 205);

        ctx.fillStyle = '#99c3f5';
        ctx.font = '24px sans-serif';
        ctx.fillText(`Matricule :`, 280, 260);
        ctx.fillStyle = '#fcd34d';
        ctx.font = 'bold 28px monospace';
        ctx.fillText(`${member.memberNumber}`, 420, 260);

        ctx.fillStyle = '#99c3f5';
        ctx.font = '24px sans-serif';
        ctx.fillText(`Statut :`, 280, 310);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(`MEMBRE ACTIF`, 420, 310);

        ctx.fillStyle = '#99c3f5';
        ctx.font = '24px sans-serif';
        ctx.fillText(`Baptême :`, 280, 360);
        ctx.fillStyle = '#ffffff';
        ctx.font = '24px sans-serif';
        ctx.fillText(`${formatDateFrench(member.baptismDate)}`, 420, 360);

        // Dessin du QR Code
        const qrImg = new Image();
        qrImg.src = qrCodeDataUrl;
        await new Promise((resolve) => {
          qrImg.onload = () => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(720, 160, 220, 220);
            ctx.drawImage(qrImg, 730, 170, 200, 200);
            resolve(null);
          };
        });

        // Pied de carte
        ctx.fillStyle = '#93c5fd';
        ctx.font = '18px sans-serif';
        ctx.fillText('« Une seule foi, un seul baptême, un seul Dieu et Père de tous » — Éphésiens 4:5-6', 50, 580);

        const imgUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `Carte_EBJP_${member.memberNumber}.png`;
        link.href = imgUrl;
        link.click();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Conteneur de la carte imprimable */}
      <div className="flex justify-center">
        <div
          ref={cardRef}
          id="printable-membership-card"
          className="w-full max-w-lg bg-gradient-to-br from-church-950 via-church-900 to-church-800 text-white rounded-3xl p-6 sm:p-7 shadow-2xl border-2 border-gold-400/40 relative overflow-hidden"
        >
          {/* Ruban or */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600" />
          
          {/* Header de la carte */}
          <div className="flex items-center justify-between border-b border-church-700/80 pb-4 mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-gold-500 to-amber-300 text-church-950 flex items-center justify-center font-bold shadow">
                <Church className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm sm:text-base tracking-tight text-white leading-tight">
                  ÉGLISE BAPTISTE JÉRUSALEM
                </h3>
                <p className="text-[11px] font-semibold text-gold-300 tracking-wider">
                  PIGNON, HAÏTI • CARTE OFFICIELLE DE MEMBRE
                </p>
              </div>
            </div>
            <ShieldCheck className="w-6 h-6 text-gold-400 shrink-0" />
          </div>

          {/* Corps de la carte : Photo + Infos + QR Code */}
          <div className="grid grid-cols-3 gap-4 items-center">
            {/* Colonne 1 : Photo ou Initiales */}
            <div className="col-span-1 flex flex-col items-center">
              <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-xl bg-white text-church-950 shadow-inner flex flex-col items-center justify-center border-2 border-gold-400/50 overflow-hidden relative">
                {member.photoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={member.photoUrl}
                    alt={`${member.firstName} ${member.lastName}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-black text-church-900">
                    {getInitials(member.firstName, member.lastName)}
                  </span>
                )}
              </div>
              <span className="mt-2 text-[10px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/40">
                Membre Actif
              </span>
            </div>

            {/* Colonne 2 : Détails */}
            <div className="col-span-2 space-y-1.5 pl-1">
              <div>
                <span className="text-[10px] uppercase font-bold text-church-300 tracking-wider">Nom & Prénom</span>
                <h4 className="text-base sm:text-lg font-extrabold text-white leading-tight">
                  {member.firstName} {member.lastName}
                </h4>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-church-300 tracking-wider">Matricule Officiel</span>
                <p className="font-mono text-xs sm:text-sm font-bold text-gold-400 tracking-wide">
                  {member.memberNumber}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <div>
                  <span className="text-[10px] uppercase font-bold text-church-300">Baptême</span>
                  <p className="text-xs font-semibold text-white">
                    {formatDateFrench(member.baptismDate)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-church-300">Quartier</span>
                  <p className="text-xs font-semibold text-white truncate">
                    {member.neighborhood || 'Pignon'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Pied avec QR Code et Devise */}
          <div className="mt-5 pt-3 border-t border-church-700/80 flex items-center justify-between">
            <div className="text-[10px] text-church-300 italic max-w-[240px] leading-tight">
              « Une seule foi, un seul baptême, un seul Dieu et Père de tous »
              <span className="block not-italic font-bold text-gold-400 mt-0.5">Éphésiens 4:5-6</span>
            </div>
            <div className="bg-white p-1 rounded-xl shadow-md border border-gold-400 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrCodeDataUrl}
                alt="QR Code de vérification du membre"
                className="w-16 h-16 sm:w-20 sm:h-20"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Boutons d'action (Imprimer / Télécharger) */}
      <div className="flex flex-wrap items-center justify-center gap-4 no-print">
        <button
          onClick={handlePrint}
          className="flex items-center space-x-2 bg-church-800 hover:bg-church-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-md transition-all text-sm"
        >
          <Printer className="w-4 h-4 text-gold-400" />
          <span>Imprimer la carte (PDF)</span>
        </button>

        <button
          onClick={handleDownloadImage}
          disabled={downloading}
          className="flex items-center space-x-2 bg-gold-500 hover:bg-gold-400 text-church-950 font-bold px-5 py-2.5 rounded-xl shadow-md transition-all text-sm disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? 'Génération...' : 'Télécharger l\'image (PNG)'}</span>
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 max-w-lg mx-auto no-print">
        <p className="font-semibold flex items-center">
          <CheckCircle className="w-4 h-4 mr-1.5 text-amber-700" />
          Usage de la carte numérique :
        </p>
        <p className="mt-1 text-amber-800">
          Cette carte certifie votre appartenance à l&apos;Église Baptiste Jérusalem de Pignon. Vous pouvez la conserver dans la galerie photo de votre téléphone, la présenter aux huissiers ou l&apos;imprimer pour l&apos;avoir dans votre portefeuille.
        </p>
      </div>
    </div>
  );
}
