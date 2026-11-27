import React from 'react';

export default function MemberLoading() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
      <div className="border-b border-slate-200 pb-4">
        <div className="h-7 w-60 bg-slate-200 rounded-xl"></div>
        <div className="h-4 w-72 bg-slate-100 rounded-lg mt-1"></div>
      </div>

      <div className="h-56 bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
        <div className="h-6 w-48 bg-slate-200 rounded"></div>
        <div className="grid grid-cols-2 gap-4">
          <div className="h-16 bg-slate-50 rounded-xl"></div>
          <div className="h-16 bg-slate-50 rounded-xl"></div>
        </div>
      </div>
    </div>
  );
}
