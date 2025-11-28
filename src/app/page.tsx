import { PlannerShell } from '@components/PlannerShell';

const requireEnv = (key: string) => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`${key} is missing from environment configuration.`);
  }
  return value;
};

export default function Home() {
  const planName = requireEnv('NEXT_PUBLIC_LIFE_PLAN_NAME');
  const currentYearValue = requireEnv('NEXT_PUBLIC_CURRENT_YEAR');
  const currentYear = Number(currentYearValue);

  if (Number.isNaN(currentYear)) {
    throw new Error('NEXT_PUBLIC_CURRENT_YEAR must be a valid number.');
  }

  return <PlannerShell planName={planName} currentYear={currentYear} />;
}
