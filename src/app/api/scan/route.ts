import { NextRequest, NextResponse } from 'next/server';
import { analyzeTarget } from '@/lib/analyzer';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const target = body?.target;

    if (!target || typeof target !== 'string') {
      return NextResponse.json(
        { error: 'Please provide a valid URL or app name.' },
        { status: 400, headers: corsHeaders }
      );
    }

    const result = await analyzeTarget(target);
    return NextResponse.json(result, { headers: corsHeaders });
  } catch {
    return NextResponse.json(
      { error: 'Failed to analyze the URL.' },
      { status: 500, headers: corsHeaders }
    );
  }
}
