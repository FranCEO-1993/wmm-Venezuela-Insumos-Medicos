'use client';
import { Send, type LucideIcon } from 'lucide-react';
import { generateWaLink } from '@/lib/utils';

interface WaButtonProps {
  phone: string;
  message: string;
  label: string;
  icon?: LucideIcon;
  className?: string;
}

const WaButton = ({ phone, message, label, icon: Icon = Send, className }: WaButtonProps) => (
  <a href={generateWaLink(phone, message)} target="_blank" rel="noopener noreferrer" className={`flex items-center justify-center gap-2 font-bold transition-all ${className}`}>
    <Icon size={16} /> {label}
  </a>
);

export default WaButton;
