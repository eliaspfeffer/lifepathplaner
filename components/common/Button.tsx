'use client';

import { ComponentProps } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
  isLoading?: boolean;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-slate-900 text-white hover:bg-slate-800 focus-visible:ring-slate-900',
  secondary:
    'bg-slate-100 text-slate-900 hover:bg-slate-200 focus-visible:ring-slate-300',
  ghost:
    'bg-transparent text-slate-700 hover:bg-slate-100 focus-visible:ring-slate-200',
};

export const Button = ({
  variant = 'primary',
  isLoading,
  children,
  className = '',
  disabled,
  ...rest
}: ButtonProps) => (
  <button
    className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition ${VARIANT_STYLES[variant]} ${className}`}
    disabled={disabled || isLoading}
    {...rest}
  >
    {isLoading && (
      <span className="mr-2 h-2 w-2 animate-pulse rounded-full bg-white" />
    )}
    {children}
  </button>
);

