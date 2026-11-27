import React from 'react';
import { Shield, Loader2 } from 'lucide-react';

export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-64 bg-slate-200 rounded-xl"></div>
          <div className="h-4 w-96 bg-slate-100 rounded-lg"></div>
        </div>
        <div className="h-9 w-28 bg-slate-200 rounded-xl"></div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="h-3 w-20 bg-slate-200 rounded"></div>
            <div className="h-8 w-14 bg-slate-300 rounded"></div>
            <div className="h-2.5 w-28 bg-slate-100 rounded"></div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
        <div className="h-5 w-48 bg-slate-200 rounded"></div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-slate-50 border border-slate-100 rounded-xl"></div>
          ))}
        </div>
      </div>
    </div>
  );
}
