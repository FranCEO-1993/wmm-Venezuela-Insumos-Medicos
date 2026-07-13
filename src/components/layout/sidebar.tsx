import React from 'react'
import { BrokerageDisplay } from './brokerage-display'
import { SidebarNav } from './sidebar-nav'

export function Sidebar() {
  return (
    <aside className="w-64 flex-shrink-0 bg-[#0f172a] p-4 border-r border-white/10">
      <BrokerageDisplay />
      <SidebarNav />
    </aside>
  )
}
