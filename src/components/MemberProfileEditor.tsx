'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Phone, Mail, MapPin, Loader2, Save, CheckCircle2, Camera, Trash2, Eye, EyeOff } from 'lucide-react';
import { compressImageFile } from '@/lib/image-utils';

interface MemberProfileEditorProps {
  initialPhone?: string | null;
  initialSecondaryPhone?: string | null;
  initialAddress?: string | null;
  initialEmail?: string | null;
  initialPhotoUrl?: string | null;
  initialIsPhotoPublic?: boolean;
}

export default function MemberProfileEditor({
  initialPhone,
  initialSecondaryPhone,
  initialAddress,
  initialEmail,
  initialPhotoUrl,
  initialIsPhotoPublic = true,
}: MemberProfileEditorProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [phone, setPhone] = useState(initialPhone || '');
  const [secondaryPhone, setSecondaryPhone] = useState(initialSecondaryPhone || '');
  const [address, setAddress] = useState(initialAddress || '');
  const [email, setEmail] = useState(initialEmail || '');
  const [photoUrl, setPhotoUrl] = useState<string | null>(initialPhotoUrl || null);
  const [isPhotoPublic, setIsPhotoPublic] = useState(initialIsPhotoPublic);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('La photo source ne doit pas dépasser 10 Mo.');
      return;
    }

    try {
      const compressedDataUrl = await compressImageFile(file, {
        maxWidth: 480,
        maxHeight: 600,
        quality: 0.82,
      });

      const res = await fetch('/api/upload/photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl: compressedDataUrl, saveToProfile: false }),
      });

      if (res.ok) {
        const json = await res.json();
        setPhotoUrl(json.url || compressedDataUrl);
      } else {
        setPhotoUrl(compressedDataUrl);
      }
    } catch (err) {
      console.error('Erreur optimisation photo:', err);
      alert("Erreur lors du traitement de l'image.");
    }
  };

  const handleRemovePhoto = () => {
    setPhotoUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const res = await fetch('/api/member/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          secondaryPhone,
          address,
          email,
          photoUrl,
          isPhotoPublic,
        }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 4000);
        router.refresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="font-bold text-slate-900 text-sm">
          Mettre à jour mon profil & coordonnées
        </h3>
        {success && (
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg flex items-center">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Modifications enregistrées !
          </span>
        )}
      </div>

      {/* Section Photo d'identité */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-center gap-4">
        <div className="relative group shrink-0">
          <div className="w-20 h-24 rounded-2xl bg-white border-2 border-gold-400/80 shadow-sm overflow-hidden flex items-center justify-center">
            {photoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={photoUrl} alt="Photo profil" className="w-full h-full object-cover" />
            ) : (
              <Camera className="w-8 h-8 text-slate-400" />
            )}
          </div>
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handlePhotoSelect}
            className="hidden"
          />
        </div>

        <div className="flex-1 space-y-2 text-center sm:text-left">
          <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 px-3 py-1.5 rounded-xl shadow-sm transition-colors"
            >
              <Camera className="w-3.5 h-3.5 text-church-800" />
              <span>{photoUrl ? 'Changer la photo' : 'Ajouter une photo d\'identité'}</span>
            </button>
            {photoUrl && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 hover:bg-rose-50 border border-rose-200 px-2.5 py-1.5 rounded-xl transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Supprimer</span>
              </button>
            )}
          </div>
          <p className="text-[11px] text-slate-500">
            Visible sur votre carte officielle de membre et dans votre espace personnel.
          </p>

          {/* Option de confidentialité dans l'annuaire */}
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 pt-1 select-none">
            <input
              type="checkbox"
              checked={isPhotoPublic}
              onChange={(e) => setIsPhotoPublic(e.target.checked)}
              className="w-4 h-4 rounded text-church-800 focus:ring-church-600"
            />
            <span className="font-semibold flex items-center gap-1">
              {isPhotoPublic ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
              Afficher ma photo dans l&apos;annuaire de l&apos;assemblée
            </span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div>
          <label className="block text-slate-700 font-bold mb-1">Téléphone d&apos;appel</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+509 ..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-bold mb-1">Numéro WhatsApp</label>
          <input
            type="text"
            value={secondaryPhone}
            onChange={(e) => setSecondaryPhone(e.target.value)}
            placeholder="+509 ..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-bold mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre.email@..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-slate-700 font-bold mb-1">Adresse de résidence</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Rue, quartier, repère..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
          />
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={loading}
          className="bg-church-900 hover:bg-church-800 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center space-x-1.5 transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          <span>Enregistrer les modifications</span>
        </button>
      </div>
    </form>
  );
}
