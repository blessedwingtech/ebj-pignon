import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import ImportManager from '@/components/ImportManager';
import { FileSpreadsheet } from 'lucide-react';

export default async function SecretaryImportPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL' && role !== 'SECRETARY') {
    redirect('/connexion');
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center">
          <FileSpreadsheet className="w-6 h-6 mr-2 text-church-800" />
          Secrétariat — Importation des Dossiers Existants
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Reprise des registres papier sous forme de tableau CSV ou Excel
        </p>
      </div>

      <ImportManager />
    </div>
  );
}
