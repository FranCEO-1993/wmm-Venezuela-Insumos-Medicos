import { useEffect } from 'react';

// PLACEHOLDER: This hook is a stub to satisfy the build.
export function useTabBadge(count: number, role: string): void {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const suffix = count > 0 ? ` (${count})` : '';
      document.title = `WMM ${role}${suffix}`;
    }
  }, [count, role]);
}