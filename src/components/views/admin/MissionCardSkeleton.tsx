import React from 'react';

const MissionCardSkeleton = () => {
  return (
    <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm animate-pulse">
      <div className="flex items-start justify-between">
        <div>
          <div className="h-6 w-48 bg-slate-200 rounded mb-2"></div>
          <div className="h-4 w-32 bg-slate-200 rounded"></div>
        </div>
        <div className="h-8 w-8 bg-slate-200 rounded-full"></div>
      </div>
      <div className="bg-slate-100 p-3 rounded-lg mt-4">
        <div className="h-4 w-24 bg-slate-200 rounded mb-2"></div>
        <div className="h-4 w-full bg-slate-200 rounded"></div>
      </div>
      <div className="mt-4 h-12 w-full bg-slate-200 rounded-xl"></div>
    </div>
  );
};

export default MissionCardSkeleton;
