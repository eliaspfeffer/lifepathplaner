'use client';

import { useMemo, useState } from 'react';

import type { Branch, Change, Person } from '@lib/models';

import { Button } from '@components/common/Button';

interface ChangeFormProps {
  people: Person[];
  branches: Branch[];
  onSubmit: (payload: {
    personId: Person['id'];
    parentBranchId: Branch['id'];
    change: Omit<Change, 'id'>;
    lifeExpectancyDeltaYears?: number;
  }) => void;
}

const DEFAULT_FORM = {
  personId: '',
  parentBranchId: '',
  label: '',
  appliedAtAge: 30,
  lifeExpectancyDeltaYears: 2,
  description: '',
};

export const ChangeForm = ({
  people,
  branches,
  onSubmit,
}: ChangeFormProps) => {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [error, setError] = useState<string>();

  const selectedPerson = people.find((person) => person.id === form.personId);
  const personBranches = useMemo(
    () => branches.filter((branch) => branch.personId === selectedPerson?.id),
    [branches, selectedPerson?.id],
  );

  const handleChange = <Key extends keyof typeof form>(
    key: Key,
    value: (typeof form)[Key],
  ) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'personId') {
        next.parentBranchId = '';
      }
      return next;
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedPerson) {
      setError('Select a person.');
      return;
    }
    const parentBranch = personBranches.find(
      (branch) => branch.id === form.parentBranchId,
    );
    if (!parentBranch) {
      setError('Select a branch to branch off from.');
      return;
    }
    if (!form.label.trim()) {
      setError('Provide a change label.');
      return;
    }
    if (form.appliedAtAge < 0) {
      setError('Age must be 0 or greater.');
      return;
    }
    const maxAge = parentBranch.expectedDeathYear - selectedPerson.birthYear;
    if (form.appliedAtAge > maxAge) {
      setError(`Age must be between 0 and ${maxAge}.`);
      return;
    }

    setError(undefined);
    onSubmit({
      personId: selectedPerson.id,
      parentBranchId: parentBranch.id,
      change: {
        label: form.label,
        appliedAtAge: form.appliedAtAge,
        description: form.description,
      },
      lifeExpectancyDeltaYears: form.lifeExpectancyDeltaYears,
    });

    setForm(DEFAULT_FORM);
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div>
        <label className="text-sm font-semibold text-slate-700">Person</label>
        <select
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          value={form.personId}
          onChange={(event) => handleChange('personId', event.target.value)}
        >
          <option value="">Select family member</option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-sm font-semibold text-slate-700">
          Parent branch
        </label>
        <select
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          value={form.parentBranchId}
          onChange={(event) =>
            handleChange('parentBranchId', event.target.value)
          }
          disabled={!selectedPerson}
        >
          <option value="">Select base path</option>
          {personBranches.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-sm font-semibold text-slate-700">Change label</label>
        <input
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          value={form.label}
          onChange={(event) => handleChange('label', event.target.value)}
          placeholder="Keto diet, quit smoking..."
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-semibold text-slate-700">
            Applied age
          </label>
          <input
            type="number"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={form.appliedAtAge}
            onChange={(event) =>
              handleChange('appliedAtAge', Number(event.target.value))
            }
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700">
            Life expectancy delta
          </label>
          <input
            type="number"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={form.lifeExpectancyDeltaYears}
            onChange={(event) =>
              handleChange('lifeExpectancyDeltaYears', Number(event.target.value))
            }
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-semibold text-slate-700">Description</label>
        <textarea
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          value={form.description}
          onChange={(event) => handleChange('description', event.target.value)}
          placeholder="Explain the routine, triggers, or expectations."
        />
      </div>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <Button className="w-full" type="submit">
        Create branch
      </Button>
    </form>
  );
};

