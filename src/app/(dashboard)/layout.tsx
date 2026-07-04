import React from 'react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

/**
 * Main layout for the authenticated sections of the application.
 * Includes the primary sidebar navigation and a main content area.
 */
export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* Static Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-gray-800 p-4">
        <div className="flex items-center mb-8">
          <h1 className="text-2xl font-bold">Big Wave</h1>
        </div>
        <nav className="space-y-2">
          {/* Navigation links will be added here */}
          <a href="/dashboard" className="block p-2 rounded hover:bg-gray-700">Dashboard</a>
          <a href="/contacts" className="block p-2 rounded hover:bg-gray-700">Contacts</a>
          <a href="/inventory" className="block p-2 rounded hover:bg-gray-700">Inventory</a>
          <a href="/deals" className="block p-2 rounded hover:bg-gray-700">Deals</a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  );
}
