'use client';

import { useState } from 'react';

import type { Person } from '@lib/models';

import { Button } from '@components/common/Button';

interface PersonFormProps {
  onSubmit: (payload: Omit<Person, 'id'>) => void;
}

const initialState: Omit<Person, 'id'> = {
  name: '',
  birthYear: new Date().getFullYear() - 30,
  expectedDeathYearBase: new Date().getFullYear() + 50,
  sex: 'other',
  notes: '',
};

export const PersonForm = ({ onSubmit }: PersonFormProps) => {
  const [form, setForm] = useState(initialState);
  const [error, setError] = useState<string>();

  const handleChange = <Key extends keyof typeof form>(
    key: Key,
    value: (typeof form)[Key],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError('Name is required.');
      return;
    }

    if (form.birthYear <= 1900) {
      setError('Birth year must be greater than 1900.');
      return;
    }

    if (form.expectedDeathYearBase <= form.birthYear) {
      setError('Life expectancy must be greater than birth year.');
      return;
    }

    setError(undefined);
    onSubmit(form);
    setForm(initialState);
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div>
        <label className="text-sm font-semibold text-slate-700">Full name</label>
        <input
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          value={form.name}
          onChange={(event) => handleChange('name', event.target.value)}
          placeholder="Parent, sibling, child..."
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-semibold text-slate-700">Birth year</label>
          <input
            type="number"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={form.birthYear}
            onChange={(event) => handleChange('birthYear', Number(event.target.value))}
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700">
            Base life expectancy
          </label>
          <input
            type="number"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={form.expectedDeathYearBase}
            onChange={(event) =>
              handleChange('expectedDeathYearBase', Number(event.target.value))
            }
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-semibold text-slate-700">Sex</label>
        <select
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          value={form.sex}
          onChange={(event) =>
            handleChange('sex', event.target.value as Person['sex'])
          }
        >
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other / prefer not to say</option>
        </select>
      </div>
      <div>
        <label className="text-sm font-semibold text-slate-700">Notes</label>
        <textarea
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          value={form.notes}
          onChange={(event) => handleChange('notes', event.target.value)}
          placeholder="Context, motivations, medical reminders..."
        />
      </div>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <Button type="submit" className="w-full">
        Add person
      </Button>
    </form>
  );
};

