'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * A drop-in replacement for useState that persists the value to localStorage.
 * Works identically to useState(initialValue) but survives page reloads.
 * SSR-safe: never reads localStorage during server rendering.
 *
 * @param key - localStorage key
 * @param initialValue - fallback when nothing is stored (or during SSR)
 */
export function usePersistedState<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(initialValue);

  // Hydrate from localStorage on mount (safe for SSR).
  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) {
        setState(JSON.parse(stored) as T);
      }
    } catch {
      // Ignore corrupt/missing data — use initialValue.
    }
  }, [key]);

  const setAndPersist = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState((prev) => {
        const next = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // localStorage full or unavailable — silently degrade.
        }
        return next;
      });
    },
    [key],
  );

  return [state, setAndPersist];
}

/**
 * Convenience variant for string-only values (no JSON.stringify round-trip).
 * Works with phone numbers, names, etc.
 */
export function usePersistedString(
  key: string,
  initialValue: string,
): [string, (value: string | ((prev: string) => string)) => void] {
  const [state, setState] = useState<string>(initialValue);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) {
        setState(stored);
      }
    } catch {
      // ignore
    }
  }, [key]);

  const setAndPersist = useCallback(
    (value: string | ((prev: string) => string)) => {
      setState((prev) => {
        const next = typeof value === 'function' ? (value as (prev: string) => string)(prev) : value;
        try {
          localStorage.setItem(key, next);
        } catch {
          // degrade
        }
        return next;
      });
    },
    [key],
  );

  return [state, setAndPersist];
}
