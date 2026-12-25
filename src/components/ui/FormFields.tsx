import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react';

export function Field({
  label,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="field-label">
        {label} {required && <span className="text-berry-500">*</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-cocoa-400">{hint}</p>}
      {error && <p className="mt-1 text-xs font-semibold text-rose-600">{error}</p>}
    </div>
  );
}

export function Input({ error, className = '', ...props }: InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return <input className={`field-input ${error ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : ''} ${className}`} {...props} />;
}

export function Select({ error, className = '', children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { error?: string }) {
  return (
    <select className={`field-input ${error ? 'border-rose-300' : ''} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Textarea({ error, className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }) {
  return <textarea className={`field-input min-h-[110px] resize-y ${error ? 'border-rose-300' : ''} ${className}`} {...props} />;
}
