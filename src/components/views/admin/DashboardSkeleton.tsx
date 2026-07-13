import MissionCardSkeleton from './MissionCardSkeleton';

export default function DashboardSkeleton() {
  return (
    <div className="p-4 space-y-8 pb-20 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="h-8 bg-slate-200 rounded-md w-48"></div>
        <div className="h-10 bg-slate-200 rounded-xl w-36"></div>
        <div className="h-10 bg-slate-200 rounded-xl w-28"></div>
      </div>

      {/* Search & Filter Bar Skeleton */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="h-11 bg-slate-200 rounded-xl flex-1 min-w-[200px]"></div>
        <div className="h-11 bg-slate-200 rounded-xl w-64"></div>
        <div className="h-11 bg-slate-200 rounded-xl w-48"></div>
      </div>

      {/* Section Skeleton */}
      <div className="space-y-4">
        <div className="h-6 bg-slate-200 rounded-md w-64 mb-4"></div>
        <MissionCardSkeleton />
        <MissionCardSkeleton />
        <MissionCardSkeleton />
      </div>

      <div className="h-px w-full bg-slate-200"></div>

      {/* Section Skeleton */}
      <div className="space-y-4">
        <div className="h-6 bg-slate-200 rounded-md w-72 mb-4"></div>
        <MissionCardSkeleton />
      </div>

      <div className="h-px w-full bg-slate-200"></div>

      {/* Section Skeleton */}
      <div className="space-y-4">
        <div className="h-6 bg-slate-200 rounded-md w-80 mb-4"></div>
        <MissionCardSkeleton />
      </div>
    </div>
  );
}
