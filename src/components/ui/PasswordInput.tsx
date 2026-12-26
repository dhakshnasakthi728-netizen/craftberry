import { useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from './FormFields';

type PasswordInputProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: string;
  showLabel?: string;
  hideLabel?: string;
};

/** Password field with an accessible, non-submitting show/hide toggle. */
export function PasswordInput({
  className = '',
  showLabel = 'Show password',
  hideLabel = 'Hide password',
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input {...props} type={visible ? 'text' : 'password'} className={`pr-12 ${className}`} />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? hideLabel : showLabel}
        aria-pressed={visible}
        title={visible ? hideLabel : showLabel}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-2xl text-cocoa-500 transition hover:text-berry-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-berry-300 dark:text-cream-300 dark:hover:text-berry-400"
      >
        {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
