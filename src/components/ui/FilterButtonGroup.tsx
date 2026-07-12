'use client';

interface FilterButtonGroupOption {
  label: string;
  value: string;
}

interface FilterButtonGroupProps {
  options: FilterButtonGroupOption[];
  value: string;
  onChange: (value: string) => void;
}

export default function FilterButtonGroup({ options, value, onChange }: FilterButtonGroupProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-colors ${
            value === opt.value
              ? 'bg-teal-500 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}