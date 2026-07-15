'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CopyButtonProps extends React.HTMLAttributes<HTMLButtonElement> {
  textToCopy: string;
  children?: React.ReactNode;
}

export default function CopyButton({ textToCopy, children, className, ...props }: CopyButtonProps) {
  const [hasCopied, setHasCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(textToCopy);
    setHasCopied(true);
    setTimeout(() => {
      setHasCopied(false);
    }, 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className={cn(
        'flex-1 bg-slate-50 border border-slate-200 py-3 rounded-xl font-mono text-slate-600 flex justify-center items-center gap-2 hover:bg-slate-100 transition-colors',
        className
      )}
      {...props}
    >
      {hasCopied ? (
        <Check size={18} className="text-emerald-500" />
      ) : (
        children || <Copy size={18} />
      )}
      {!children && (hasCopied ? 'Copiado' : 'Copiar Dir.')}
    </button>
  );
}
