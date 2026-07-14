import { useState, useEffect } from 'react';
import { useDebouncedCallback } from 'use-debounce';

/**
 * Debounced value hook using the use-debounce library.
 * Returns the debounced version of the input value.
 * This properly uses the installed library instead of a custom implementation.
 */
export function useDebouncedValue<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  // Use the library's useDebouncedCallback for proper debouncing
  const debouncedSetValue = useDebouncedCallback(
    (val: T) => setDebouncedValue(val),
    delay
  );

  useEffect(() => {
    debouncedSetValue(value);
  }, [value, debouncedSetValue]);

  return debouncedValue;
}