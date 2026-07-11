import { NextResponse } from 'next/server';
import { SUPPLIERS } from '@/lib/suppliers';

export async function GET() {
  const sortedSuppliers = [...SUPPLIERS].sort((a, b) => a.name.localeCompare(b.name));
  return NextResponse.json(sortedSuppliers);
}
