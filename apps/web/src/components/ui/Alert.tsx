import React from 'react';

interface AlertProps {
  tone?: 'info' | 'warning' | 'error' | 'success';
  title?: string;
  children: React.ReactNode;
}

export function Alert({ tone = 'info', title, children }: AlertProps) {
  const styles = {
    info: 'border-slate-300 bg-slate-50 text-slate-800',
    warning: 'border-amber-300 bg-amber-50 text-amber-900',
    error: 'border-rose-300 bg-rose-50 text-rose-900',
    success: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  };

  return (
    <div role="alert" className={`rounded-md border p-3 text-sm ${styles[tone]}`}>
      {title && <div className="font-semibold mb-1">{title}</div>}
      <div>{children}</div>
    </div>
  );
}
