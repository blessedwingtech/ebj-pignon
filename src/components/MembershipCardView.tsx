'use client';

import React, { useRef, useState } from 'react';
import {
  Church,
  Printer,
  Download,
  ShieldCheck,
  Lock,
  Smartphone,
  CreditCard,
  Camera,
} from 'lucide-react';
import { formatDateFrench, getInitials } from '@/lib/member-utils';
import { compressImageFile } from '@/lib/image-utils';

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
  canDownload?: boolean;
  onPhotoUpdated?: (url: string) => void;
}

// Helpers Canvas pour un rendu PNG CR80 fidèle à la carte PVC
function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, r);
  ctx.clip();

  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawH = w / imgRatio;
    offsetY = y - (drawH - h) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

export default function MembershipCardView({
  member,
  qrCodeDataUrl,
  canDownload = false,
  onPhotoUpdated,
}: MembershipCardViewProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [currentPhoto, setCurrentPhoto] = useState<string | null>(member.photoUrl || null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('La photo source ne doit pas dépasser 10 Mo.');
      return;
    }

    setUploadingPhoto(true);
    try {
      const compressedDataUrl = await compressImageFile(file, {
        maxWidth: 480,
        maxHeight: 600,
        quality: 0.82,
      });

      const res = await fetch('/api/upload/photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dataUrl: compressedDataUrl,
          memberId: member.id,
          saveToProfile: true,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const finalUrl = json.url || compressedDataUrl;
        setCurrentPhoto(finalUrl);
        if (onPhotoUpdated) {
          onPhotoUpdated(finalUrl);
        }
      } else {
        setCurrentPhoto(compressedDataUrl);
      }
    } catch (err) {
      console.error('Erreur optimisation/envoi photo:', err);
      alert("Erreur lors du traitement de l'image.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDownloadImage = async () => {
    setDownloading(true);
    try {
      const isPortrait = orientation === 'portrait';
      // Dimensions exactes PVC CR80 (85.60mm x 53.98mm) à 300 DPI
      const W = isPortrait ? 638 : 1011;
      const H = isPortrait ? 1011 : 638;

      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Fond Bleu Nuit Institutionnel avec coins arrondis PVC (3.18mm ~ 38px)
      ctx.save();
      roundRectPath(ctx, 0, 0, W, H, 38);
      ctx.clip();

      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, '#071327');
      bgGrad.addColorStop(0.55, '#0c2142');
      bgGrad.addColorStop(1, '#061122');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Lueur dorée subtile
      const glow = ctx.createRadialGradient(W * 0.85, H * 0.15, 10, W * 0.85, H * 0.15, W * 0.55);
      glow.addColorStop(0, 'rgba(212, 175, 55, 0.12)');
      glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Bande supérieure dorée
      const goldBand = ctx.createLinearGradient(0, 0, W, 0);
      goldBand.addColorStop(0, '#b48a20');
      goldBand.addColorStop(0.5, '#facc15');
      goldBand.addColorStop(1, '#b48a20');
      ctx.fillStyle = goldBand;
      ctx.fillRect(0, 0, W, 10);

      // Chargement parallèle des images (Photo + QR)
      const [photoImg, qrImg] = await Promise.all([
        currentPhoto ? loadImage(currentPhoto) : Promise.resolve(null),
        loadImage(qrCodeDataUrl),
      ]);

      const fullName = `${member.firstName} ${member.lastName}`;
      const baptismStr = formatDateFrench(member.baptismDate);
      const neighborhoodStr = member.neighborhood || 'Pignon';
      const initials = getInitials(member.firstName, member.lastName);

      if (isPortrait) {
        // ==================== PORTRAIT CR80 (638 x 1011) ====================
        // En-tête
        ctx.textAlign = 'center';
        ctx.fillStyle = '#93c5fd';
        ctx.font = 'bold 14px "Segoe UI", sans-serif';
        ctx.fillText("RÉPUBLIQUE D'HAÏTI • CONVENTION BAPTISTE", W / 2, 58);

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 26px "Segoe UI", sans-serif';
        ctx.fillText('ÉGLISE BAPTISTE JÉRUSALEM', W / 2, 94);

        ctx.fillStyle = '#fcd34d';
        ctx.font = 'bold 15px "Segoe UI", sans-serif';
        ctx.fillText('PIGNON, HAÏTI • CARTE OFFICIELLE DE MEMBRE', W / 2, 122);

        // Séparateur
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(46, 146);
        ctx.lineTo(W - 46, 146);
        ctx.stroke();

        // Photo ou Initiales
        const photoW = 186;
        const photoH = 224;
        const photoX = (W - photoW) / 2;
        const photoY = 172;

        if (photoImg) {
          drawCoverImage(ctx, photoImg, photoX, photoY, photoW, photoH, 22);
        } else {
          const pGrad = ctx.createLinearGradient(photoX, photoY, photoX, photoY + photoH);
          pGrad.addColorStop(0, '#102a52');
          pGrad.addColorStop(1, '#08162d');
          ctx.fillStyle = pGrad;
          roundRectPath(ctx, photoX, photoY, photoW, photoH, 22);
          ctx.fill();

          ctx.fillStyle = '#fcd34d';
          ctx.font = '900 66px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(initials, W / 2, photoY + photoH / 2 + 16);

          ctx.fillStyle = '#94a3b8';
          ctx.font = 'bold 14px "Segoe UI", sans-serif';
          ctx.fillText('EBJP-ID', W / 2, photoY + photoH - 24);
        }

        ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
        ctx.lineWidth = 3;
        roundRectPath(ctx, photoX, photoY, photoW, photoH, 22);
        ctx.stroke();

        // Badge Statut
        const badgeW = 210;
        const badgeH = 30;
        const badgeX = (W - badgeW) / 2;
        const badgeY = photoY + photoH + 14;
        ctx.fillStyle = 'rgba(6, 78, 59, 0.9)';
        roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 15);
        ctx.fill();
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 13px "Segoe UI", sans-serif';
        ctx.fillText('MEMBRE ACTIF / MANB', W / 2, badgeY + 20);

        // Nom & Matricule
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 30px "Segoe UI", sans-serif';
        ctx.fillText(fullName, W / 2, 488);

        const matW = 240;
        const matH = 40;
        const matX = (W - matW) / 2;
        const matY = 506;
        ctx.fillStyle = 'rgba(15, 36, 70, 0.9)';
        roundRectPath(ctx, matX, matY, matW, matH, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 21px monospace';
        ctx.fillText(member.memberNumber, W / 2, matY + 27);

        // Cartouche infos (Baptême / Quartier)
        const infoX = 46;
        const infoY = 568;
        const infoW = W - 92;
        const infoH = 82;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        roundRectPath(ctx, infoX, infoY, infoW, infoH, 18);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 12px "Segoe UI", sans-serif';
        ctx.fillText('DATE DE BAPTÊME', infoX + infoW * 0.25, infoY + 28);
        ctx.fillText('QUARTIER / ZÒN', infoX + infoW * 0.75, infoY + 28);

        ctx.fillStyle = '#f1f5f9';
        ctx.font = 'bold 18px "Segoe UI", sans-serif';
        ctx.fillText(baptismStr, infoX + infoW * 0.25, infoY + 58);
        ctx.fillText(neighborhoodStr, infoX + infoW * 0.75, infoY + 58);

        // QR Code centré
        if (qrImg) {
          const qrSize = 180;
          const qrPad = 12;
          const qrX = (W - qrSize) / 2;
          const qrY = 678;

          ctx.fillStyle = '#ffffff';
          roundRectPath(ctx, qrX - qrPad, qrY - qrPad, qrSize + qrPad * 2, qrSize + qrPad * 2, 20);
          ctx.fill();
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

          ctx.fillStyle = '#fcd34d';
          ctx.font = 'bold 13px "Segoe UI", sans-serif';
          ctx.fillText('POINTAGE DIRECT', W / 2, qrY + qrSize + 34);
        }

        // Pied de carte
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(46, 934);
        ctx.lineTo(W - 46, 934);
        ctx.stroke();

        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'italic 14px Georgia, serif';
        ctx.fillText('« Se Bondye ki chanje sezon yo ak tan yo... » — Danyèl 2:21', W / 2, 962);

        ctx.fillStyle = '#d4af37';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('EBJP-SEC-VERIFIED • DIRECTION ECCLÉSIALE', W / 2, 986);
      } else {
        // ==================== PAYSAGE CR80 (1011 x 638) ====================
        // En-tête
        ctx.textAlign = 'left';
        ctx.fillStyle = '#93c5fd';
        ctx.font = 'bold 14px "Segoe UI", sans-serif';
        ctx.fillText("RÉPUBLIQUE D'HAÏTI • CONVENTION BAPTISTE D'HAÏTI", 48, 56);

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 28px "Segoe UI", sans-serif';
        ctx.fillText('ÉGLISE BAPTISTE JÉRUSALEM', 48, 92);

        ctx.fillStyle = '#fcd34d';
        ctx.font = 'bold 14px "Segoe UI", sans-serif';
        ctx.fillText('PIGNON, HAÏTI • CARTE OFFICIELLE DE MEMBRE', 48, 118);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#facc15';
        ctx.font = '900 14px "Segoe UI", sans-serif';
        ctx.fillText('★ OFFICIEL', W - 48, 76);

        // Séparateur
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(48, 142);
        ctx.lineTo(W - 48, 142);
        ctx.stroke();

        // Colonne gauche : Photo
        const photoX = 48;
        const photoY = 174;
        const photoW = 200;
        const photoH = 252;

        if (photoImg) {
          drawCoverImage(ctx, photoImg, photoX, photoY, photoW, photoH, 22);
        } else {
          const pGrad = ctx.createLinearGradient(photoX, photoY, photoX, photoY + photoH);
          pGrad.addColorStop(0, '#102a52');
          pGrad.addColorStop(1, '#08162d');
          ctx.fillStyle = pGrad;
          roundRectPath(ctx, photoX, photoY, photoW, photoH, 22);
          ctx.fill();

          ctx.fillStyle = '#fcd34d';
          ctx.font = '900 68px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(initials, photoX + photoW / 2, photoY + photoH / 2 + 16);

          ctx.fillStyle = '#94a3b8';
          ctx.font = 'bold 14px "Segoe UI", sans-serif';
          ctx.fillText('EBJP-ID', photoX + photoW / 2, photoY + photoH - 24);
        }

        ctx.strokeStyle = 'rgba(250, 204, 21, 0.8)';
        ctx.lineWidth = 3;
        roundRectPath(ctx, photoX, photoY, photoW, photoH, 22);
        ctx.stroke();

        // Badge Statut sous photo
        const badgeY = photoY + photoH + 14;
        ctx.fillStyle = 'rgba(6, 78, 59, 0.9)';
        roundRectPath(ctx, photoX, badgeY, photoW, 32, 16);
        ctx.fill();
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 13px "Segoe UI", sans-serif';
        ctx.fillText('MEMBRE ACTIF / MANB', photoX + photoW / 2, badgeY + 21);

        // Colonne centrale : Identité
        const infoX = 280;
        ctx.textAlign = 'left';

        ctx.fillStyle = '#93c5fd';
        ctx.font = 'bold 13px "Segoe UI", sans-serif';
        ctx.fillText('NOM & PRÉNOM / NON', infoX, 202);

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 30px "Segoe UI", sans-serif';
        ctx.fillText(fullName, infoX, 240);

        ctx.fillStyle = '#93c5fd';
        ctx.font = 'bold 13px "Segoe UI", sans-serif';
        ctx.fillText('MATRICULE UNIQUE / NIMEWO', infoX, 294);

        ctx.fillStyle = 'rgba(15, 36, 70, 0.9)';
        roundRectPath(ctx, infoX, 308, 250, 42, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 22px monospace';
        ctx.fillText(member.memberNumber, infoX + 16, 337);

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 12px "Segoe UI", sans-serif';
        ctx.fillText('BAPTÊME', infoX, 396);
        ctx.fillText('QUARTIER / ZÒN', infoX + 215, 396);

        ctx.fillStyle = '#f1f5f9';
        ctx.font = 'bold 19px "Segoe UI", sans-serif';
        ctx.fillText(baptismStr, infoX, 425);
        ctx.fillText(neighborhoodStr, infoX + 215, 425);

        // Colonne droite : QR Code
        if (qrImg) {
          const qrSize = 186;
          const qrPad = 12;
          const qrX = W - qrSize - 60;
          const qrY = 194;

          ctx.fillStyle = '#ffffff';
          roundRectPath(ctx, qrX - qrPad, qrY - qrPad, qrSize + qrPad * 2, qrSize + qrPad * 2, 20);
          ctx.fill();
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

          ctx.textAlign = 'center';
          ctx.fillStyle = '#fcd34d';
          ctx.font = 'bold 13px "Segoe UI", sans-serif';
          ctx.fillText('POINTAGE DIRECT', qrX + qrSize / 2, qrY + qrSize + 34);
        }

        // Pied de carte
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(48, 558);
        ctx.lineTo(W - 48, 558);
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'italic 15px Georgia, serif';
        ctx.fillText('« Se Bondye ki chanje sezon yo ak tan yo... » — Danyèl 2:21', 48, 594);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#d4af37';
        ctx.font = 'bold 13px monospace';
        ctx.fillText('EBJP-SEC-VERIFIED', W - 48, 594);
      }

      // Bordure externe fine or
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.6)';
      ctx.lineWidth = 4;
      roundRectPath(ctx, 2, 2, W - 4, H - 4, 36);
      ctx.stroke();
      ctx.restore();

      const imgUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `Carte_PVC_CR80_${member.memberNumber}_${orientation}.png`;
      link.href = imgUrl;
      link.click();
    } catch (e) {
      console.error(e);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Contrôles de vue : Toggle Portrait / Paysage & Upload photo */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm no-print max-w-xl mx-auto">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setOrientation('landscape')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                orientation === 'landscape'
                  ? 'bg-church-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Paysage</span>
            </button>
            <button
              type="button"
              onClick={() => setOrientation('portrait')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                orientation === 'portrait'
                  ? 'bg-church-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Portrait</span>
            </button>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg">
            PVC CR80 • {orientation === 'landscape' ? '85.6 × 54 mm' : '54 × 85.6 mm'}
          </span>
        </div>

        {/* Bouton pour ajouter / modifier la photo */}
        <div>
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingPhoto}
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 px-3 py-1.5 rounded-xl transition-colors disabled:opacity-50"
          >
            <Camera className="w-3.5 h-3.5 text-amber-700" />
            <span>{currentPhoto ? 'Changer la Photo' : "+ Photo d'identité"}</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          1. CARTE EN MODE PAYSAGE — RATIO EXACT PVC CR80 (85.6 x 53.98 mm)
      ========================================================================= */}
      {orientation === 'landscape' && (
        <div className="flex justify-center">
          <div
            ref={cardRef}
            id="printable-membership-card"
            data-orientation="landscape"
            className="w-full max-w-[540px] aspect-[85.6/53.98] bg-gradient-to-br from-[#071327] via-[#0c2142] to-[#061122] text-white rounded-2xl p-5 shadow-2xl border border-gold-400/60 relative overflow-hidden select-none flex flex-col justify-between"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-600 via-gold-400 to-amber-600" />
            <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-gold-500/10 blur-2xl pointer-events-none" />

            {/* En-tête */}
            <div className="flex items-center justify-between border-b border-white/15 pb-2.5 relative z-10">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-gold-500 to-amber-300 text-church-950 flex items-center justify-center shadow shrink-0">
                  <Church className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[8px] sm:text-[9px] tracking-wider uppercase text-blue-200 font-bold block leading-tight">
                    RÉPUBLIQUE D&apos;HAÏTI • CONVENTION BAPTISTE
                  </span>
                  <h3 className="font-black text-xs sm:text-sm tracking-tight text-white leading-tight">
                    ÉGLISE BAPTISTE JÉRUSALEM
                  </h3>
                  <p className="text-[9px] font-semibold text-gold-300 tracking-wider leading-tight">
                    PIGNON, HAÏTI • CARTE OFFICIELLE DE MEMBRE
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end shrink-0">
                <ShieldCheck className="w-5 h-5 text-gold-400" />
                <span className="text-[8px] font-black uppercase text-gold-400 tracking-wider">
                  OFFICIEL
                </span>
              </div>
            </div>

            {/* Corps Paysage */}
            <div className="grid grid-cols-12 gap-3.5 items-center relative z-10 my-auto py-1">
              {/* Photo */}
              <div className="col-span-3 flex flex-col items-center">
                <div className="w-full aspect-[4/5] rounded-xl shadow-inner flex flex-col items-center justify-center border-2 border-gold-400/80 overflow-hidden bg-church-900">
                  {currentPhoto ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={currentPhoto}
                      alt={`${member.firstName} ${member.lastName}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-b from-[#102a52] to-[#08162d] text-white flex flex-col items-center justify-center">
                      <span className="text-2xl sm:text-3xl font-black text-gold-300 tracking-tighter">
                        {getInitials(member.firstName, member.lastName)}
                      </span>
                      <span className="text-[8px] uppercase tracking-wider text-slate-400 mt-0.5">
                        EBJP-ID
                      </span>
                    </div>
                  )}
                </div>
                <span className="mt-1.5 text-[8px] font-black uppercase tracking-wider text-emerald-300 bg-emerald-950/90 px-2 py-0.5 rounded-full border border-emerald-500/40 whitespace-nowrap">
                  Membre Actif
                </span>
              </div>

              {/* Détails */}
              <div className="col-span-6 space-y-1.5 min-w-0">
                <div>
                  <span className="text-[8px] uppercase font-bold text-blue-200/80 tracking-wider block">
                    Nom &amp; Prénom / Non
                  </span>
                  <h4 className="text-sm sm:text-base font-black text-white leading-tight truncate">
                    {member.firstName} {member.lastName}
                  </h4>
                </div>

                <div>
                  <span className="text-[8px] uppercase font-bold text-blue-200/80 tracking-wider block">
                    Matricule / Nimewo
                  </span>
                  <p className="font-mono text-xs font-black text-gold-400 tracking-wider bg-[#0f2446] px-2.5 py-0.5 rounded-lg border border-gold-400/30 w-fit mt-0.5">
                    {member.memberNumber}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-white/10 text-[10px]">
                  <div>
                    <span className="text-[8px] uppercase font-semibold text-slate-400 block">
                      Baptême
                    </span>
                    <span className="font-bold text-slate-100 truncate block">
                      {formatDateFrench(member.baptismDate)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[8px] uppercase font-semibold text-slate-400 block">
                      Quartier
                    </span>
                    <span className="font-bold text-slate-100 truncate block">
                      {member.neighborhood || 'Pignon'}
                    </span>
                  </div>
                </div>
              </div>

              {/* QR Code */}
              <div className="col-span-3 flex flex-col items-center justify-center">
                <div className="bg-white p-1.5 rounded-xl shadow-lg border-2 border-gold-400/80">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrCodeDataUrl}
                    alt={`QR Code ${member.memberNumber}`}
                    className="w-20 h-20 object-contain"
                  />
                </div>
                <span className="mt-1 text-[8px] font-bold text-gold-300 tracking-wider uppercase text-center whitespace-nowrap">
                  Pointage Direct
                </span>
              </div>
            </div>

            {/* Pied */}
            <div className="pt-2 border-t border-white/15 flex items-center justify-between text-[9px] text-slate-300 relative z-10">
              <span className="italic font-serif truncate pr-2">
                « Se Bondye ki chanje sezon yo ak tan yo... » — Danyèl 2:21
              </span>
              <span className="font-mono text-[8px] text-gold-400 font-bold whitespace-nowrap">
                EBJP-SEC-VERIFIED
              </span>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          2. CARTE EN MODE PORTRAIT — RATIO EXACT PVC CR80 (53.98 x 85.6 mm)
      ========================================================================= */}
      {orientation === 'portrait' && (
        <div className="flex justify-center">
          <div
            ref={cardRef}
            id="printable-membership-card"
            data-orientation="portrait"
            className="w-full max-w-[340px] aspect-[53.98/85.6] bg-gradient-to-b from-[#071327] via-[#0c2142] to-[#061122] text-white rounded-2xl p-4 sm:p-5 shadow-2xl border border-gold-400/60 relative overflow-hidden select-none flex flex-col justify-between"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-600 via-gold-400 to-amber-600" />
            <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-gold-500/10 blur-2xl pointer-events-none" />

            {/* En-tête Portrait */}
            <div className="text-center border-b border-white/15 pb-2.5 pt-1 relative z-10">
              <span className="text-[8px] tracking-wider uppercase text-blue-200 font-bold block">
                RÉPUBLIQUE D&apos;HAÏTI • CONVENTION BAPTISTE
              </span>
              <h3 className="font-black text-sm text-white leading-tight mt-0.5">
                ÉGLISE BAPTISTE JÉRUSALEM
              </h3>
              <p className="text-[9px] font-semibold text-gold-300 tracking-wider mt-0.5">
                PIGNON, HAÏTI • CARTE OFFICIELLE
              </p>
            </div>

            {/* Photo & Statut */}
            <div className="flex flex-col items-center justify-center relative z-10">
              <div className="w-[100px] h-[120px] rounded-xl shadow-inner flex flex-col items-center justify-center border-2 border-gold-400/80 overflow-hidden bg-church-900">
                {currentPhoto ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={currentPhoto}
                    alt={`${member.firstName} ${member.lastName}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-b from-[#102a52] to-[#08162d] text-white flex flex-col items-center justify-center">
                    <span className="text-3xl font-black text-gold-300 tracking-tighter">
                      {getInitials(member.firstName, member.lastName)}
                    </span>
                    <span className="text-[8px] uppercase tracking-wider text-slate-400 mt-0.5">
                      EBJP-ID
                    </span>
                  </div>
                )}
              </div>
              <span className="mt-1.5 text-[8px] font-black uppercase tracking-wider text-emerald-300 bg-emerald-950/90 px-2.5 py-0.5 rounded-full border border-emerald-500/40">
                Membre Actif / Manb
              </span>
            </div>

            {/* Nom & Matricule */}
            <div className="text-center space-y-1 relative z-10">
              <h4 className="text-base font-black text-white leading-tight truncate">
                {member.firstName} {member.lastName}
              </h4>
              <p className="font-mono text-[11px] font-black text-gold-400 tracking-wider bg-[#0f2446] px-3 py-0.5 rounded-lg border border-gold-400/30 inline-block">
                {member.memberNumber}
              </p>
            </div>

            {/* Détails 2 colonnes */}
            <div className="grid grid-cols-2 gap-2 bg-white/[0.06] px-2.5 py-2 rounded-xl border border-white/10 text-center relative z-10">
              <div>
                <span className="text-[7.5px] uppercase font-semibold text-slate-400 block">
                  Date Baptême
                </span>
                <span className="font-bold text-slate-100 text-[10px] truncate block">
                  {formatDateFrench(member.baptismDate)}
                </span>
              </div>
              <div>
                <span className="text-[7.5px] uppercase font-semibold text-slate-400 block">
                  Quartier
                </span>
                <span className="font-bold text-slate-100 text-[10px] truncate block">
                  {member.neighborhood || 'Pignon'}
                </span>
              </div>
            </div>

            {/* QR Code centré */}
            <div className="flex flex-col items-center justify-center relative z-10">
              <div className="bg-white p-1.5 rounded-xl shadow-lg border-2 border-gold-400/80">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrCodeDataUrl}
                  alt={`QR Code ${member.memberNumber}`}
                  className="w-[84px] h-[84px] object-contain"
                />
              </div>
              <span className="mt-1 text-[8px] font-bold text-gold-300 tracking-wider uppercase">
                Pointage Direct
              </span>
            </div>

            {/* Pied Portrait */}
            <div className="pt-2 border-t border-white/15 text-center space-y-0.5 text-[8px] text-slate-300 relative z-10">
              <p className="italic font-serif truncate">
                « Se Bondye ki chanje sezon yo ak tan yo... » — Danyèl 2:21
              </p>
              <p className="font-mono text-[7.5px] text-gold-400 font-bold">
                EBJP-SEC-VERIFIED • DIRECTION ECCLÉSIALE
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          3. BOUTONS D'ACTION (IMPRIMER & TÉLÉCHARGER) RÉSERVÉS PASTEUR / ADMIN
      ========================================================================= */}
      {canDownload ? (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 no-print max-w-xl mx-auto">
          <button
            onClick={handlePrint}
            className="w-full sm:w-1/2 flex items-center justify-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-5 rounded-2xl shadow-md transition-all text-xs"
          >
            <Printer className="w-4 h-4 text-gold-400" />
            <span>Imprimer PVC ({orientation === 'portrait' ? '54 × 85.6 mm' : '85.6 × 54 mm'})</span>
          </button>

          <button
            onClick={handleDownloadImage}
            disabled={downloading}
            className="w-full sm:w-1/2 flex items-center justify-center space-x-2 bg-church-800 hover:bg-church-900 text-white font-bold py-3 px-5 rounded-2xl shadow-md transition-all text-xs disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-gold-400" />
            <span>{downloading ? 'Génération PNG 300 DPI...' : `Télécharger PNG 300 DPI (${orientation === 'portrait' ? 'Portrait' : 'Paysage'})`}</span>
          </button>
        </div>
      ) : (
        <div className="bg-slate-100 border border-slate-200 text-slate-600 text-xs px-4 py-3 rounded-2xl flex items-center justify-center gap-2 max-w-xl mx-auto text-center">
          <Lock className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            Affichage officiel pour consultation. Seuls le <strong>Pasteur</strong> et l&apos;<strong>Administrateur</strong> sont habilités à imprimer ou télécharger la carte officielle certifiée.
          </span>
        </div>
      )}
    </div>
  );
}
