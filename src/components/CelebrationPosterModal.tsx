'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Download, X, Sparkles, MessageCircle } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';

interface CelebrationPosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberName: string;
  anniversaryType: string;
  years?: number;
  phone?: string | null;
}

export default function CelebrationPosterModal({
  isOpen,
  onClose,
  memberName,
  anniversaryType,
  years,
  phone,
}: CelebrationPosterModalProps) {
  const { language, t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const isCreole = language === 'ht';

  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dimensions : 1080 x 1080 (Format carré idéal pour WhatsApp, Facebook, Instagram)
    const W = 1080;
    const H = 1080;

    // 1. Dégradé de fond majestueux (Bleu Nuit / Église)
    const bgGradient = ctx.createLinearGradient(0, 0, W, H);
    bgGradient.addColorStop(0, '#0a192f');
    bgGradient.addColorStop(0.5, '#102a43');
    bgGradient.addColorStop(1, '#051124');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, W, H);

    // 2. Cadre or double
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 8;
    ctx.strokeRect(40, 40, W - 80, H - 80);

    ctx.strokeStyle = '#f3e5ab';
    ctx.lineWidth = 2;
    ctx.strokeRect(55, 55, W - 110, H - 110);

    // Coins décoratifs
    const drawCorner = (x: number, y: number, rotateAngle: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotateAngle);
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(40, 0);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 40);
      ctx.stroke();
      ctx.restore();
    };

    drawCorner(70, 70, 0);
    drawCorner(W - 70, 70, Math.PI / 2);
    drawCorner(W - 70, H - 70, Math.PI);
    drawCorner(70, H - 70, (3 * Math.PI) / 2);

    // 3. Éléments graphiques (Étoiles / Particules de fête dorées)
    ctx.fillStyle = '#fef08a';
    const stars = [
      [200, 180, 4], [880, 220, 5], [160, 850, 4], [900, 800, 5],
      [540, 160, 6], [320, 260, 3], [760, 280, 3], [240, 680, 3], [840, 640, 4]
    ];
    stars.forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. En-tête : Église Baptiste Jérusalem de Pignon
    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 26px "Segoe UI", Roboto, sans-serif';
    ctx.fillText('ÉGLISE BAPTISE JÉRUSALEM DE PIGNON', W / 2, 130);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'normal 18px "Segoe UI", Roboto, sans-serif';
    ctx.fillText('SIG-EBJP • PIGNON, HAÏTI', W / 2, 165);

    // Ligne de séparation dorée
    const lineGrad = ctx.createLinearGradient(300, 190, 780, 190);
    lineGrad.addColorStop(0, 'transparent');
    lineGrad.addColorStop(0.5, '#d4af37');
    lineGrad.addColorStop(1, 'transparent');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(300, 190);
    ctx.lineTo(780, 190);
    ctx.stroke();

    // 5. Grand Titre : Joyeux Anniversaire ! / Bòn Fèt !
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 36px "Segoe UI", Roboto, sans-serif';
    ctx.fillText(isCreole ? '— SELEBRASYON AK GRAS BONDYE —' : '— ACTION DE GRÂCES & CÉLÉBRATION —', W / 2, 290);

    const titleGrad = ctx.createLinearGradient(0, 340, 0, 420);
    titleGrad.addColorStop(0, '#fffbeb');
    titleGrad.addColorStop(1, '#fde68a');
    ctx.fillStyle = titleGrad;
    ctx.font = '900 84px "Segoe UI", Roboto, sans-serif';
    ctx.shadowColor = 'rgba(217, 119, 6, 0.6)';
    ctx.shadowBlur = 25;
    ctx.fillText(isCreole ? 'Bòn Fèt !' : 'Joyeux Anniversaire !', W / 2, 400);
    ctx.shadowBlur = 0; // reset shadow

    // 6. Cadre du nom du membre
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.roundRect(160, 480, W - 320, 150, 24);
    ctx.fill();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Nom du membre
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px "Segoe UI", Roboto, sans-serif';
    ctx.fillText(memberName, W / 2, 575);

    // 7. Message de bénédiction et vœux
    ctx.fillStyle = '#f8fafc';
    ctx.font = '300 24px "Segoe UI", Roboto, sans-serif';
    if (isCreole) {
      ctx.fillText('Kominote Legliz Batis Jerizalèm nan Piyon ap swete w', W / 2, 700);
      ctx.fillText('yon bèl jounen anba gras, pwoteksyon ak favè Granmèt la !', W / 2, 740);
    } else {
      ctx.fillText('Toute la communauté de l\'Église Baptiste Jérusalem de Pignon', W / 2, 700);
      ctx.fillText('vous souhaite une année bénie, comblée de Sa paix et de Sa faveur !', W / 2, 740);
    }

    // 8. Verset Biblique (Psaume 90:12)
    ctx.fillStyle = '#fef08a';
    ctx.font = 'italic 24px "Georgia", serif';
    const verseText = isCreole
      ? '« Moutre nou konte jou nou yo byen, pou nou ka vin gen bon konprann nan kè nou. »'
      : '« Enseigne-nous à bien compter nos jours, afin que nous appliquions notre cœur à la sagesse. »';
    ctx.fillText(verseText, W / 2, 850);

    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 20px "Segoe UI", Roboto, sans-serif';
    ctx.fillText('— Psaume 90:12 —', W / 2, 895);

    // 9. Pied de page
    ctx.fillStyle = '#64748b';
    ctx.font = '16px "Segoe UI", Roboto, sans-serif';
    ctx.fillText('Église Baptiste Jérusalem de Pignon • pasteur@ebjpignon.org', W / 2, 990);

    // Générer l'URL de téléchargement
    setDownloadUrl(canvas.toDataURL('image/png'));
  }, [isOpen, memberName, isCreole]);

  if (!isOpen) return null;

  const whatsappMessage = encodeURIComponent(
    isCreole
      ? `Tout kominote Legliz Batis Jerizalèm nan Piyon ap swete w yon trè bèl fèt ${memberName} anba favè Bondye ! (Sòm 90:12)`
      : `Toute la communauté de l'Église Baptiste Jérusalem de Pignon vous souhaite un très heureux anniversaire ${memberName} sous la grâce abondante du Seigneur ! (Psaume 90:12)`
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-slate-900 text-sm">
              Affiche de Célébration (1080×1080 HD)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Aperçu Canvas */}
        <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-900">
          <canvas
            ref={canvasRef}
            width={1080}
            height={1080}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Actions : Téléchargement PNG & Partage WhatsApp */}
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          {downloadUrl && (
            <a
              href={downloadUrl}
              download={`affiche-anniversaire-${memberName.toLowerCase().replace(/\s+/g, '-')}.png`}
              className="flex-1 py-2.5 px-4 bg-church-800 hover:bg-church-900 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>Télécharger l&apos;affiche (PNG)</span>
            </a>
          )}

          {phone && (
            <a
              href={`https://wa.me/${phone.replace(/[\s\-\+\(\)]/g, '')}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Envoyer vœux WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
