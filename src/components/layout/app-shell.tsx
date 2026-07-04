import React from 'react';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <header className="border-b border-gray-700 p-4">
        <h1 className="text-xl font-bold">Big Wave</h1>
      </header>
      <main className="p-4">{children}</main>
    </div>
  );
}
