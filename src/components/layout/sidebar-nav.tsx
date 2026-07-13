'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/contacts', label: 'Contacts' },
  { href: '/inventory', label: 'Inventory' },
  { href: '/deals', label: 'Deals' },
]

export function SidebarNav() {
  const pathname = usePathname()

  return (
    <nav className="space-y-2">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            'block p-2 rounded transition-colors',
            pathname === item.href
              ? 'bg-teal-500/10 text-teal-400'
              : 'hover:bg-white/5 text-gray-400 hover:text-white',
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
