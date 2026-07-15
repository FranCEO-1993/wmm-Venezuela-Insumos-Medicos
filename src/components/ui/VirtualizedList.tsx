'use client';

import { useRef, useState, useMemo, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface VirtualizedListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  /** Either provide getItemHeight or itemHeight (constant height). */
  getItemHeight?: (index: number) => number;
  itemHeight?: number;
  containerHeight: number;
  overscan?: number;
  className?: string;
  itemKey: (item: T) => string;
}

export function VirtualizedList<T>({
  items,
  renderItem,
  getItemHeight,
  itemHeight,
  containerHeight,
  overscan = 5,
  className,
  itemKey,
}: VirtualizedListProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const getHeight = useMemo(() => {
    const fn = getItemHeight ?? ((_: number) => itemHeight ?? 44);
    return fn;
  }, [getItemHeight, itemHeight]);

  const { itemOffsets, totalHeight } = useMemo(() => {
    let total = 0;
    const offsets = items.map((_, index) => {
      const height = getHeight(index);
      const offset = total;
      total += height;
      return offset;
    });
    return { itemOffsets: offsets, totalHeight: total };
  }, [items, getHeight]);

  /**
   * Binary search to find the visible range — O(log n) instead of O(n).
   * Finds the first index whose item offset + height > scrollTop,
   * and the last index whose offset < scrollTop + containerHeight.
   */
  const visibleRange = useMemo(() => {
    if (!items.length) return { startIndex: 0, endIndex: -1 };

    const offsets = itemOffsets;
    const bottom = scrollTop + containerHeight;

    // Binary search for startIndex: first item where offset + height > scrollTop
    let lo = 0;
    let hi = items.length - 1;
    let startIndex = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >>> 1;
      if (offsets[mid] + getHeight(mid) > scrollTop) {
        startIndex = mid;
        hi = mid - 1;
      } else {
        lo = mid + 1;
      }
    }

    // Binary search for endIndex: last item where offset < bottom
    lo = startIndex;
    hi = items.length - 1;
    let endIndex = items.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >>> 1;
      if (offsets[mid] < bottom) {
        endIndex = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }

    startIndex = Math.max(0, startIndex - overscan);
    endIndex = Math.min(items.length - 1, endIndex + overscan);

    return { startIndex, endIndex };
  }, [scrollTop, containerHeight, items.length, overscan, itemOffsets, getHeight]);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const visibleItems = useMemo(() => {
    return items.slice(visibleRange.startIndex, visibleRange.endIndex + 1);
  }, [items, visibleRange]);

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{ height: containerHeight, overflow: 'auto' }}
      className={cn('relative', className)}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        {visibleItems.map((item, i) => {
            const index = visibleRange.startIndex + i;
            const offsetY = itemOffsets[index];
            const height = getHeight(index);
            return (
                <div
                key={itemKey(item)}
                style={{
                    transform: `translateY(${offsetY}px)`,
                    height: height,
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                }}
                >
                {renderItem(item, index)}
                </div>
            )
        })}
      </div>
    </div>
  );
}
