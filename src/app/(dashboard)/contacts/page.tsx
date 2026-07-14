import React from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';

export default function ContactsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Contacts</h1>
        <Button asChild>
          <Link href="/contacts/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            New Contact
          </Link>
        </Button>
      </div>
      
      {/* Placeholder for the contact list/table */}
      <div className="p-8 border-2 border-dashed border-gray-700 rounded-lg bg-gray-900/50">
        <p className="text-center text-gray-500">Contact list will be displayed here.</p>
      </div>
    </div>
  );
}
