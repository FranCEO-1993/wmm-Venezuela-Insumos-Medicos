'use client';

import React from 'react';

type FilterOption = {
  value: string;
  label: string;
  icon?: React.ReactNode;
};

interface FilterButtonGroupProps {
  options: FilterOption[];
  selectedValue: string;
  onChange: (value: string) => void;
  className?: string;
}

const FilterButtonGroup: React.FC<FilterButtonGroupProps> = ({
  options,
  selectedValue,
  onChange,
  className = '',
}) => {
  return (
    <div className={`flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 ${className}`}>
      {options.map(({ value, label, icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className={`px-3 py-2 text-xs font-bold rounded-lg transition-all flex-1 flex items-center justify-center gap-1.5 whitespace-nowrap ${
            selectedValue === value
              ? 'bg-white shadow text-teal-600 ring-1 ring-slate-200'
              : 'text-slate-500 hover:bg-white/60'
          }`}
        >
          {icon}
          {label}
        </button>
      ))}
    </div>
  );
};

export default FilterButtonGroup;
