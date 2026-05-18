import { NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase/admin-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface ExtractYouTubeCaptionsRequest {
    url: string;
    lang?: string;
}

function getBearerToken(request: NextRequest): string {
    const header = request.headers.get('authorization') || request.headers.get('Authorization') || '';
    return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
}

function extractYouTubeVideoId(inputUrl: string): string | null {
    try {
        const url = new URL(inputUrl);
        if (url.hostname === 'youtu.be') {
            const id = url.pathname.split('/').filter(Boolean)[0];
            return id || null;
        }
        if (url.hostname.endsWith('youtube.com')) {
            const v = url.searchParams.get('v');
            if (v) return v;
            const parts = url.pathname.split('/').filter(Boolean);
            const shortsIdx = parts.indexOf('shorts');
            if (shortsIdx >= 0 && parts[shortsIdx + 1]) return parts[shortsIdx + 1]!;
            const embedIdx = parts.indexOf('embed');
            if (embedIdx >= 0 && parts[embedIdx + 1]) return parts[embedIdx + 1]!;
        }
        return null;
    } catch {
        return null;
    }
}

function decodeHtmlEntities(text: string): string {
    return text
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
}

function parseVttToText(vtt: string): { text: string; segments: { start: string; end: string; text: string }[] } {
    const lines = vtt.replace(/\r\n/g, '\n').split('\n');
    const segments: { start: string; end: string; text: string }[] = [];
    let currentStart = '';
    let currentEnd = '';
    let currentText: string[] = [];

    const flush = () => {
        const joined = decodeHtmlEntities(currentText.join(' ').trim())
            .replace(/<[^>]+>/g, '')
            .replace(/\s+/g, ' ')
            .trim();
        if (joined) {
            segments.push({ start: currentStart, end: currentEnd, text: joined });
        }
        currentStart = '';
        currentEnd = '';
        currentText = [];
    };

    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) {
            flush();
            continue;
        }
        if (line === 'WEBVTT') continue;
        if (/^\d+$/.test(line)) continue;

        const timeMatch = line.match(/^(\d{2}:\d{2}:\d{2}\.\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}\.\d{3})/);
        if (timeMatch) {
            flush();
            currentStart = timeMatch[1] || '';
            currentEnd = timeMatch[2] || '';
            continue;
        }

        if (/^\d{2}:\d{2}:\d{2}\.\d{3}\s*-->\s*/.test(line)) continue;

        currentText.push(line);
    }

    flush();

    const fullText = segments
        .map((s) => s.text)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

    return { text: fullText, segments };
}

export async function POST(request: NextRequest) {
    try {
        const token = getBearerToken(request);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        await adminAuth().verifyIdToken(token);

        const body: ExtractYouTubeCaptionsRequest = await request.json();
        const url = (body.url || '').trim();
        const lang = (body.lang || 'en').trim();

        if (!url) {
            return NextResponse.json({ error: 'Missing required field: url' }, { status: 400 });
        }

        const videoId = extractYouTubeVideoId(url);
        if (!videoId) {
            return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 });
        }

        const captionsUrl = `https://www.youtube.com/api/timedtext?fmt=vtt&lang=${encodeURIComponent(lang)}&v=${encodeURIComponent(videoId)}`;
        const res = await fetch(captionsUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0',
                'Accept': 'text/vtt,text/plain,*/*',
            },
        });

        const vtt = await res.text();
        if (!vtt || vtt.trim().length < 10) {
            return NextResponse.json(
                { error: 'No captions found for this video/language.' },
                { status: 404 }
            );
        }

        const parsed = parseVttToText(vtt);
        return NextResponse.json({
            success: true,
            videoId,
            lang,
            text: parsed.text,
            segments: parsed.segments,
        });
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to extract captions', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}

