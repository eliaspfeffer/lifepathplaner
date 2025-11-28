import { ComponentProps } from 'react';

export const Card = ({
  className = '',
  ...rest
}: ComponentProps<'div'>) => (
  <div
    className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}
    {...rest}
  />
);

