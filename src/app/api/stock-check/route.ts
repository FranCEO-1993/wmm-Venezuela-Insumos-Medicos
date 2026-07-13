import { NextResponse } from 'next/server';
import { SUPPLIERS } from '@/lib/suppliers';
import type { Supplier } from '@/lib/types';

export async function POST(request: Request) {
  const { medicineName } = await request.json();

  if (!medicineName) {
    return NextResponse.json({ error: 'Medicine name is required' }, { status: 400 });
  }

  // In a real application, you would query a database of medicine inventory.
  // For this demo, we'll return a list of verified suppliers who are open 24h,
  // as they are the most likely to have emergency stock.
  const likelySuppliers = SUPPLIERS.filter(
    (supplier) => supplier.is_verified && supplier.hours === '24h'
  );

  // Add a random delay to simulate a real API call
  await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 800));

  return NextResponse.json({
    suppliers: likelySuppliers,
    medicineName,
  });
}
