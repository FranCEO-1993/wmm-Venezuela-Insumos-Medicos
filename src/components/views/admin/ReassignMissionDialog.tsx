'use client';

import React, { useState, useTransition } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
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
      // Placeholder: in production this would fetch available angels from DB
      setAngels([
        { id: 'angel-1', name: 'Ángel de Prueba' },
        { id: 'angel-2', name: 'Voluntario 2' },
      ].filter(a => a.name !== currentAngelName));
    }
  }, [isOpen, currentAngelName]);

  const handleReassign = () => {
    if (!selectedAngelId) {
      setError('Selecciona un ángel para reasignar');
      return;
    }
    onSuccess(`Misión reasignada exitosamente`);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reasignar Misión</DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          <p className="text-sm text-slate-500 mb-4">
            Ángel actual: <strong>{currentAngelName}</strong>
          </p>
          
          {error && (
            <p className="text-sm text-red-600 mb-3 bg-red-50 p-2 rounded-lg">{error}</p>
          )}

          {isPending ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="animate-spin text-teal-500" size={24} />
            </div>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {angels.length === 0 && (
                <p className="text-sm text-slate-400 text-center py-4">No hay otros ángeles disponibles.</p>
              )}
              {angels.map(angel => (
                <button
                  key={angel.id}
                  onClick={() => setSelectedAngelId(angel.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-center gap-3 ${
                    selectedAngelId === angel.id
                      ? 'border-teal-300 bg-teal-50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <User size={16} className="text-slate-400" />
                  <span className="text-sm font-medium text-slate-800">{angel.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleReassign} disabled={!selectedAngelId || isPending}>
            {isPending ? 'Reasignando...' : 'Reasignar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
