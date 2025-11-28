import { TIMELINE_AXIS_STEP, YEAR_PIXEL_WIDTH } from './constants';

interface TimelineAxisProps {
  maxAge: number;
  scale?: number;
}

export const TimelineAxis = ({ maxAge, scale = YEAR_PIXEL_WIDTH }: TimelineAxisProps) => {
  const width = maxAge * scale;
  const ticks = Array.from(
    { length: Math.floor(maxAge / TIMELINE_AXIS_STEP) + 1 },
    (_, index) => index * TIMELINE_AXIS_STEP,
  );

  return (
    <div
      className="relative h-10 border-b border-slate-200 pt-4"
      style={{ width }}
    >
      <div className="absolute inset-x-0 top-6 h-px bg-slate-200" />
      {ticks.map((age) => (
        <div
          key={`axis-${age}`}
          className="absolute -translate-x-1/2 text-xs text-slate-500"
          style={{ left: age * scale }}
        >
          <div className="h-3 w-px bg-slate-300" />
          <span className="mt-1 block font-medium">{age}</span>
        </div>
      ))}
    </div>
  );
};

