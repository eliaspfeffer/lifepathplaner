'use client';

import { startTransition, useEffect, useMemo, useState } from 'react';

import type { Branch, Change, LifePlan, Milestone, Person } from '@lib/models';

import { ChangeForm } from '@components/forms/ChangeForm';
import { MilestoneForm } from '@components/forms/MilestoneForm';
import { PersonForm } from '@components/forms/PersonForm';
import { Button } from '@components/common/Button';
import { Card } from '@components/common/Card';
import { Modal } from '@components/common/Modal';
import { Tabs } from '@components/common/Tabs';
import { PersonTimeline } from '@components/timeline/PersonTimeline';
import { TimelineAxis } from '@components/timeline/TimelineAxis';
import { YEAR_PIXEL_WIDTH } from '@components/timeline/constants';
import {
  createBranchFromChange,
  generateId,
  getAge,
} from '@lib/lifeLogic';
import { createSeedPlan } from '@lib/seedData';
import {
  loadLifePlan,
  saveLifePlan,
  loadAgeOverrides,
  saveAgeOverrides,
  type AgeOverrideMap,
} from '@lib/storage';

interface PlannerShellProps {
  planName: string;
  currentYear: number;
}

type FormTab = 'person' | 'change' | 'milestone';
type ViewMode = 'detailed' | 'compressed';

const FORM_TABS = [
  { id: 'person', label: 'Add person' },
  { id: 'change', label: 'Add change' },
  { id: 'milestone', label: 'Add milestone' },
] as const satisfies readonly { id: FormTab; label: string }[];

const VIEW_TABS = [
  { id: 'detailed', label: 'Detailed view' },
  { id: 'compressed', label: 'High-level view' },
] as const satisfies readonly { id: ViewMode; label: string }[];

export const PlannerShell = ({ planName, currentYear }: PlannerShellProps) => {
  const [lifePlan, setLifePlan] = useState<LifePlan>();
  const [activeFormTab, setActiveFormTab] = useState<FormTab>('person');
  const [viewMode, setViewMode] = useState<ViewMode>('detailed');
  const [selectedPersonId, setSelectedPersonId] = useState<string>();
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(
    null,
  );
  const [ageOverrides, setAgeOverrides] = useState<AgeOverrideMap>({});
  const [ageErrors, setAgeErrors] = useState<Record<string, string | undefined>>({});

  useEffect(() => {
    const stored = loadLifePlan();
    if (stored) {
      startTransition(() => {
        setLifePlan(stored);
        setSelectedPersonId(stored.people[0]?.id);
      });
      return;
    }
    const seededPlan = createSeedPlan(planName);
    startTransition(() => {
      setLifePlan(seededPlan);
      setSelectedPersonId(seededPlan.people[0]?.id);
    });
    saveLifePlan(seededPlan);
  }, [planName]);

  useEffect(() => {
    if (lifePlan) {
      saveLifePlan(lifePlan);
    }
  }, [lifePlan]);

  useEffect(() => {
    startTransition(() => {
      setAgeOverrides(loadAgeOverrides());
    });
  }, []);

  useEffect(() => {
    saveAgeOverrides(ageOverrides);
  }, [ageOverrides]);

  const personMap = useMemo(() => {
    const map = new Map<Person['id'], Person>();
    lifePlan?.people.forEach((person) => map.set(person.id, person));
    return map;
  }, [lifePlan?.people]);

  const maxAge = useMemo(() => {
    if (!lifePlan) {
      return 100;
    }
    return lifePlan.branches.reduce((maxValue, branch) => {
      const person = personMap.get(branch.personId);
      if (!person) {
        return maxValue;
      }
      const branchSpan = branch.expectedDeathYear - person.birthYear;
      return Math.max(maxValue, branchSpan);
    }, 90);
  }, [lifePlan, personMap]);
  const handleAgeOverrideChange = (person: Person, value: string) => {
    if (!lifePlan) {
      return;
    }
    if (value.trim() === '') {
      setAgeOverrides((prev) => {
        const next = { ...prev };
        delete next[person.id];
        return next;
      });
      setAgeErrors((prev) => ({ ...prev, [person.id]: undefined }));
      return;
    }

    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      setAgeErrors((prev) => ({
        ...prev,
        [person.id]: 'Enter a valid number.',
      }));
      return;
    }
    if (parsed < 0) {
      setAgeErrors((prev) => ({
        ...prev,
        [person.id]: 'Age must be zero or greater.',
      }));
      return;
    }
    if (parsed > maxAge) {
      setAgeErrors((prev) => ({
        ...prev,
        [person.id]: `Age cannot exceed ${Math.floor(maxAge)}.`,
      }));
      return;
    }

    setAgeOverrides((prev) => ({ ...prev, [person.id]: parsed }));
    setAgeErrors((prev) => ({ ...prev, [person.id]: undefined }));
  };

  const clearAgeOverride = (personId: string) => {
    setAgeOverrides((prev) => {
      const next = { ...prev };
      delete next[personId];
      return next;
    });
    setAgeErrors((prev) => ({ ...prev, [personId]: undefined }));
  };


  const scale =
    viewMode === 'detailed' ? YEAR_PIXEL_WIDTH : Math.round(YEAR_PIXEL_WIDTH * 0.7);

  const sortedMilestones = useMemo(() => {
    if (!lifePlan) {
      return [];
    }
    return [...lifePlan.milestones].sort((a, b) => {
      if (a.personId !== b.personId) {
        return a.personId.localeCompare(b.personId);
      }
      return a.age - b.age;
    });
  }, [lifePlan]);

  const updatePlan = (updater: (plan: LifePlan) => LifePlan) => {
    setLifePlan((prev) => {
      if (!prev) {
        return prev;
      }
      const updated = updater(prev);
      return { ...updated, updatedAt: new Date().toISOString() };
    });
  };

  const handleAddPerson = (payload: Omit<Person, 'id'>) => {
    updatePlan((plan) => {
      const newPerson: Person = { ...payload, id: generateId() };
      const baselineBranch: Branch = {
        id: generateId(),
        personId: newPerson.id,
        label: 'Baseline',
        fromAge: 0,
        expectedDeathYear: newPerson.expectedDeathYearBase,
        description: newPerson.notes,
      };
      setSelectedPersonId(newPerson.id);
      return {
        ...plan,
        people: [...plan.people, newPerson],
        branches: [...plan.branches, baselineBranch],
      };
    });
  };

  const handleAddChange = (payload: {
    personId: Person['id'];
    parentBranchId: Branch['id'];
    change: Omit<Change, 'id'>;
    lifeExpectancyDeltaYears?: number;
  }) => {
    updatePlan((plan) => {
      const person = plan.people.find((candidate) => candidate.id === payload.personId);
      const parentBranch = plan.branches.find(
        (branch) => branch.id === payload.parentBranchId,
      );
      if (!person || !parentBranch) {
        return plan;
      }
      const changeWithId: Change = {
        ...payload.change,
        id: generateId(),
      };

      const newBranch = createBranchFromChange(
        person,
        parentBranch,
        changeWithId,
        {
          lifeExpectancyDeltaYears: payload.lifeExpectancyDeltaYears,
        },
      );

      return {
        ...plan,
        branches: [...plan.branches, newBranch],
      };
    });
  };

  const handleAddMilestone = (payload: Omit<Milestone, 'id'>) => {
    updatePlan((plan) => ({
      ...plan,
      milestones: [
        ...plan.milestones,
        {
          ...payload,
          id: generateId(),
        },
      ],
    }));
  };

  if (!lifePlan) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading plan...
      </div>
    );
  }

  return (
    <>
      <Modal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        title="How branching works"
      >
        <p className="text-sm text-slate-600">
          Add lifestyle changes at the exact age you plan to introduce them. Each
          change generates a new branch that inherits the baseline path while projecting
          a new lifespan and milestones.
        </p>
      </Modal>

      {selectedMilestone && (
        <Modal
          isOpen
          title={selectedMilestone.label}
          onClose={() => setSelectedMilestone(null)}
        >
          <p className="text-sm text-slate-600">
            Age {selectedMilestone.age} · {selectedMilestone.type}
          </p>
          {selectedMilestone.notes && (
            <p className="mt-2 text-sm text-slate-500">{selectedMilestone.notes}</p>
          )}
        </Modal>
      )}

      <div className="min-h-screen bg-slate-50 py-10">
        <div className="mx-auto flex max-w-7xl gap-6 px-6">
          <aside className="w-64 flex-shrink-0 space-y-4">
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase text-slate-400">Life plan</p>
                  <p className="text-lg font-semibold text-slate-900">{planName}</p>
                </div>
                <Button variant="secondary" onClick={() => setInfoModalOpen(true)}>
                  ?
                </Button>
              </div>
              <p className="mt-3 text-sm text-slate-500">
                Track baselines, branch into alternative futures, and compare major
                milestones across the family.
              </p>
            </Card>
            <Card>
              <p className="mb-3 text-sm font-semibold text-slate-700">Family</p>
              <div className="flex flex-col gap-2">
                {lifePlan?.people.map((person) => {
                  const derivedAge = getAge(currentYear, person.birthYear);
                  const overrideAge = ageOverrides[person.id];
                  const displayAge = overrideAge ?? derivedAge;
                  const ageError = ageErrors[person.id];
                  return (
                    <div
                      key={person.id}
                      className={`rounded-2xl border bg-white p-3 transition ${
                        selectedPersonId === person.id
                          ? 'border-slate-900 shadow'
                          : 'border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        className="w-full text-left"
                        onClick={() => setSelectedPersonId(person.id)}
                      >
                        <p className="text-sm font-semibold text-slate-900">
                          {person.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {displayAge} yrs · Base{' '}
                          {person.expectedDeathYearBase - person.birthYear} yrs
                        </p>
                      </button>
                      <div className="mt-3 rounded-xl bg-slate-50 p-2">
                        <div className="flex items-center justify-between text-[10px] font-semibold uppercase text-slate-400">
                          <span>Current age override</span>
                          {overrideAge !== undefined && (
                            <button
                              type="button"
                              className="text-[10px] font-semibold text-slate-500 hover:text-slate-700"
                              onClick={() => clearAgeOverride(person.id)}
                            >
                              Reset
                            </button>
                          )}
                        </div>
                        <input
                          type="number"
                          className="mt-1 w-full rounded-xl border border-slate-200 px-2 py-1 text-sm text-slate-900"
                          value={overrideAge ?? ''}
                          placeholder={String(derivedAge)}
                          onChange={(event) =>
                            handleAgeOverrideChange(person, event.target.value)
                          }
                        />
                        {ageError && (
                          <p className="mt-1 text-xs text-rose-500">{ageError}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card>
              <p className="mb-3 text-sm font-semibold text-slate-700">
                Upcoming milestones
              </p>
              <div className="space-y-3">
                {sortedMilestones.slice(0, 6).map((milestone) => (
                  <button
                    key={milestone.id}
                    type="button"
                    className="w-full rounded-2xl border border-slate-100 px-3 py-2 text-left text-sm hover:bg-slate-100"
                    onClick={() => setSelectedMilestone(milestone)}
                  >
                    <p className="font-semibold text-slate-900">{milestone.label}</p>
                    <p className="text-xs text-slate-500">
                      {personMap.get(milestone.personId)?.name} · Age{' '}
                      {milestone.age}
                    </p>
                  </button>
                ))}
                {sortedMilestones.length === 0 && (
                  <p className="text-sm text-slate-400">No milestones yet.</p>
                )}
              </div>
            </Card>
          </aside>

          <section className="flex-1 space-y-6">
            <Card className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase text-slate-400">Current Year</p>
                  <p className="text-2xl font-semibold text-slate-900">{currentYear}</p>
                </div>
                <Tabs
                  items={VIEW_TABS}
                  activeId={viewMode}
                  onChange={(value) => setViewMode(value as ViewMode)}
                />
              </div>
              <p className="text-sm text-slate-500">
                Switch between a compressed overview for strategic planning and a
                detailed canvas when placing milestones precisely.
              </p>
            </Card>
            <Card>
              <div className="overflow-x-auto pb-4">
                <TimelineAxis maxAge={maxAge} scale={scale} />
              </div>
              <div className="mt-2 flex flex-col gap-4">
                {lifePlan?.people.map((person) => (
                  <PersonTimeline
                    key={person.id}
                    person={person}
                    branches={lifePlan.branches}
                    milestones={lifePlan.milestones}
                    currentYear={currentYear}
                    maxAge={maxAge}
                    scale={scale}
                    currentAgeOverride={ageOverrides[person.id]}
                  />
                ))}
              </div>
            </Card>
          </section>

          <aside className="w-80 flex-shrink-0 space-y-4">
            <Card>
              <Tabs
                items={FORM_TABS}
                activeId={activeFormTab}
                onChange={(value) => setActiveFormTab(value as FormTab)}
              />
              <div className="mt-6">
                {activeFormTab === 'person' && <PersonForm onSubmit={handleAddPerson} />}
                {activeFormTab === 'change' && lifePlan && (
                  <ChangeForm
                    people={lifePlan.people}
                    branches={lifePlan.branches}
                    onSubmit={handleAddChange}
                  />
                )}
                {activeFormTab === 'milestone' && lifePlan && (
                  <MilestoneForm
                    people={lifePlan.people}
                    branches={lifePlan.branches}
                    onSubmit={handleAddMilestone}
                  />
                )}
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </>
  );
};

