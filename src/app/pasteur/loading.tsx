import React from 'react';
import { Church } from 'lucide-react';

export default function PastorLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-72 bg-slate-200 rounded-xl"></div>
          <div className="h-4 w-80 bg-slate-100 rounded-lg"></div>
        </div>
        <div className="h-8 w-32 bg-amber-100 rounded-full"></div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="h-3 w-24 bg-amber-100 rounded"></div>
            <div className="h-8 w-16 bg-slate-300 rounded"></div>
            <div className="h-2.5 w-32 bg-slate-100 rounded"></div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
        <div className="h-5 w-40 bg-slate-200 rounded"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-44 bg-slate-50 border border-slate-100 rounded-2xl"></div>
          <div className="h-44 bg-slate-50 border border-slate-100 rounded-2xl"></div>
        </div>
      </div>
    </div>
  );
}
