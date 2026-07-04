'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn'; // Assuming a utility for class names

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
    <aside className="w-64 flex-shrink-0 bg-gray-800 p-4">
      <div className="flex items-center mb-8">
        <h1 className="text-2xl font-bold">Big Wave</h1>
      </div>
      <nav className="space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'block p-2 rounded',
              pathname === item.href ? 'bg-blue-600' : 'hover:bg-gray-700'
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
