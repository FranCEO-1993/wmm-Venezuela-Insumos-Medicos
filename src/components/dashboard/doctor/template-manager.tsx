'use client';

import { useState, useEffect } from 'react';
import { BookMarked, Trash2, Loader2 } from 'lucide-react';
import { MissionTemplate, createTemplate, getTemplates, deleteTemplate } from '@/lib/actions/doctor-actions';
import { SelectedItem } from './medicine-picker';

interface TemplateManagerProps {
  selectedItems: SelectedItem[];
  onLoadTemplate: (items: SelectedItem[]) => void;
}

export default function TemplateManager({ selectedItems, onLoadTemplate }: TemplateManagerProps) {
  const [templates, setTemplates] = useState<MissionTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [templateName, setTemplateName] = useState('');

  useEffect(() => {
    getTemplates().then(result => {
      if (result.success) {
        setTemplates(result.data || []);
      }
      setIsLoading(false);
    });
  }, []);

  const handleSaveTemplate = async () => {
    if (!templateName || selectedItems.length === 0) return;
    setIsSaving(true);
    const newTemplate = { name: templateName, items: selectedItems.map(i => ({...i, id: parseInt(i.id)})) };
    const result = await createTemplate(newTemplate);
    if (result.success && result.data) {
      setTemplates([...templates, result.data]);
      setTemplateName('');
    }
    setIsSaving(false);
  };

  const handleDeleteTemplate = async (id: number) => {
    const result = await deleteTemplate(id);
    if (result.success) {
      setTemplates(templates.filter(t => t.id !== id));
    }
  };

  return (
    <div className="mt-4">
      <p className="text-[10px] text-slate-400 uppercase font-bold mb-2 tracking-widest">Plantillas</p>
      <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-3">
        {isLoading ? (
          <div className="flex justify-center items-center py-4">
            <Loader2 className="animate-spin text-slate-400" />
          </div>
        ) : (
          <div>
            {templates.map(template => (
              <div key={template.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50">
                <button onClick={() => onLoadTemplate(template.items.map(i => ({...i, id: i.id.toString()})))} className="flex-1 text-left text-sm text-slate-800 font-medium">
                  {template.name}
                </button>
                <button onClick={() => handleDeleteTemplate(template.id!)} className="text-slate-400 hover:text-red-500">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {templates.length === 0 && <p className="text-sm text-slate-400 text-center py-2">No hay plantillas guardadas.</p>}
          </div>
        )}
        <div className="flex gap-2 pt-3 border-t border-slate-200">
          <input
            type="text"
            placeholder="Nombre de la plantilla"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            className="flex-grow bg-slate-100 border border-slate-300 rounded-lg px-3 py-2 text-sm"
            disabled={isSaving}
          />
          <button
            onClick={handleSaveTemplate}
            className="bg-teal-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-bold disabled:bg-slate-300"
            disabled={isSaving || !templateName || selectedItems.length === 0}
          >
            {isSaving ? <Loader2 className="animate-spin" size={16} /> : <BookMarked size={16} />}
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}
