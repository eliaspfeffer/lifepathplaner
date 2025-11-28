export type PersonId = string;
export type BranchId = string;
export type MilestoneId = string;

export type RiskType =
  | 'stroke'
  | 'heart_attack'
  | 'cancer'
  | 'general_decline'
  | 'generic';

export interface Person {
  id: PersonId;
  name: string;
  sex?: 'male' | 'female' | 'other';
  birthYear: number;
  expectedDeathYearBase: number;
  notes?: string;
}

export interface Change {
  id: string;
  label: string;
  description?: string;
  appliedAtAge: number;
}

export interface Milestone {
  id: MilestoneId;
  personId: PersonId;
  branchId: BranchId;
  age: number;
  label: string;
  type: 'positive' | 'negative' | 'neutral';
  riskType?: RiskType;
  notes?: string;
}

export interface Branch {
  id: BranchId;
  personId: PersonId;
  parentBranchId?: BranchId;
  label: string;
  description?: string;
  change?: Change;
  fromAge: number;
  expectedDeathYear: number;
}

export interface LifePlan {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  people: Person[];
  branches: Branch[];
  milestones: Milestone[];
}

export interface PlanState {
  lifePlan: LifePlan;
  currentPersonId?: PersonId;
}

