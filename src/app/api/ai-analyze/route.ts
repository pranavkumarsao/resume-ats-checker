import { NextRequest, NextResponse } from 'next/server';
import { runAIAnalysis } from '@/lib/ai-analyzer';

export const runtime = 'nodejs';
export const maxDuration = 120; // Allow up to 2 minutes for multiple AI calls

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      resumeText,
      score,
      atsName,
      jobDescription,
      resumeSections,
    } = body;

    if (!resumeText || typeof resumeText !== 'string') {
      return NextResponse.json({ error: 'Resume text is required' }, { status: 400 });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'OpenRouter API key not configured' }, { status: 500 });
    }

    const result = await runAIAnalysis(
      apiKey,
      resumeText,
      score || 0,
      atsName || 'General ATS',
      jobDescription || undefined,
      resumeSections || undefined
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error('AI analysis error:', error);
    return NextResponse.json(
      { error: 'AI analysis failed. Please try again.' },
      { status: 500 }
    );
  }
}
