'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

// Define navigation items
const navItems = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/contacts', label: 'Contacts' },
  { href: '/inventory', label: 'Inventory' },
  { href: '/deals', label: 'Deals' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 flex-shrink-0 bg-[#0f172a] p-4 border-r border-white/10">
      <div className="flex items-center mb-8 h-12">
        {/* Logo or placeholder can go here */}
      </div>
      <nav className="space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'block p-2 rounded transition-colors',
              pathname === item.href
                ? 'bg-teal-500/10 text-teal-400'
                : 'hover:bg-white/5 text-gray-400 hover:text-white'
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
