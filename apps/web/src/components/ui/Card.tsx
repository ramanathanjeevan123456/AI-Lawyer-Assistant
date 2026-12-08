import React from 'react';

export function Card({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      {title && <h2 className="mb-3 text-base font-semibold text-slate-900">{title}</h2>}
      {children}
    </section>
  );
}

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: 'neutral' | 'verified' | 'ai' | 'simulation';
  children: React.ReactNode;
}) {
  const styles = {
    neutral: 'bg-slate-100 text-slate-800',
    verified: 'bg-emerald-100 text-emerald-800',
    ai: 'bg-indigo-100 text-indigo-800',
    simulation: 'bg-amber-100 text-amber-900',
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[tone]}`}>
      {children}
    </span>
  );
}
