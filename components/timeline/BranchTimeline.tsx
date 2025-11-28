import type { Branch, Milestone, Person } from '@lib/models';

import { TimelineMilestoneMarker } from './TimelineMilestoneMarker';

interface BranchTimelineProps {
  branch: Branch;
  person: Person;
  milestones: Milestone[];
  scale: number;
  isBaseBranch?: boolean;
}

export const BranchTimeline = ({
  branch,
  person,
  milestones,
  scale,
  isBaseBranch,
}: BranchTimelineProps) => {
  const startAge = isBaseBranch ? 0 : branch.fromAge;
  const branchDurationYears = Math.max(
    branch.expectedDeathYear - (person.birthYear + startAge),
    1,
  );
  const width = branchDurationYears * scale;
  const offsetLeft = startAge * scale;

  const barClasses = isBaseBranch
    ? 'bg-sky-500/80 text-white'
    : 'bg-amber-400/90 text-slate-900';

  return (
    <div className="relative w-full pb-7">
      {!isBaseBranch && (
        <div
          className="absolute -left-3 top-1 flex flex-col items-center"
          style={{ marginLeft: offsetLeft }}
        >
          <div className="h-4 w-px bg-slate-300" />
          <div className="h-px w-6 bg-slate-300" />
        </div>
      )}
      <div
        className={`relative flex h-8 items-center rounded-full px-3 text-sm font-medium shadow-sm ${barClasses}`}
        style={{ marginLeft: offsetLeft, width }}
      >
        <div className="flex-1 truncate">{branch.label}</div>
        <span className="ml-2 text-xs font-semibold">
          {person.birthYear + startAge} → {branch.expectedDeathYear}
        </span>
      </div>
      {milestones.map((milestone) => (
        <TimelineMilestoneMarker
          key={milestone.id}
          milestone={milestone}
          scale={scale}
        />
      ))}
    </div>
  );
};

