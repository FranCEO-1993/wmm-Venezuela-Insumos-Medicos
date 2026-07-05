'use client';
import { Info, HelpCircle, AlertCircle } from 'lucide-react';

type TooltipStyle = 'info' | 'help' | 'warning';

const Tooltip = ({ text, style = 'info' }: { text: string; style?: TooltipStyle }) => {
  const Icon = style === 'warning' ? AlertCircle : style === 'help' ? HelpCircle : Info;
  const iconColor = style === 'warning' ? 'text-amber-500 hover:text-amber-600' 
    : style === 'help' ? 'text-blue-400 hover:text-blue-500' 
    : 'text-slate-500 hover:text-teal-500';
    
  return (
    <span className="group relative inline-flex items-center ml-1 align-middle">
      <Icon size={14} className={`${iconColor} cursor-help transition-colors shrink-0`} />
      <span className="opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 w-64 bg-slate-900 text-slate-100 text-[11px] leading-relaxed text-left rounded-xl py-3 px-4 absolute z-[100] bottom-full left-1/2 -translate-x-1/2 mb-2.5 pointer-events-none shadow-2xl border border-slate-700 normal-case tracking-normal font-normal">
        {text}
        <svg className="absolute text-slate-900 h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255"><polygon className="fill-current" points="0,0 127.5,127.5 255,0"/></svg>
      </span>
    </span>
  );
};

/** Inline help text below form fields — visible without hover */
export const InlineHelp = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[10px] text-slate-400 mt-1 flex items-start gap-1 leading-relaxed">
    <Info size={10} className="shrink-0 mt-0.5" />
    <span>{children}</span>
  </p>
);

/** Callout box for important contextual guidance */
export const Callout = ({ icon, children, variant = 'info' }: { icon?: React.ReactNode; children: React.ReactNode; variant?: 'info' | 'warning' | 'success' }) => {
  const colors = {
    info: 'bg-blue-50 border-blue-200 text-blue-700',
    warning: 'bg-amber-50 border-amber-200 text-amber-700',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  };
  return (
    <div className={`${colors[variant]} p-3 rounded-xl border flex items-start gap-2 text-xs leading-relaxed`}>
      {icon && <span className="shrink-0 mt-0.5">{icon}</span>}
      <span>{children}</span>
    </div>
  );
};

export default Tooltip;
