import type { PropsWithChildren } from 'react';
import clsx from 'clsx';

export const Button = ({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button className={clsx('rounded border px-3 py-1.5 text-sm bg-card hover:bg-muted', className)} {...props} />
);

export const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input className="w-full rounded border px-2 py-1 text-sm" {...props} />
);

export const Textarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea className="w-full rounded border px-2 py-2 text-sm min-h-20" {...props} />
);

export const Select = ({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select className="rounded border px-2 py-1 text-sm" {...props}>{children}</select>
);

export const Card = ({ children, className }: PropsWithChildren<{ className?: string }>) => (
  <div className={clsx('rounded-md border bg-card p-3', className)}>{children}</div>
);
