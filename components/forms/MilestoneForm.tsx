'use client';

import { useMemo, useState } from 'react';

import type { Branch, Milestone, Person } from '@lib/models';

import { Button } from '@components/common/Button';

interface MilestoneFormProps {
  people: Person[];
  branches: Branch[];
  onSubmit: (payload: Omit<Milestone, 'id'>) => void;
}

const DEFAULT_FORM = {
  personId: '',
  branchId: '',
  label: '',
  age: 40,
  type: 'neutral' as Milestone['type'],
  notes: '',
};

export const MilestoneForm = ({
  people,
  branches,
  onSubmit,
}: MilestoneFormProps) => {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [error, setError] = useState<string>();

  const personBranches = useMemo(
    () => branches.filter((branch) => branch.personId === form.personId),
    [branches, form.personId],
  );

  const selectedPerson = people.find((person) => person.id === form.personId);

  const handleChange = <Key extends keyof typeof form>(
    key: Key,
    value: (typeof form)[Key],
  ) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'personId') {
        next.branchId = '';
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
    const branch = personBranches.find(
      (candidate) => candidate.id === form.branchId,
    );
    if (!branch) {
      setError('Select a branch.');
      return;
    }
    if (!form.label.trim()) {
      setError('Label is required.');
      return;
    }
    if (form.age < branch.fromAge) {
      setError(`Age must be at least ${branch.fromAge}.`);
      return;
    }
    const maxAge = branch.expectedDeathYear - (selectedPerson?.birthYear ?? 0);
    if (form.age > maxAge) {
      setError(`Age must be less than ${Math.floor(maxAge)}.`);
      return;
    }

    setError(undefined);
    onSubmit({
      personId: selectedPerson.id,
      branchId: branch.id,
      label: form.label,
      age: form.age,
      type: form.type,
      notes: form.notes,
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
        <label className="text-sm font-semibold text-slate-700">Branch</label>
        <select
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          value={form.branchId}
          onChange={(event) => handleChange('branchId', event.target.value)}
          disabled={!selectedPerson}
        >
          <option value="">Select branch</option>
          {personBranches.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-sm font-semibold text-slate-700">Milestone</label>
        <input
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          value={form.label}
          onChange={(event) => handleChange('label', event.target.value)}
          placeholder="Stroke, promotion, rehab..."
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-semibold text-slate-700">Age</label>
          <input
            type="number"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={form.age}
            onChange={(event) => handleChange('age', Number(event.target.value))}
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700">Type</label>
          <select
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={form.type}
            onChange={(event) =>
              handleChange('type', event.target.value as Milestone['type'])
            }
          >
            <option value="positive">Positive</option>
            <option value="negative">Negative</option>
            <option value="neutral">Neutral</option>
          </select>
        </div>
      </div>
      <div>
        <label className="text-sm font-semibold text-slate-700">Notes</label>
        <textarea
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          value={form.notes}
          onChange={(event) => handleChange('notes', event.target.value)}
        />
      </div>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <Button className="w-full" type="submit">
        Add milestone
      </Button>
    </form>
  );
};

