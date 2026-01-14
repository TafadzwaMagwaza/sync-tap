import { NextResponse } from 'next/server';

export async function GET() {
  // Replace with real data
  return NextResponse.json({
    plan_name: 'pro',
    end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  });
}