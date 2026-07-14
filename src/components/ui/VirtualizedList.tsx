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

  const visibleRange = useMemo(() => {
    let startIndex = 0;
    let endIndex = items.length - 1;

    for(let i = 0; i < items.length; i++) {
        if (itemOffsets[i] + getHeight(i) > scrollTop) {
            startIndex = i;
            break;
        }
    }

    for(let i = startIndex; i < items.length; i++) {
        if (itemOffsets[i] > scrollTop + containerHeight) {
            endIndex = i;
            break;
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