import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import MemberRequestsForms from '@/components/MemberRequestsForms';
import { HeartHandshake } from 'lucide-react';

export default async function MemberPrayersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <HeartHandshake className="w-6 h-6 mr-2 text-church-800" />
          Prières & Démarches Administratives
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Déposez vos sujets de prière fraternelle ou sollicitez une attestation auprès du secrétariat
        </p>
      </div>

      <MemberRequestsForms />
    </div>
  );
}
