import type { Branch, Milestone, Person } from '@lib/models';

import { TimelineMilestoneMarker } from './TimelineMilestoneMarker';

export const BRANCH_BAR_HEIGHT = 26;

interface BranchTimelineProps {
  branch: Branch;
  person: Person;
  milestones: Milestone[];
  scale: number;
  top: number;
  isBaseBranch?: boolean;
}

export const BranchTimeline = ({
  branch,
  person,
  milestones,
  scale,
  top,
  isBaseBranch,
}: BranchTimelineProps) => {
  const startAge = isBaseBranch ? 0 : branch.fromAge;
  const durationYears = Math.max(
    branch.expectedDeathYear - (person.birthYear + startAge),
    0.5,
  );
  const width = durationYears * scale;
  const offsetLeft = startAge * scale;

  const barClasses = isBaseBranch
    ? 'bg-sky-600 text-white shadow-sky-100'
    : 'bg-amber-400 text-slate-900 shadow-amber-100';

  return (
    <div
      className="absolute"
      style={{
        top,
        left: offsetLeft,
        width,
        height: BRANCH_BAR_HEIGHT,
      }}
    >
      <div
        className={`relative flex h-full items-center rounded-full px-3 text-sm font-medium shadow-sm ${barClasses}`}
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
          originAge={startAge}
        />
      ))}
    </div>
  );
};

