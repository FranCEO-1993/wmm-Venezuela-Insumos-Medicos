'use client';
import { Info } from 'lucide-react';

const Tooltip = ({ text }: { text: string }) => (
  <span className="group relative inline-block ml-2 align-middle">
    <Info size={14} className="text-slate-500 hover:text-blue-400 cursor-help transition-colors inline" />
    <span className="opacity-0 w-56 bg-slate-800 text-slate-200 text-[10px] text-center rounded-lg py-2 px-3 absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 pointer-events-none group-hover:opacity-100 transition-opacity shadow-xl border border-slate-600 block normal-case tracking-normal font-normal">
      {text}
      <svg className="absolute text-slate-800 h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255"><polygon className="fill-current" points="0,0 127.5,127.5 255,0"/></svg>
    </span>
  </span>
);

export default Tooltip;
