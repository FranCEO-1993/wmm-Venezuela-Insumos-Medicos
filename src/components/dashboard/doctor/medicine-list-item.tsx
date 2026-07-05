'use client';
import { memo } from 'react';
import type { Medicine } from '@/lib/actions/medicine-actions';

interface MedicineListItemProps {
  med: Medicine;
  isSelected: boolean;
  onSelect: (medicine: Medicine, isSelected: boolean) => void;
}

const MedicineListItem = memo(function MedicineListItem({ med, isSelected, onSelect }: MedicineListItemProps) {
  return (
    <label className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${isSelected ? 'bg-teal-50' : 'hover:bg-slate-50'}`}>
      <input
        type="checkbox"
        checked={isSelected}
        onChange={(e) => onSelect(med, e.target.checked)}
        className="rounded border-slate-400 text-teal-600 focus:ring-teal-500"
      />
      <span className="flex-1 text-sm text-slate-700">
        {med.nombre_generico}
        {med.presentacion ? <span className="text-slate-400"> ({med.presentacion})</span> : ''}
      </span>
    </label>
  );
});

export default MedicineListItem;
