// src/app/api/suppliers/route.ts
import { NextResponse } from 'next/server';
import { getSuppliers } from '@/lib/services/supplier-service';

export async function GET() {
  try {
    const suppliers = await getSuppliers();
    return NextResponse.json(suppliers);
  } catch (error) {
    console.error('API Error fetching suppliers:', error);
    return NextResponse.json({ error: 'Failed to fetch suppliers' }, { status: 500 });
  }
}
