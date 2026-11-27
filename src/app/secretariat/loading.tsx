import React from 'react';

export default function SecretariatLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-60 bg-slate-200 rounded-xl"></div>
          <div className="h-4 w-72 bg-slate-100 rounded-lg"></div>
        </div>
        <div className="h-9 w-36 bg-blue-100 rounded-xl"></div>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
          <div className="h-5 w-44 bg-slate-200 rounded"></div>
          <div className="h-8 w-48 bg-slate-100 rounded-xl"></div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-14 bg-slate-50 border border-slate-100 rounded-xl"></div>
          ))}
        </div>
      </div>
    </div>
  );
}
