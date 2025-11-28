import type { Branch, Milestone, Person } from '@lib/models';

import {
  getBranchesForPerson,
  getMilestonesForBranch,
} from '@lib/lifeLogic';

import { BranchTimeline } from './BranchTimeline';
import { YEAR_PIXEL_WIDTH } from './constants';

interface PersonTimelineProps {
  person: Person;
  branches: Branch[];
  milestones: Milestone[];
  currentYear: number;
  maxAge: number;
  scale?: number;
}

export const PersonTimeline = ({
  person,
  branches,
  milestones,
  currentYear,
  maxAge,
  scale = YEAR_PIXEL_WIDTH,
}: PersonTimelineProps) => {
  const timelineWidth = maxAge * scale;
  const personBranches = getBranchesForPerson(person.id, branches);
  const baseBranch = personBranches.find((branch) => !branch.parentBranchId);
  const derivedBranches = personBranches
    .filter((branch) => branch.parentBranchId)
    .sort((a, b) => a.fromAge - b.fromAge);

  if (!baseBranch) {
    return null;
  }

  const currentAge = Math.max(currentYear - person.birthYear, 0);
  const currentMarkerPosition = currentAge * scale;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-lg font-semibold text-slate-900">{person.name}</p>
          <p className="text-sm text-slate-500">
            Born {person.birthYear} · Base expectancy {person.expectedDeathYearBase}
          </p>
        </div>
        <div className="text-sm text-slate-600">
          Current age{' '}
          <span className="font-semibold text-slate-900">{currentAge}</span>
        </div>
      </div>
      <div className="relative mt-6 overflow-x-auto">
        <div
          className="relative min-h-[140px]"
          style={{ width: timelineWidth }}
        >
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-px bg-rose-400"
            style={{ left: currentMarkerPosition }}
          >
            <span className="absolute -left-2 -top-5 text-[10px] font-semibold text-rose-500">
              Now
            </span>
          </div>
          <BranchTimeline
            branch={baseBranch}
            person={person}
            milestones={getMilestonesForBranch(baseBranch.id, milestones)}
            scale={scale}
            isBaseBranch
          />
          {derivedBranches.map((branch) => (
            <BranchTimeline
              key={branch.id}
              branch={branch}
              person={person}
              milestones={getMilestonesForBranch(branch.id, milestones)}
              scale={scale}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

