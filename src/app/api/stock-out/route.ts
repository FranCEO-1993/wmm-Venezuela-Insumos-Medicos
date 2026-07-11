import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mission_id, angel_name, item_name, supplier_name } = body;

    if (!mission_id || !angel_name || !item_name || !supplier_name) {
      return NextResponse.json(
        { error: 'Missing required fields: mission_id, angel_name, item_name, supplier_name' },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const supabase = createServerClient(cookieStore);

    // Attempt to write to supplier_stock_reports table
    // If the table doesn't exist, fall back to mission_logs
    try {
      const { error: insertError } = await supabase
        .from('supplier_stock_reports')
        .insert({
          mission_id,
          angel_name,
          item_name,
          supplier_name,
        });

      if (insertError) {
        console.warn('[stock-out] supplier_stock_reports insert failed, falling back to log:', insertError.message);
        // Fall back to mission_logs
        const { error: logError } = await supabase
          .from('mission_logs')
          .insert({
            mission_id,
            message: `⚠️ Sin stock: "${item_name}" en ${supplier_name} (reportado por ${angel_name})`,
          });

        if (logError) {
          console.error('[stock-out] mission log fallback also failed:', logError.message);
        }
      }
    } catch (err) {
      console.warn('[stock-out] supplier_stock_reports table not found:', err);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[stock-out] unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
