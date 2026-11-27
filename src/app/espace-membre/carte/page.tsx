import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import MembershipCardView from '@/components/MembershipCardView';
import { generateQrCodeDataUrl } from '@/lib/qr-generator';
import { CreditCard, ArrowLeft, ShieldAlert, Users, PhoneCall, HelpCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default async function MemberCardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const userMemberId = (session.user as any).memberId;
  const userEmail = session.user.email || '';
  const userName = session.user.name || 'Utilisateur';
  const userRole = (session.user as any).role || 'MEMBER';

  let member = null;
  if (userMemberId) {
    member = await prisma.member.findUnique({
      where: { id: userMemberId },
    });
  }

  // Si aucun membre n'est lié, afficher un état vide élégant et informatif (sans redirection brutale)
  if (!member) {
    const isLeadership = ['ADMIN', 'PASTOR_COUNCIL', 'SECRETARY', 'CHILDREN_SECRETARY'].includes(userRole);

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <Link
              href="/espace-membre"
              className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              <span>Retour à mon espace</span>
            </Link>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
              <CreditCard className="w-6 h-6 mr-2 text-church-800" />
              Ma Carte Officielle de Membre
            </h1>
            <p className="text-xs text-slate-500">
              Badge d&apos;appartenance numérique avec code QR d&apos;identification certifié
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center space-y-6">
          <div className="w-20 h-20 bg-amber-50 border-2 border-amber-200 text-amber-700 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
            <CreditCard className="w-10 h-10" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <span className="inline-block bg-amber-100 text-amber-900 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Fiche de Membre Non Associée
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              Carte de Membre Non Disponible pour ce Compte
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Vous êtes actuellement connecté avec l&apos;adresse{' '}
              <strong className="text-slate-800">{userEmail}</strong> (Rôle :{' '}
              <span className="font-semibold text-church-900">{userRole}</span>). Ce compte n&apos;est pas encore lié à une fiche matricule officielle dans le registre ecclésial.
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 text-left border border-slate-200 text-xs space-y-2 text-slate-700 max-w-lg mx-auto">
            <div className="flex items-start space-x-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Comment obtenir ou activer ma carte ?</p>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  La carte officielle avec QR code est générée uniquement pour les fidèles enregistrés dans le grand registre de l&apos;Église Baptiste Jérusalem de Pignon.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-2.5 pt-2 border-t border-slate-200/70">
              <PhoneCall className="w-4 h-4 text-church-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Contact secrétariat :</p>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Présentez-vous au bureau du secrétariat ou contactez le pasteur pour associer votre fiche de fidèle existante à ce compte.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/espace-membre"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-5 py-2.5 rounded-xl text-xs transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Retour à mon Espace</span>
            </Link>

            {isLeadership ? (
              <Link
                href="/admin/utilisateurs"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-church-900 hover:bg-church-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-md transition-all"
              >
                <Users className="w-4 h-4" />
                <span>Gérer les Comptes & Liaisons</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            ) : (
              <Link
                href="/espace-membre/prieres"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-church-900 hover:bg-church-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-md transition-all"
              >
                <span>Demandes & Prières Pastorales</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  const qrData = {
    id: member.id,
    num: member.memberNumber,
    name: `${member.firstName} ${member.lastName}`,
    church: 'EBJP-PIGNON',
  };
  const qrCodeDataUrl = await generateQrCodeDataUrl(qrData);

  const canDownload = ['ADMIN', 'PASTOR_COUNCIL'].includes(userRole);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between no-print border-b border-slate-200 pb-4">
        <div>
          <Link
            href="/espace-membre"
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            <span>Retour à mon espace</span>
          </Link>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
            <CreditCard className="w-6 h-6 mr-2 text-church-800" />
            Ma Carte Officielle de Membre
          </h1>
          <p className="text-xs text-slate-500">
            Carte d&apos;appartenance numérique avec code QR d&apos;identification certifié
          </p>
        </div>
      </div>

      <MembershipCardView member={member} qrCodeDataUrl={qrCodeDataUrl} canDownload={canDownload} />
    </div>
  );
}
