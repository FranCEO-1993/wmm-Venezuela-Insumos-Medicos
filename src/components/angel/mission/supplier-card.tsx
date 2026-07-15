"use client";
import { memo, useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import type { MissionItem, Supplier } from '@/lib/types';
import { reportStockForSupplier } from '@/app/actions';

interface SupplierCardProps {
  missionId: string;
  missionItems: MissionItem[];
  supplier: Omit<Supplier, "is_stale">;
  angelName: string;
}

const SupplierCard = memo(function SupplierCard({ missionId, missionItems, supplier, angelName }: SupplierCardProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitted || isPending) return;

    startTransition(async () => {
      const itemNames = missionItems.map(item => item.name);
      await reportStockForSupplier(missionId, angelName, supplier.name, itemNames);
      setIsSubmitted(true);
    });
  };

  return (
    <div className="mt-2 p-4 bg-slate-50 rounded-lg border">
      <p className="font-bold text-gray-800">{supplier.name}</p>
      <p className="text-sm text-gray-600">{supplier.address}</p>
      <p className="text-sm text-gray-600 mt-1">{supplier.phone || 'No disponible'}</p>
      <form onSubmit={handleSubmit}>
        <Button
          type="submit"
          variant="outline"
          className="mt-2 text-xs"
          disabled={isPending || isSubmitted}
        >
          {isSubmitted ? 'Reportado' : (isPending ? 'Reportando...' : 'Reportar Sin Stock')}
        </Button>
      </form>
    </div>
  );
});

export default SupplierCard;
