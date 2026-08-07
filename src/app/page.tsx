import { PlannerShell } from '@components/PlannerShell';

const DEFAULT_PLAN_NAME = 'Life Path Planner';

const getConfiguredCurrentYear = () => {
  const currentYearValue = process.env.NEXT_PUBLIC_CURRENT_YEAR;
  if (!currentYearValue) {
    return new Date().getFullYear();
  }

  const currentYear = Number(currentYearValue);
  if (Number.isNaN(currentYear)) {
    throw new Error('NEXT_PUBLIC_CURRENT_YEAR must be a valid number.');
  }

  return currentYear;
};

export default function Home() {
  const planName = process.env.NEXT_PUBLIC_LIFE_PLAN_NAME ?? DEFAULT_PLAN_NAME;
  const currentYear = getConfiguredCurrentYear();

  return <PlannerShell planName={planName} currentYear={currentYear} />;
}
