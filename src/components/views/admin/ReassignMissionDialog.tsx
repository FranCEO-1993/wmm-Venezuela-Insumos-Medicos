'use client';

import React, { useState, useTransition } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getAvailableAngels, reassignMission } from '@/lib/actions/mission-admin-actions';
import { User, Loader2 } from 'lucide-react';

interface ReassignMissionDialogProps {
  missionId: string;
  currentAngelName: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSuccess: (message: string) => void;
}

type Angel = {
  id: string;
  name: string;
};

export function ReassignMissionDialog({
  missionId,
  currentAngelName,
  isOpen,
  onOpenChange,
  onSuccess,
}: ReassignMissionDialogProps) {
  const [isPending, startTransition] = useTransition();
  const [angels, setAngels] = useState<Angel[]>([]);
  const [selectedAngelId, setSelectedAngelId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      startTransition(async () => {
        const availableAngels = await getAvailableAngels();
        // Filter out the current angel from the list
        setAngels(availableAngels.filter(a => a.name !== currentAngelName));
      });
    }
  }, [isOpen, currentAngelName]);

  const handleReassign = async () => {
    if (!selectedAngelId) {
      setError('Por favor, selecciona un Ángel.');
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await reassignMission(missionId, selectedAngelId);
      if (result.success) {
        onSuccess(result.message);
        onOpenChange(false);
      } else {
        setError(result.message);
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-white">
        <DialogHeader>
          <DialogTitle>Reasignar Misión</DialogTitle>
          <p className="text-sm text-slate-500">
            Misión actualmente asignada a <span className="font-bold">{currentAngelName}</span>.
          </p>
        </DialogHeader>
        <div className="py-4">
          <h4 className="text-sm font-bold text-slate-700 mb-2">Ángeles Disponibles</h4>
          <div className="space-y-2 max-h-60 overflow-y-auto border border-slate-200 rounded-lg p-2">
            {angels.length > 0 ? (
              angels.map(angel => (
                <button
                  key={angel.id}
                  onClick={() => setSelectedAngelId(angel.id)}
                  className={`w-full text-left p-2 rounded-md flex items-center gap-2 transition-colors ${
                    selectedAngelId === angel.id
                      ? 'bg-teal-100 border-teal-300'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                  }`}
                >
                  <User size={16} className="text-slate-500" />
                  <span className="font-medium text-slate-800">{angel.name}</span>
                </button>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-4">No hay otros Ángeles disponibles.</p>
            )}
          </div>
        </div>
        {error && <p className="text-sm text-red-500 text-center">{error}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
            Cancelar
          </Button>
          <Button onClick={handleReassign} disabled={!selectedAngelId || isPending}>
            {isPending ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
            Reasignar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
