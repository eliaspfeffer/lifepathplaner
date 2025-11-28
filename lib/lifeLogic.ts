import type {
  Branch,
  Change,
  LifePlan,
  Milestone,
  Person,
} from './models';

const POSITIVE_KEYWORDS = [
  'diet',
  'quit',
  'exercise',
  'therapy',
  'meditation',
  'walk',
  'fitness',
  'rehab',
  'treatment',
];

const NEGATIVE_KEYWORDS = [
  'stroke',
  'smoke',
  'accident',
  'injury',
  'decline',
  'attack',
  'fallback',
  'relapse',
  'burnout',
];

const MIN_EXPECTED_AGE = 40;
const MAX_EXPECTED_AGE = 110;

type ChangeTone = 'positive' | 'negative' | 'neutral';

export const generateId = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
};

const classifyChange = (change: Change): ChangeTone => {
  const label = change.label.toLowerCase();
  if (POSITIVE_KEYWORDS.some((keyword) => label.includes(keyword))) {
    return 'positive';
  }
  if (NEGATIVE_KEYWORDS.some((keyword) => label.includes(keyword))) {
    return 'negative';
  }
  return 'neutral';
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export const getAge = (currentYear: number, birthYear: number): number =>
  Math.max(currentYear - birthYear, 0);

export const getCurrentAge = (person: Person, now = new Date()): number =>
  getAge(now.getFullYear(), person.birthYear);

export const estimateLifeExpectancyWithChange = (
  person: Person,
  baseBranch: Branch,
  change: Change,
): number => {
  const tone = classifyChange(change);
  const yearsSinceBirth = change.appliedAtAge;
  const remainingPotential =
    baseBranch.expectedDeathYear - (person.birthYear + yearsSinceBirth);

  const toneDelta =
    tone === 'positive'
      ? 4 + Math.max(0, Math.floor(remainingPotential / 6))
      : tone === 'negative'
        ? -6 + Math.min(0, Math.floor(yearsSinceBirth / 12))
        : 0;

  const projectedAge =
    person.birthYear + yearsSinceBirth + clamp(remainingPotential + toneDelta, 5, 50);

  const normalized = clamp(
    projectedAge,
    person.birthYear + MIN_EXPECTED_AGE,
    person.birthYear + MAX_EXPECTED_AGE,
  );

  return normalized;
};

export const createBranchFromChange = (
  person: Person,
  baseBranch: Branch,
  change: Change,
  params?: { lifeExpectancyDeltaYears?: number },
): Branch => {
  const expectedDeathYear =
    params?.lifeExpectancyDeltaYears !== undefined
      ? baseBranch.expectedDeathYear + params.lifeExpectancyDeltaYears
      : estimateLifeExpectancyWithChange(
          person,
          baseBranch,
          change,
        );

  return {
    ...baseBranch,
    id: generateId(),
    parentBranchId: baseBranch.id,
    label: change.label,
    description: change.description,
    change,
    fromAge: change.appliedAtAge,
    expectedDeathYear,
  };
};

export const ensurePlanTimestamps = (plan: LifePlan): LifePlan => {
  const timestamp = new Date().toISOString();
  return {
    ...plan,
    createdAt: plan.createdAt || timestamp,
    updatedAt: timestamp,
  };
};

export const getBranchesForPerson = (
  personId: Person['id'],
  branches: Branch[],
): Branch[] => branches.filter((branch) => branch.personId === personId);

export const getMilestonesForBranch = (
  branchId: Branch['id'],
  milestones: Milestone[],
): Milestone[] =>
  milestones
    .filter((milestone) => milestone.branchId === branchId)
    .sort((a, b) => a.age - b.age);

export const getBaseBranch = (
  person: Person,
  branches: Branch[],
): Branch | undefined =>
  branches.find(
    (branch) => branch.personId === person.id && branch.parentBranchId === undefined,
  );

