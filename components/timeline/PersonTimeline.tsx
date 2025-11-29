import type { Branch, Milestone, Person } from '@lib/models';

import {
  getBranchesForPerson,
  getMilestonesForBranch,
} from '@lib/lifeLogic';

import { BranchTimeline, BRANCH_BAR_HEIGHT } from './BranchTimeline';
import { YEAR_PIXEL_WIDTH } from './constants';

const ROW_GAP = 40;
const ROW_HEIGHT = BRANCH_BAR_HEIGHT + ROW_GAP;

interface PersonTimelineProps {
  person: Person;
  branches: Branch[];
  milestones: Milestone[];
  currentYear: number;
  maxAge: number;
  scale?: number;
  currentAgeOverride?: number;
}

export const PersonTimeline = ({
  person,
  branches,
  milestones,
  currentYear,
  maxAge,
  scale = YEAR_PIXEL_WIDTH,
  currentAgeOverride,
}: PersonTimelineProps) => {
  const timelineWidth = maxAge * scale;
  const personBranches = getBranchesForPerson(person.id, branches);

  if (personBranches.length === 0) {
    return null;
  }

  const branchMap = new Map(personBranches.map((branch) => [branch.id, branch]));
  const levelMap = new Map<string, number>();

  const resolveLevel = (branch: Branch): number => {
    if (levelMap.has(branch.id)) {
      return levelMap.get(branch.id)!;
    }
    if (!branch.parentBranchId) {
      levelMap.set(branch.id, 0);
      return 0;
    }
    const parent = branchMap.get(branch.parentBranchId);
    if (!parent) {
      levelMap.set(branch.id, 0);
      return 0;
    }
    const level = resolveLevel(parent) + 1;
    levelMap.set(branch.id, level);
    return level;
  };

  const branchLayouts = personBranches.map((branch) => {
    const level = resolveLevel(branch);
    const isBase = !branch.parentBranchId;
    const startAge = isBase ? 0 : branch.fromAge;
    const durationYears = Math.max(
      branch.expectedDeathYear - (person.birthYear + startAge),
      0.5,
    );
    return {
      branch,
      level,
      isBase,
      startAge,
      durationYears,
      top: level * ROW_HEIGHT,
      parent: branch.parentBranchId ? branchMap.get(branch.parentBranchId) : undefined,
    };
  });

  const maxLevel = branchLayouts.reduce(
    (acc, { level }) => Math.max(acc, level),
    0,
  );
  const containerHeight = maxLevel * ROW_HEIGHT + BRANCH_BAR_HEIGHT + 32;

  const sortedLayouts = [...branchLayouts].sort((a, b) => {
    if (a.level === b.level) {
      return a.startAge - b.startAge;
    }
    return a.level - b.level;
  });

  const getCenterY = (level: number) =>
    level * ROW_HEIGHT + BRANCH_BAR_HEIGHT / 2;

  const connectors = sortedLayouts
    .filter(({ parent }) => parent)
    .map(({ branch, parent, startAge }) => {
      if (!parent) {
        return null;
      }
      const parentLevel = levelMap.get(parent.id) ?? 0;
      const childLevel = levelMap.get(branch.id) ?? 0;
      const parentCenterY = getCenterY(parentLevel);
      const childCenterY = getCenterY(childLevel);
      const height = childCenterY - parentCenterY;
      const left = startAge * scale;
      const strokeColor = 'rgba(100,116,139,0.6)';

      return (
        <div key={`connector-${branch.id}`} className="absolute">
          <div
            className="absolute"
            style={{
              left: left - 1,
              top: parentCenterY,
              width: 2,
              height,
              backgroundColor: strokeColor,
            }}
          />
          <div
            className="absolute"
            style={{
              left,
              top: childCenterY - 1,
              width: 16,
              height: 2,
              backgroundColor: strokeColor,
            }}
          />
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white"
            style={{
              left,
              top: parentCenterY,
              width: 10,
              height: 10,
              backgroundColor: strokeColor,
            }}
          />
        </div>
      );
    });

  const derivedAge = Math.max(currentYear - person.birthYear, 0);
  const effectiveCurrentAge = currentAgeOverride ?? derivedAge;
  const clampedCurrentAge = Math.min(Math.max(effectiveCurrentAge, 0), maxAge);
  const currentMarkerPosition = clampedCurrentAge * scale;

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
          <span className="font-semibold text-slate-900">
            {clampedCurrentAge}
          </span>
        </div>
      </div>
      <div className="relative mt-6 overflow-x-auto">
        <div
          className="relative"
          style={{ width: timelineWidth, height: containerHeight }}
        >
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-rose-400"
            style={{ left: currentMarkerPosition }}
          >
            <span className="absolute -left-2 -top-5 text-[10px] font-semibold text-rose-500">
              Now
            </span>
          </div>
          {connectors}
          {sortedLayouts.map(({ branch, isBase, top }) => (
            <BranchTimeline
              key={branch.id}
              branch={branch}
              person={person}
              milestones={getMilestonesForBranch(branch.id, milestones)}
              scale={scale}
              isBaseBranch={isBase}
              top={top}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

