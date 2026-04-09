import { NextRequest, NextResponse } from 'next/server';
import { parseResume, scoreResume } from '@/lib/scorer';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('resume') as File | null;
    const selectedATS = (formData.get('atsId') as string) || 'generic';
    const jobDescription = (formData.get('jobDescription') as string) || '';

    if (!file) {
      return NextResponse.json(
        { error: 'No resume file provided' },
        { status: 400 }
      );
    }

    const fileName = file.name;
    const fileType = fileName.endsWith('.docx') ? 'docx' : 'pdf';
    const buffer = Buffer.from(await file.arrayBuffer());

    let text = '';

    if (fileType === 'pdf') {
      try {
        const pdfParse = (await import('pdf-parse')).default;
        const pdfData = await pdfParse(buffer);
        text = pdfData.text;
      } catch (e) {
        return NextResponse.json(
          { error: 'Failed to parse PDF. Please ensure the file is a valid PDF document.' },
          { status: 400 }
        );
      }
    } else if (fileType === 'docx') {
      try {
        const mammoth = await import('mammoth');
        const result = await mammoth.extractRawText({ buffer });
        text = result.value;
      } catch (e) {
        return NextResponse.json(
          { error: 'Failed to parse DOCX. Please ensure the file is a valid Word document.' },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: 'Unsupported file format. Please upload a PDF or DOCX file.' },
        { status: 400 }
      );
    }

    if (!text || text.trim().length < 20) {
      return NextResponse.json(
        { error: 'Could not extract meaningful text from the file. The file may be image-based or corrupted.' },
        { status: 400 }
      );
    }

    const parsed = parseResume(text);
    const analysis = scoreResume(parsed, selectedATS, fileType, jobDescription || undefined);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred while analyzing the resume.' },
      { status: 500 }
    );
  }
}
