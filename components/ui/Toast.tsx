'use client';
import { useEffect } from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';
import type { ToastType } from '@/lib/types';

interface ToastProps {
  message: string;
  type?: ToastType;
  onClose: () => void;
}

const Toast = ({ message, type, onClose }: ToastProps) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const colors = type === 'success'
    ? 'bg-emerald-500 border-emerald-400 text-slate-950'
    : type === 'error'
    ? 'bg-red-600 border-red-500 text-white'
    : 'bg-blue-500 border-blue-400 text-white';

  return (
    <div className={`fixed top-20 left-1/2 -translate-x-1/2 z-[100] px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 ${colors}`}>
      {type === 'success' ? <CheckCircle size={20}/> : <AlertTriangle size={20}/>}
      <p className="font-bold text-sm">{message}</p>
    </div>
  );
};

export default Toast;
