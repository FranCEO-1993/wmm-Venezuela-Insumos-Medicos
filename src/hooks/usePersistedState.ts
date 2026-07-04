import { useState, useEffect } from 'react';

// PLACEHOLDER: This hook is a stub to satisfy the build.
export function usePersistedString(key: string, initialValue: string): [string, (value: string) => void] {
  const [value, setValue] = useState<string>(initialValue);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          setValue(JSON.parse(stored));
        } catch {
          setValue(stored);
        }
      }
    }
  }, [key]);

  const setter = (newValue: string) => {
    setValue(newValue);
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(newValue));
    }
  };

  return [value, setter];
}

// Alias for compatibility with AdminView
export const usePersistedState = usePersistedString;