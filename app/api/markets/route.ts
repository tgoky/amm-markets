// arc2/app/api/markets/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Prevent Next.js from caching this route so you always get live markets
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Fetch all open markets, ordered by ID
    const { data: markets, error } = await supabase
      .from('markets')
      .select('*')
      .eq('status', 'open')
      .order('id', { ascending: true });

    if (error) throw error;
    
    return NextResponse.json(markets, { status: 200 });
  } catch (error) {
    console.error("Supabase Error:", error);
    return NextResponse.json({ error: "Failed to fetch markets" }, { status: 500 });
  }
}