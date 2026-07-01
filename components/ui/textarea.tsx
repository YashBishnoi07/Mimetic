'use client';

import { forwardRef, type TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, className = '', id, ...props },
  ref
) {
  return (
    <div className="flex flex-col gap-1.5 h-full">
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        className={`
          w-full flex-1 rounded-lg bg-white border border-gray-300 px-3 py-2 text-sm text-gray-900
          placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50
          focus:border-blue-500/50 resize-none transition-all duration-200
          ${error ? 'border-red-500/50' : ''}
          ${className}
        `}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
});
