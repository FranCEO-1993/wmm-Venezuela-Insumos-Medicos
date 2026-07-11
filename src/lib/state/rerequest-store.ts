import { create } from 'zustand';
import type { SelectedItem } from '../types';

interface ReRequestState {
  itemsToReRequest: SelectedItem[];
  setItemsToReRequest: (items: SelectedItem[]) => void;
  clearItems: () => void;
}

export const useReRequestStore = create<ReRequestState>((set) => ({
  itemsToReRequest: [],
  setItemsToReRequest: (items) => set({ itemsToReRequest: items }),
  clearItems: () => set({ itemsToReRequest: [] }),
}));
