'use client';
import { useState } from 'react';
import { ListTodo, Store, Bolt } from 'lucide-react';
import type { ViewProps } from '@/lib/types';
import MissionDashboard from './admin/MissionDashboard';
import SupplierList from './admin/SupplierList';
import QuickRequestManager from './admin/QuickRequestManager';

type AdminTab = 'missions' | 'suppliers' | 'quick-requests';

const AdminView = ({ showToast }: ViewProps) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('missions');

  const tabButtonClass = (tabName: AdminTab) =>
    `flex-1 py-3 px-2 text-center font-bold text-sm transition-all flex items-center justify-center gap-2 border-b-4 ${
      activeTab === tabName
        ? 'text-teal-600 border-teal-500'
        : 'text-slate-400 border-transparent hover:bg-slate-50 hover:text-slate-600'
    }`;

  return (
    <div className="flex flex-col h-full">
      <div className="shrink-0 bg-white border-b border-slate-200">
        <div className="flex">
          <button onClick={() => setActiveTab('missions')} className={tabButtonClass('missions')}>
            <ListTodo size={16} /> Misiones
          </button>
          <button onClick={() => setActiveTab('suppliers')} className={tabButtonClass('suppliers')}>
            <Store size={16} /> Proveedores
          </button>
          <button onClick={() => setActiveTab('quick-requests')} className={tabButtonClass('quick-requests')}>
            <Bolt size={16} /> Solicitudes
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'missions' && <MissionDashboard showToast={showToast} />}
        {activeTab === 'suppliers' && <SupplierList showToast={showToast} />}
        {activeTab === 'quick-requests' && <QuickRequestManager showToast={showToast} />}
      </div>
    </div>
  );
};

export default AdminView;
