'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Download, X, Sparkles, MessageCircle, ShieldAlert, Award } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';

interface CelebrationPosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberName: string;
  anniversaryType: string;
  years?: number;
  phone?: string | null;
  canDownload?: boolean;
}

export default function CelebrationPosterModal({
  isOpen,
  onClose,
  memberName,
  anniversaryType,
  years,
  phone,
  canDownload = true,
}: CelebrationPosterModalProps) {
  const { language } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSecureDownload = async () => {
    if (!downloadUrl) return;
    setDownloading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/posters/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberName, anniversaryType }),
      });
      const data = await res.json();
      if (!res.ok || !data.authorized) {
        setAuthError(data.error || 'Téléchargement refusé par le serveur.');
        return;
      }

      // Déclencher le téléchargement
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `affiche-anniversaire-${memberName.toLowerCase().replace(/\s+/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e: any) {
      setAuthError('Erreur de validation serveur.');
    } finally {
      setDownloading(false);
    }
  };

  const isCreole = language === 'ht';

  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dimensions : 1200 x 1200 Haute Définition Carrée
    const W = 1200;
    const H = 1200;

    // 1. Dégradé de fond majestueux Bleu Nuit Royal & Profond
    const bgGradient = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 850);
    bgGradient.addColorStop(0, '#102a45');
    bgGradient.addColorStop(0.5, '#07162c');
    bgGradient.addColorStop(1, '#030a14');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, W, H);

    // Halo d'or subtil au centre
    const glow = ctx.createRadialGradient(W / 2, 570, 20, W / 2, 570, 400);
    glow.addColorStop(0, 'rgba(212, 175, 55, 0.18)');
    glow.addColorStop(0.6, 'rgba(212, 175, 55, 0.05)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 2. Encadrement Baroque Or & Perles
    // Cadre extérieur
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 6;
    ctx.strokeRect(40, 40, W - 80, H - 80);

    // Cadre intérieur fin
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 52, W - 104, H - 104);

    // Cadre en retrait avec bordure dentelée dorée
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(70, 70, W - 140, H - 140);

    // Coins baroques ornementaux
    const drawOrnateCorner = (x: number, y: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(60, 0);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 60);
      ctx.stroke();

      // Spirale / volute
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(25, 25, 18, 0, Math.PI * 1.5);
      ctx.stroke();

      // Perle dorée
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(42, 42, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    drawOrnateCorner(80, 80, 0);
    drawOrnateCorner(W - 80, 80, Math.PI / 2);
    drawOrnateCorner(W - 80, H - 80, Math.PI);
    drawOrnateCorner(80, H - 80, (3 * Math.PI) / 2);

    // Particules de lumière céleste dorées
    const sparkles = [
      [220, 190, 4], [980, 210, 5], [160, 960, 4], [1020, 920, 5],
      [600, 160, 5], [300, 320, 3], [900, 340, 4], [250, 780, 3], [950, 750, 4],
      [140, 450, 3], [1060, 490, 3], [420, 180, 2], [780, 180, 2],
    ];
    ctx.fillStyle = '#fde047';
    sparkles.forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Sceau Officiel de l'Église (Haut Centre)
    ctx.save();
    ctx.translate(W / 2, 140);
    // Cercle extérieur sceau
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.stroke();
    // Étoile / Croix au centre
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 34px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✝', 0, -2);
    ctx.restore();

    // 4. En-tête Institutionnel
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 32px "Segoe UI", Roboto, sans-serif';
    ctx.fillText('ÉGLISE BAPTISTE JÉRUSALEM DE PIGNON', W / 2, 230);

    ctx.fillStyle = '#d4af37';
    ctx.font = '600 20px "Segoe UI", Roboto, sans-serif';
    ctx.fillText('SIG-EBJP • PIGNON, DÉPARTEMENT DU NORD, HAÏTI', W / 2, 265);

    // Double ligne dorée
    const lineGrad = ctx.createLinearGradient(350, 290, 850, 290);
    lineGrad.addColorStop(0, 'transparent');
    lineGrad.addColorStop(0.5, '#d4af37');
    lineGrad.addColorStop(1, 'transparent');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(350, 290);
    ctx.lineTo(850, 290);
    ctx.stroke();

    // 5. Ruban : Célébration & Action de Grâce
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 30px "Segoe UI", Roboto, sans-serif';
    ctx.fillText(
      isCreole ? '— SELEBRASYON AK AKSYON DE GRAS —' : '— ACTION DE GRÂCES & CÉLÉBRATION —',
      W / 2,
      355
    );

    // 6. Titre éclatant : Joyeux Anniversaire / Bòn Fèt
    const titleGrad = ctx.createLinearGradient(0, 400, 0, 500);
    titleGrad.addColorStop(0, '#ffffff');
    titleGrad.addColorStop(0.6, '#fef08a');
    titleGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = titleGrad;
    ctx.font = '900 96px "Segoe UI", Roboto, sans-serif';
    ctx.shadowColor = 'rgba(245, 158, 11, 0.7)';
    ctx.shadowBlur = 30;
    ctx.fillText(isCreole ? 'Bòn Fèt !' : 'Joyeux Anniversaire !', W / 2, 475);
    ctx.shadowBlur = 0; // reset shadow

    // 7. Cartouche Majestueux du Nom du Membre
    const cardY = 530;
    const cardH = 170;
    const cardW = 900;
    const cardX = (W - cardW) / 2;

    // Fond cartouche
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.roundRect(cardX, cardY, cardW, cardH, 24);
    ctx.fill();

    // Bordure cartouche dorée
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Décoration coins cartouche
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cardX + 16, cardY + 16, 4, 0, Math.PI * 2);
    ctx.arc(cardX + cardW - 16, cardY + 16, 4, 0, Math.PI * 2);
    ctx.arc(cardX + 16, cardY + cardH - 16, 4, 0, Math.PI * 2);
    ctx.arc(cardX + cardW - 16, cardY + cardH - 16, 4, 0, Math.PI * 2);
    ctx.fill();

    // Nom du Membre
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 62px "Segoe UI", Roboto, sans-serif';
    ctx.fillText(memberName, W / 2, cardY + 85);

    // Mention des années ou type
    ctx.fillStyle = '#fde68a';
    ctx.font = '600 24px "Segoe UI", Roboto, sans-serif';
    const subDesc = years && years > 0
      ? `${years} ans de grâces divines • ${anniversaryType}`
      : `${anniversaryType}`;
    ctx.fillText(subDesc, W / 2, cardY + 135);

    // 8. Bénédiction Pastorale & Communautaire
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '300 27px "Segoe UI", Roboto, sans-serif';
    if (isCreole) {
      ctx.fillText('Kominote Legliz Batis Jerizalèm nan Piyon ap swete w', W / 2, 785);
      ctx.fillText('yon bèl jounen anba gras, pwoteksyon ak favè abondan Granmèt la !', W / 2, 825);
    } else {
      ctx.fillText('Le Corps Pastoral et toute la communauté ecclésiale de l\'EBJP', W / 2, 785);
      ctx.fillText('vous souhaitent une année bénie, comblée de Sa paix, Sa joie et Sa faveur !', W / 2, 825);
    }

    // 9. Verset Biblique Emblématique (Psaume 90:12)
    ctx.fillStyle = '#fef08a';
    ctx.font = 'italic 27px "Georgia", serif';
    const verseText = isCreole
      ? '« Moutre nou konte jou nou yo byen, pou nou ka vin gen bon konprann nan kè nou. »'
      : '« Enseigne-nous à bien compter nos jours, afin que nous appliquions notre cœur à la sagesse. »';
    ctx.fillText(verseText, W / 2, 940);

    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 22px "Segoe UI", Roboto, sans-serif';
    ctx.fillText('— Psaume 90:12 —', W / 2, 985);

    // 10. Pied de Page Institutionnel
    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px "Segoe UI", Roboto, sans-serif';
    ctx.fillText(
      'Département Logistique & Vie Fraternelle • Église Baptiste Jérusalem de Pignon',
      W / 2,
      1090
    );

    setDownloadUrl(canvas.toDataURL('image/png'));
  }, [isOpen, memberName, anniversaryType, years, isCreole]);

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
              Affiche de Célébration HD (1200×1200)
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
            width={1200}
            height={1200}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Avertissement si l'utilisateur n'est pas autorisé à télécharger */}
        {!canDownload && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              {isCreole
                ? 'Sèlman Responsab Lojistik ak Administrasyon ki gen otorizasyon telechaje afich HD sa a.'
                : 'Note : Seul le Responsable Logistique et l\'Administration sont habilités à télécharger l\'affiche officielle HD.'}
            </span>
          </div>
        )}

        {authError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold">
            {authError}
          </div>
        )}

        {/* Actions : Téléchargement PNG (restreint serveur) & Partage WhatsApp */}
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          {canDownload ? (
            <button
              type="button"
              onClick={handleSecureDownload}
              disabled={downloading || !downloadUrl}
              className="flex-1 py-2.5 px-4 bg-church-900 hover:bg-church-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-gold-400" />
              <span>{downloading ? 'Validation serveur...' : 'Télécharger l\'Affiche HD (PNG)'}</span>
            </button>
          ) : (
            <button
              disabled
              className="flex-1 py-2.5 px-4 bg-slate-100 text-slate-400 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-not-allowed border border-slate-200"
            >
              <Download className="w-4 h-4" />
              <span>Téléchargement Restreint (Logistique)</span>
            </button>
          )}

          {phone && (
            <a
              href={`https://wa.me/${phone.replace(/[\s\-\+\(\)]/g, '')}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shrink-0 active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Envoyer Vœux WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
