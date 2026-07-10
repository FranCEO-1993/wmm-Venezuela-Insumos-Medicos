// src/app/api/missions/route.ts
import { NextResponse } from 'next/server';
import { getMissionsWithItems } from '@/lib/services/mission-service';

export async function GET() {
  try {
    const missions = await getMissionsWithItems();
    return NextResponse.json(missions);
  } catch (error) {
    console.error('API Error fetching missions:', error);
    return NextResponse.json({ error: 'Failed to fetch missions' }, { status: 500 });
  }
}
