'use client';

import { type InputHTMLAttributes } from 'react';

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  displayValue?: string;
}

export function Slider({ label, displayValue, className = '', ...props }: SliderProps) {
  return (
    <div className="flex flex-col gap-2">
      {(label || displayValue) && (
        <div className="flex items-center justify-between">
          {label && <span className="text-xs text-slate-400">{label}</span>}
          {displayValue && <span className="text-xs text-slate-300 font-mono">{displayValue}</span>}
        </div>
      )}
      <input
        type="range"
        className={`w-full h-1.5 rounded-full bg-white/10 appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-3.5
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-500
          [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(139,92,246,0.6)]
          [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-125
          ${className}`}
        {...props}
      />
    </div>
  );
}
