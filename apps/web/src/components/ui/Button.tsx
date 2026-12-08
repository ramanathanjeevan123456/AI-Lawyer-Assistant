import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const styles = {
    primary: 'bg-slate-900 text-white hover:bg-slate-800 focus:ring-slate-700',
    secondary: 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 focus:ring-slate-400',
    danger: 'bg-rose-700 text-white hover:bg-rose-800 focus:ring-rose-500',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    >
      {loading ? 'Processing...' : children}
    </button>
  );
}
