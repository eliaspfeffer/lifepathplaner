import type { Milestone } from '@lib/models';

interface TimelineMilestoneMarkerProps {
  milestone: Milestone;
  scale: number;
  originAge?: number;
}

const TYPE_STYLES: Record<Milestone['type'], string> = {
  positive: 'bg-emerald-500 text-emerald-900',
  negative: 'bg-rose-500 text-rose-900',
  neutral: 'bg-slate-400 text-slate-900',
};

export const TimelineMilestoneMarker = ({
  milestone,
  scale,
  originAge = 0,
}: TimelineMilestoneMarkerProps) => {
  const relativeAge = milestone.age - originAge;
  const left = Math.max(relativeAge, 0) * scale;
  const colorClasses = TYPE_STYLES[milestone.type];

  return (
    <div
      className="absolute flex -translate-x-1/2 flex-col items-center text-xs"
      title={milestone.notes ?? milestone.label}
      style={{ left }}
    >
      <div className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${colorClasses}`}>
        {milestone.label}
      </div>
      <div className="mt-1 h-4 w-px bg-slate-400" />
    </div>
  );
};

