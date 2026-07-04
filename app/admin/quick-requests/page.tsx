// app/admin/quick-requests/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

interface QuickRequestItem {
  id: number;
  medicine_id: number;
  medicine_name: string;
  display_order: number;
}

export default function QuickRequestsAdmin() {
  const [items, setItems] = useState<QuickRequestItem[]>([]);
  const [newItem, setNewItem] = useState({ medicine_id: 0, medicine_name: '', display_order: 0 });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    const { data, error } = await supabase.from('quick_request_items').select('*').order('display_order');
    if (error) console.error('Error fetching quick request items:', error);
    else setItems(data as QuickRequestItem[]);
  };

  const handleCreate = async () => {
    const { error } = await supabase.from('quick_request_items').insert([newItem]);
    if (error) console.error('Error creating item:', error);
    else {
      fetchItems();
      setNewItem({ medicine_id: 0, medicine_name: '', display_order: 0 });
    }
  };

  const handleDelete = async (id: number) => {
    const { error } = await supabase.from('quick_request_items').delete().eq('id', id);
    if (error) console.error('Error deleting item:', error);
    else fetchItems();
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Manage Quick Request Items</h1>
      
      <div className="mb-4">
        <h2 className="text-xl font-bold mb-2">Add New Item</h2>
        <input
          type="number"
          placeholder="Medicine ID"
          value={newItem.medicine_id}
          onChange={(e) => setNewItem({ ...newItem, medicine_id: parseInt(e.target.value) })}
          className="border p-2 mr-2"
        />
        <input
          type="text"
          placeholder="Medicine Name"
          value={newItem.medicine_name}
          onChange={(e) => setNewItem({ ...newItem, medicine_name: e.target.value })}
          className="border p-2 mr-2"
        />
        <input
          type="number"
          placeholder="Display Order"
          value={newItem.display_order}
          onChange={(e) => setNewItem({ ...newItem, display_order: parseInt(e.target.value) })}
          className="border p-2 mr-2"
        />
        <button onClick={handleCreate} className="bg-blue-500 text-white p-2 rounded">Add Item</button>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-2">Current Items</h2>
        <ul>
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between border-b p-2">
              <span>{item.medicine_name} (Order: {item.display_order})</span>
              <button onClick={() => handleDelete(item.id)} className="bg-red-500 text-white p-1 rounded">Delete</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
