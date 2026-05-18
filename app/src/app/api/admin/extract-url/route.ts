import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { requireCommander } from '@/lib/api/require-commander';

export async function POST(request: NextRequest) {
    try {
        const denied = await requireCommander(request);
        if (denied) return denied;
        const { url } = await request.json();

        if (!url) {
            return NextResponse.json(
                { error: 'No URL provided' },
                { status: 400 }
            );
        }

        // Validate URL
        let parsedUrl: URL;
        try {
            parsedUrl = new URL(url);
            if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
                throw new Error('Invalid protocol');
            }
        } catch {
            return NextResponse.json(
                { error: 'Invalid URL. Please provide a valid HTTP/HTTPS URL.' },
                { status: 400 }
            );
        }

        // Fetch the webpage
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
            },
            signal: AbortSignal.timeout(15000), // 15 second timeout
        });

        if (!response.ok) {
            return NextResponse.json(
                { error: `Failed to fetch URL: ${response.status} ${response.statusText}` },
                { status: 400 }
            );
        }

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('text/html') && !contentType.includes('text/plain')) {
            return NextResponse.json(
                { error: 'URL does not point to a text/HTML page' },
                { status: 400 }
            );
        }

        const html = await response.text();
        const $ = cheerio.load(html);

        // Remove unwanted elements more aggressively
        $('script, style, nav, header, footer, iframe, noscript, svg, img, video, audio').remove();
        $('[class*="nav"], [class*="menu"], [class*="sidebar"], [class*="footer"], [class*="header"]').remove();
        $('[class*="comment"], [class*="social"], [class*="share"], [class*="advertisement"], [class*="ad-"]').remove();
        $('[id*="nav"], [id*="menu"], [id*="sidebar"], [id*="footer"], [id*="header"]').remove();
        $('[role="navigation"], [role="banner"], [role="complementary"]').remove();
        $('aside, form, button, input, select, textarea').remove();

        // Try to find main content with better extraction
        let content = '';
        let contentElement: ReturnType<typeof $> | null = null;
        
        // Priority order for content extraction
        const contentSelectors = [
            'article',
            'main',
            '[role="main"]',
            '.post-content',
            '.article-content', 
            '.entry-content',
            '.article-body',
            '.post-body',
            '.content-area',
            '.main-content',
            '#main-content',
            '.content',
            '#content',
            '.post',
            '.article',
        ];

        for (const selector of contentSelectors) {
            const element = $(selector);
            if (element.length > 0 && element.text().trim().length > 200) {
                contentElement = element;
                break;
            }
        }

        // Fallback to body if no specific content found
        if (!contentElement) {
            contentElement = $('body');
        }

        // Extract text from paragraphs, headings, and list items for better quality
        const textParts: string[] = [];
        
        contentElement.find('h1, h2, h3, h4, h5, h6, p, li, td, th, blockquote, pre, code').each((_, el) => {
            const text = $(el).text().trim();
            if (text.length > 10) {
                const tagName = (el as unknown as { tagName?: string }).tagName?.toLowerCase() || '';
                if (tagName.startsWith('h')) {
                    textParts.push(`\n## ${text}\n`);
                } else if (tagName === 'li') {
                    textParts.push(`• ${text}`);
                } else {
                    textParts.push(text);
                }
            }
        });

        content = textParts.join('\n\n');

        // If structured extraction didn't work well, fall back to raw text
        if (content.length < 200) {
            content = contentElement.text();
        }

        // Get title
        const title = $('title').text().trim() || 
                     $('h1').first().text().trim() ||
                     parsedUrl.hostname;

        // Clean up the content
        content = content
            .replace(/\s+/g, ' ')
            .replace(/\n\s*\n/g, '\n\n')
            .trim();

        // Limit content length
        const maxLength = 50000;
        if (content.length > maxLength) {
            content = content.slice(0, maxLength) + '\n\n[Content truncated due to length...]';
        }

        return NextResponse.json({
            content,
            title,
            url: parsedUrl.href,
            charCount: content.length,
        });
    } catch (error) {
        console.error('Error extracting URL:', error);
        
        if (error instanceof Error) {
            if (error.name === 'TimeoutError' || error.message.includes('timeout')) {
                return NextResponse.json(
                    { error: 'Request timed out. The website took too long to respond.' },
                    { status: 408 }
                );
            }
        }

        return NextResponse.json(
            { error: 'Failed to extract content from URL' },
            { status: 500 }
        );
    }
}
