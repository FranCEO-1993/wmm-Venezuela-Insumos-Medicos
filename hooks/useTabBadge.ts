'use client';

import { useEffect, useRef } from 'react';

/**
 * Sets the document title with an optional unread-count badge prefix.
 * The original title is restored when count is 0 or the component unmounts.
 *
 * @param count - number of pending actions (0 clears the badge)
 * @param label - descriptor like "SOS", "Zelle", used only for debugging
 */
export function useTabBadge(count: number, label: string): void {
  const baseRef = useRef<string | null>(null);

  useEffect(() => {
    // Capture the original title once.
    if (baseRef.current === null) {
      baseRef.current = document.title;
    }
    const base = baseRef.current;

    if (count > 0) {
      document.title = `(${count}) ${base}`;
    } else {
      document.title = base;
    }

    return () => {
      document.title = base;
    };
  }, [count, label]);
}
