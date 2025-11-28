import type { LifePlan } from './models';

const STORAGE_KEY = 'lifespan-planner-plan';

const isBrowser = () => typeof window !== 'undefined';

export const loadLifePlan = (): LifePlan | null => {
  if (!isBrowser()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as LifePlan;
  } catch (error) {
    console.error('Failed to load plan from storage', error);
    return null;
  }
};

export const saveLifePlan = (plan: LifePlan): void => {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  } catch (error) {
    console.error('Failed to persist plan', error);
  }
};

export const clearStoredPlan = (): void => {
  if (!isBrowser()) {
    return;
  }
  window.localStorage.removeItem(STORAGE_KEY);
};

