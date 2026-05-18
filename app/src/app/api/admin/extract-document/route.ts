import { NextRequest, NextResponse } from 'next/server';
import pdf from 'pdf-parse';

import mammoth from 'mammoth';
import { requireCommander } from '@/lib/api/require-commander';

export async function POST(request: NextRequest) {
    try {
        const denied = await requireCommander(request);
        if (denied) return denied;
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json(
                { error: 'No file provided' },
                { status: 400 }
            );
        }

        // Check file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
            return NextResponse.json(
                { error: 'File too large. Maximum size is 5MB.' },
                { status: 400 }
            );
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        let extractedText = '';

        // Handle different file types
        if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
            try {
                // PDF extraction using pdf-parse (v1.1.1)
                const data = await pdf(buffer);
                extractedText = data.text;

                if (!extractedText || extractedText.trim().length < 20) {
                    throw new Error('No text content found in PDF');
                }
            } catch (pdfError) {
                console.error('PDF parse error:', pdfError);
                return NextResponse.json(
                    { error: 'Could not extract text from PDF. The file may be image-based or encrypted.' },
                    { status: 400 }
                );
            }
        } else if (
            file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
            file.name.toLowerCase().endsWith('.docx')
        ) {
            // DOCX extraction
            try {
                const result = await mammoth.extractRawText({ buffer });
                extractedText = result.value;
            } catch (docxError) {
                console.error('DOCX parse error:', docxError);
                return NextResponse.json(
                    { error: 'Failed to extract text from DOCX file.' },
                    { status: 400 }
                );
            }
        } else if (file.type === 'application/msword' || file.name.toLowerCase().endsWith('.doc')) {
            // Old .doc format - try mammoth, but it might fail as mammoth is mainly for docx
            try {
                const result = await mammoth.extractRawText({ buffer });
                extractedText = result.value;
            } catch {
                return NextResponse.json(
                    { error: 'Old .doc format not fully supported. Please convert to .docx' },
                    { status: 400 }
                );
            }
        } else if (file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt')) {
            // Plain text
            extractedText = buffer.toString('utf-8');
        } else {
            return NextResponse.json(
                { error: 'Unsupported file type. Please upload PDF, DOCX, or TXT.' },
                { status: 400 }
            );
        }

        // Clean up extracted text
        extractedText = extractedText
            .replace(/\r\n/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();

        // Limit content length for AI processing (roughly 50k tokens max)
        const maxLength = 100000;
        if (extractedText.length > maxLength) {
            extractedText = extractedText.slice(0, maxLength) + '\n\n[Content truncated due to length...]';
        }

        return NextResponse.json({
            content: extractedText,
            fileName: file.name,
            fileType: file.type,
            charCount: extractedText.length,
        });
    } catch (error) {
        console.error('Error extracting document:', error);
        return NextResponse.json(
            { error: 'Failed to extract document content' },
            { status: 500 }
        );
    }
}
