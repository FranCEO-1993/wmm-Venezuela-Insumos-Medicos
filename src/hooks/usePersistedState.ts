import { useState, useEffect } from 'react';

/**
 * Persisted state hook with proper string handling.
 * Uses JSON.parse/stringify for consistency, handles legacy plain strings.
 */
export function usePersistedString(key: string, initialValue: string): [string, (value: string) => void] {
  const [value, setValue] = useState<string>(initialValue);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          // Try to parse as JSON first (handles strings stored with JSON.stringify)
          const parsed = JSON.parse(stored);
          // Only use parsed value if it's a string
          if (typeof parsed === 'string') {
            setValue(parsed);
          } else {
            // Fallback: use stored value directly if it's not a string after parsing
            setValue(stored);
          }
        } catch {
          // If JSON.parse fails, use stored value as-is (legacy plain string)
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