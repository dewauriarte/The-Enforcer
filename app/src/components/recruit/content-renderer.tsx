'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
    ChevronDown,
    ChevronRight,
    Info,
    Lightbulb,
    AlertTriangle,
    AlertCircle,
    BookOpen,
    ExternalLink,
    Play,
    Pause,
    Volume2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

type CalloutVariant = 'info' | 'tip' | 'warning' | 'danger' | 'example';

interface ContentBlock {
    id: string;
    type:
        | 'text'
        | 'heading'
        | 'list'
        | 'quote'
        | 'code'
        | 'callout'
        | 'divider'
        | 'image'
        | 'video'
        | 'audio'
        | 'youtube'
        | 'document'
        | 'link'
        | 'exercise';
    order: number;
    content?: string;
    level?: 1 | 2 | 3;
    listType?: 'bullet' | 'numbered';
    items?: string[];
    language?: string;
    variant?: CalloutVariant;
    mediaUrl?: string;
    alt?: string;
    caption?: string;
    exerciseId?: string;
    exerciseType?: 'quiz' | 'drill';
}

interface ContentSubsection {
    id: string;
    title: string;
    description?: string;
    order: number;
    blocks: ContentBlock[];
}

interface ContentSection {
    id: string;
    title: string;
    description?: string;
    order: number;
    blocks: ContentBlock[];
    subsections?: ContentSubsection[];
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function extractYouTubeId(url: string): string {
    const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([^&\s]+)/);
    return match ? match[1] : '';
}

function getCalloutStyles(variant: CalloutVariant) {
    switch (variant) {
        case 'info':
            return {
                bg: 'bg-blue-500/10',
                border: 'border-blue-500/50',
                icon: <Info className="h-5 w-5 text-blue-400" />,
                title: 'Información',
            };
        case 'tip':
            return {
                bg: 'bg-green-500/10',
                border: 'border-green-500/50',
                icon: <Lightbulb className="h-5 w-5 text-green-400" />,
                title: 'Consejo',
            };
        case 'warning':
            return {
                bg: 'bg-yellow-500/10',
                border: 'border-yellow-500/50',
                icon: <AlertTriangle className="h-5 w-5 text-yellow-400" />,
                title: 'Advertencia',
            };
        case 'danger':
            return {
                bg: 'bg-red-500/10',
                border: 'border-red-500/50',
                icon: <AlertCircle className="h-5 w-5 text-red-400" />,
                title: 'Importante',
            };
        case 'example':
            return {
                bg: 'bg-purple-500/10',
                border: 'border-purple-500/50',
                icon: <BookOpen className="h-5 w-5 text-purple-400" />,
                title: 'Ejemplo',
            };
        default:
            return {
                bg: 'bg-zinc-800/50',
                border: 'border-zinc-700',
                icon: <Info className="h-5 w-5 text-zinc-400" />,
                title: 'Nota',
            };
    }
}

// ============================================
// BLOCK RENDERER
// ============================================

interface BlockRendererProps {
    block: ContentBlock;
    courseId?: string;
}

function BlockRenderer({ block, courseId }: BlockRendererProps) {
    const [isPlaying, setIsPlaying] = useState(false);

    switch (block.type) {
        case 'text':
            return (
                <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">
                    {block.content}
                </p>
            );

        case 'heading':
            const HeadingTag = `h${block.level || 2}` as 'h1' | 'h2' | 'h3';
            const headingStyles = {
                1: 'text-2xl font-bold text-white mb-4 mt-8',
                2: 'text-xl font-semibold text-white mb-3 mt-6',
                3: 'text-lg font-medium text-zinc-200 mb-2 mt-4',
            };
            return (
                <HeadingTag className={headingStyles[block.level || 2]}>
                    {block.content}
                </HeadingTag>
            );

        case 'list':
            const ListTag = block.listType === 'numbered' ? 'ol' : 'ul';
            return (
                <ListTag className={cn(
                    'space-y-2 text-zinc-300 my-4',
                    block.listType === 'numbered' ? 'list-decimal list-inside' : 'list-disc list-inside'
                )}>
                    {block.items?.map((item, i) => (
                        <li key={i} className="leading-relaxed">{item}</li>
                    ))}
                </ListTag>
            );

        case 'quote':
            return (
                <blockquote className="border-l-4 border-[#00f3ff] pl-4 my-6 italic text-zinc-400">
                    {block.content}
                </blockquote>
            );

        case 'code':
            return (
                <div className="my-4">
                    {block.language && (
                        <div className="bg-zinc-800 text-zinc-400 text-xs px-3 py-1 rounded-t-md border border-b-0 border-zinc-700 inline-block">
                            {block.language}
                        </div>
                    )}
                    <pre className={cn(
                        'bg-zinc-900 border border-zinc-700 p-4 overflow-x-auto font-mono text-sm text-zinc-300',
                        block.language ? 'rounded-b-md rounded-tr-md' : 'rounded-md'
                    )}>
                        <code>{block.content}</code>
                    </pre>
                </div>
            );

        case 'callout':
            const styles = getCalloutStyles(block.variant || 'info');
            return (
                <div className={cn(
                    'my-6 p-4 rounded-lg border-l-4',
                    styles.bg,
                    styles.border
                )}>
                    <div className="flex items-center gap-2 mb-2">
                        {styles.icon}
                        <span className="font-semibold text-white">{styles.title}</span>
                    </div>
                    <p className="text-zinc-300 leading-relaxed">{block.content}</p>
                </div>
            );

        case 'divider':
            return <hr className="my-8 border-zinc-800" />;

        case 'image':
            return (
                <figure className="my-6">
                    <div className="relative rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800">
                        {block.mediaUrl && (
                            <img
                                src={block.mediaUrl}
                                alt={block.alt || block.caption || 'Image'}
                                className="w-full h-auto object-contain max-h-[500px]"
                            />
                        )}
                    </div>
                    {block.caption && (
                        <figcaption className="mt-2 text-center text-sm text-zinc-500">
                            {block.caption}
                        </figcaption>
                    )}
                </figure>
            );

        case 'video':
            return (
                <figure className="my-6">
                    <div className="relative rounded-lg overflow-hidden bg-black aspect-video">
                        {block.mediaUrl && (
                            <video
                                src={block.mediaUrl}
                                controls
                                className="w-full h-full"
                                poster={block.alt}
                            />
                        )}
                    </div>
                    {block.caption && (
                        <figcaption className="mt-2 text-center text-sm text-zinc-500">
                            {block.caption}
                        </figcaption>
                    )}
                </figure>
            );

        case 'audio':
            return (
                <div className="my-6 p-4 bg-zinc-900 rounded-lg border border-zinc-800">
                    <div className="flex items-center gap-4">
                        <Button
                            size="icon"
                            variant="outline"
                            className="rounded-full border-[#00f3ff] text-[#00f3ff] hover:bg-[#00f3ff]/10"
                            onClick={() => setIsPlaying(!isPlaying)}
                        >
                            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </Button>
                        <div className="flex-1">
                            {block.caption && (
                                <p className="text-sm text-white font-medium">{block.caption}</p>
                            )}
                            {block.mediaUrl && (
                                <audio
                                    src={block.mediaUrl}
                                    controls
                                    className="w-full mt-2 h-8"
                                />
                            )}
                        </div>
                        <Volume2 className="h-5 w-5 text-zinc-500" />
                    </div>
                </div>
            );

        case 'youtube':
            const videoId = extractYouTubeId(block.mediaUrl || '');
            return (
                <figure className="my-6">
                    <div className="relative rounded-lg overflow-hidden bg-black aspect-video">
                        {videoId && (
                            <iframe
                                src={`https://www.youtube.com/embed/${videoId}`}
                                title={block.caption || 'YouTube video'}
                                className="absolute inset-0 w-full h-full"
                                allowFullScreen
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            />
                        )}
                    </div>
                    {block.caption && (
                        <figcaption className="mt-2 text-center text-sm text-zinc-500">
                            {block.caption}
                        </figcaption>
                    )}
                </figure>
            );

        case 'document':
            return (
                <a
                    href={block.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="my-4 flex items-center gap-3 p-4 bg-zinc-900 rounded-lg border border-zinc-800 hover:border-[#00f3ff]/50 transition-colors group"
                >
                    <div className="p-2 bg-zinc-800 rounded group-hover:bg-[#00f3ff]/10">
                        <BookOpen className="h-5 w-5 text-[#00f3ff]" />
                    </div>
                    <div className="flex-1">
                        <p className="text-white font-medium group-hover:text-[#00f3ff]">
                            {block.caption || 'Ver Documento'}
                        </p>
                        <p className="text-xs text-zinc-500">{block.mediaUrl}</p>
                    </div>
                    <ExternalLink className="h-4 w-4 text-zinc-500 group-hover:text-[#00f3ff]" />
                </a>
            );

        case 'link':
            return (
                <a
                    href={block.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="my-4 flex items-center gap-3 p-4 bg-zinc-900 rounded-lg border border-zinc-800 hover:border-[#00f3ff]/50 transition-colors group"
                >
                    <ExternalLink className="h-5 w-5 text-[#00f3ff]" />
                    <div className="flex-1">
                        <p className="text-white font-medium group-hover:text-[#00f3ff]">
                            {block.content || 'Abrir Enlace'}
                        </p>
                    </div>
                </a>
            );

        case 'exercise':
            if (!courseId || !block.exerciseId) {
                return (
                    <div className="my-6 p-4 bg-[#ffa500]/10 rounded-lg border border-[#ffa500]/30">
                        <div className="flex items-center gap-2 text-[#ffa500]">
                            <AlertCircle className="h-5 w-5" />
                            <span className="font-mono text-sm">
                                Ejercicio {block.exerciseType === 'quiz' ? 'Quiz' : 'Drill'}: {block.exerciseId}
                            </span>
                        </div>
                    </div>
                );
            }

            const href =
                block.exerciseType === 'quiz'
                    ? `/${courseId}/perform?quizId=${block.exerciseId}`
                    : `/${courseId}/forge?drillId=${block.exerciseId}`;

            return (
                <div className="my-6 p-4 bg-zinc-900/50 rounded-lg border border-zinc-800">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-[#ffa500]" />
                            <span className="text-sm text-zinc-300">
                                {block.exerciseType === 'quiz' ? 'Quiz' : 'Drill'} incluido
                            </span>
                        </div>
                        <Link href={href}>
                            <Button
                                size="sm"
                                className={cn(
                                    'rounded-lg',
                                    block.exerciseType === 'quiz'
                                        ? 'bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033]/30 hover:bg-[#ff0033]/30'
                                        : 'bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500]/30 hover:bg-[#ffa500]/30',
                                )}
                            >
                                <Play className="h-3 w-3 mr-1" />
                                INICIAR
                            </Button>
                        </Link>
                    </div>
                </div>
            );

        default:
            return null;
    }
}

// ============================================
// SUBSECTION RENDERER
// ============================================

interface SubsectionRendererProps {
    subsection: ContentSubsection;
    courseId?: string;
}

function SubsectionRenderer({ subsection, courseId }: SubsectionRendererProps) {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <div className="ml-4 pl-4 border-l-2 border-zinc-800 my-6">
            <Collapsible open={isOpen} onOpenChange={setIsOpen}>
                <CollapsibleTrigger className="flex items-center gap-2 w-full text-left group">
                    {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-zinc-500" />
                    ) : (
                        <ChevronRight className="h-4 w-4 text-zinc-500" />
                    )}
                    <h4 className="text-lg font-medium text-zinc-200 group-hover:text-[#00f3ff] transition-colors">
                        {subsection.title}
                    </h4>
                </CollapsibleTrigger>

                <CollapsibleContent className="mt-3">
                    {subsection.description && (
                        <p className="text-sm text-zinc-500 mb-4">{subsection.description}</p>
                    )}
                    <div className="space-y-4">
                        {subsection.blocks
                            .sort((a, b) => a.order - b.order)
                            .map((block) => (
                                <BlockRenderer key={block.id} block={block} courseId={courseId} />
                            ))}
                    </div>
                </CollapsibleContent>
            </Collapsible>
        </div>
    );
}

// ============================================
// SECTION RENDERER
// ============================================

interface SectionRendererProps {
    section: ContentSection;
    defaultOpen?: boolean;
    courseId?: string;
}

function SectionRenderer({ section, defaultOpen = true, courseId }: SectionRendererProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 my-6">
            <Collapsible open={isOpen} onOpenChange={setIsOpen}>
                <CollapsibleTrigger className="w-full">
                    <div className="flex items-center justify-between p-4 hover:bg-zinc-800/30 transition-colors">
                        <div className="flex items-center gap-3">
                            {isOpen ? (
                                <ChevronDown className="h-5 w-5 text-[#00f3ff]" />
                            ) : (
                                <ChevronRight className="h-5 w-5 text-zinc-500" />
                            )}
                            <h3 className="text-xl font-bold text-white">{section.title}</h3>
                        </div>
                    </div>
                </CollapsibleTrigger>

                <CollapsibleContent>
                    <CardContent className="pt-0">
                        {section.description && (
                            <p className="text-sm text-zinc-400 mb-6 border-l-2 border-[#00f3ff]/30 pl-4">
                                {section.description}
                            </p>
                        )}

                        {/* Render blocks */}
                        <div className="space-y-4">
                            {section.blocks
                                .sort((a, b) => a.order - b.order)
                                .map((block) => (
                                    <BlockRenderer key={block.id} block={block} courseId={courseId} />
                                ))}
                        </div>

                        {/* Render subsections */}
                        {section.subsections && section.subsections.length > 0 && (
                            <div className="mt-6">
                                {section.subsections
                                    .sort((a, b) => a.order - b.order)
                                    .map((sub) => (
                                        <SubsectionRenderer key={sub.id} subsection={sub} courseId={courseId} />
                                    ))}
                            </div>
                        )}
                    </CardContent>
                </CollapsibleContent>
            </Collapsible>
        </Card>
    );
}

// ============================================
// MAIN CONTENT RENDERER
// ============================================

function renderInlineMarkdown(text: string) {
    const patterns = [
        { type: 'link', regex: /\[([^\]]+)\]\(([^)]+)\)/ },
        { type: 'code', regex: /`([^`]+)`/ },
        { type: 'bold', regex: /\*\*([^*]+)\*\*/ },
        { type: 'italic', regex: /\*([^*]+)\*/ },
    ];

    const nodes: ReactNode[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
        let earliestIndex = -1;
        let matchedPattern: typeof patterns[number] | null = null;
        let match: RegExpMatchArray | null = null;

        for (const pattern of patterns) {
            const currentMatch = remaining.match(pattern.regex);
            if (!currentMatch || typeof currentMatch.index !== 'number') continue;
            if (earliestIndex === -1 || currentMatch.index < earliestIndex) {
                earliestIndex = currentMatch.index;
                matchedPattern = pattern;
                match = currentMatch;
            }
        }

        if (!matchedPattern || !match || earliestIndex === -1) {
            nodes.push(remaining);
            break;
        }

        if (earliestIndex > 0) {
            nodes.push(remaining.slice(0, earliestIndex));
        }

        const fullMatch = match[0];
        const content = match[1] || '';

        if (matchedPattern.type === 'link') {
            const href = match[2] || '#';
            nodes.push(
                <a
                    key={`md-link-${key++}`}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#00f3ff] hover:underline"
                >
                    {content}
                </a>
            );
        } else if (matchedPattern.type === 'code') {
            nodes.push(
                <code key={`md-code-${key++}`} className="px-1 py-0.5 rounded bg-zinc-900 border border-zinc-700 font-mono text-xs text-zinc-200">
                    {content}
                </code>
            );
        } else if (matchedPattern.type === 'bold') {
            nodes.push(<strong key={`md-bold-${key++}`} className="text-zinc-100">{content}</strong>);
        } else if (matchedPattern.type === 'italic') {
            nodes.push(<em key={`md-italic-${key++}`} className="text-zinc-200">{content}</em>);
        }

        remaining = remaining.slice(earliestIndex + fullMatch.length);
    }

    return nodes;
}

function isBlockStart(line: string) {
    return (
        line.startsWith('```') ||
        /^#{1,6}\s+/.test(line) ||
        /^(\*|-|\+)\s+/.test(line) ||
        /^\d+\.\s+/.test(line) ||
        /^>\s?/.test(line) ||
        /^---+$/.test(line)
    );
}

function renderMarkdownBlocks(markdownContent: string) {
    const lines = markdownContent.replace(/\r\n/g, '\n').split('\n');
    const blocks: ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i] ?? '';

        if (!line.trim()) {
            i += 1;
            continue;
        }

        if (line.startsWith('```')) {
            const language = line.replace('```', '').trim();
            const codeLines: string[] = [];
            i += 1;
            while (i < lines.length && !lines[i]?.startsWith('```')) {
                codeLines.push(lines[i] ?? '');
                i += 1;
            }
            i += 1;
            blocks.push(
                <div key={`md-codeblock-${i}`} className="my-4">
                    {language && (
                        <div className="bg-zinc-800 text-zinc-400 text-xs px-3 py-1 rounded-t-md border border-b-0 border-zinc-700 inline-block">
                            {language}
                        </div>
                    )}
                    <pre className={cn(
                        'bg-zinc-900 border border-zinc-700 p-4 overflow-x-auto font-mono text-sm text-zinc-300',
                        language ? 'rounded-b-md rounded-tr-md' : 'rounded-md'
                    )}>
                        <code>{codeLines.join('\n')}</code>
                    </pre>
                </div>
            );
            continue;
        }

        if (/^#{1,6}\s+/.test(line)) {
            const level = Math.min(6, (line.match(/^#{1,6}/) || ['#'])[0].length);
            const text = line.replace(/^#{1,6}\s+/, '');
            const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
            const headingClasses: Record<number, string> = {
                1: 'text-2xl font-bold text-white mt-6',
                2: 'text-xl font-semibold text-white mt-5',
                3: 'text-lg font-semibold text-zinc-100 mt-4',
                4: 'text-base font-semibold text-zinc-100 mt-4',
                5: 'text-sm font-semibold text-zinc-200 mt-3',
                6: 'text-sm font-medium text-zinc-300 mt-3',
            };
            blocks.push(
                <Tag key={`md-heading-${i}`} className={headingClasses[level]}>
                    {renderInlineMarkdown(text)}
                </Tag>
            );
            i += 1;
            continue;
        }

        if (/^---+$/.test(line)) {
            blocks.push(<hr key={`md-hr-${i}`} className="my-6 border-zinc-800" />);
            i += 1;
            continue;
        }

        if (/^>\s?/.test(line)) {
            const quoteLines: string[] = [];
            while (i < lines.length && /^>\s?/.test(lines[i] || '')) {
                quoteLines.push((lines[i] || '').replace(/^>\s?/, ''));
                i += 1;
            }
            blocks.push(
                <blockquote key={`md-quote-${i}`} className="border-l-4 border-[#00f3ff] pl-4 my-4 text-zinc-400 italic">
                    {renderInlineMarkdown(quoteLines.join('\n'))}
                </blockquote>
            );
            continue;
        }

        if (/^(\*|-|\+)\s+/.test(line) || /^\d+\.\s+/.test(line)) {
            const isOrdered = /^\d+\.\s+/.test(line);
            const items: string[] = [];
            while (i < lines.length) {
                const current = lines[i] || '';
                if (isOrdered && /^\d+\.\s+/.test(current)) {
                    items.push(current.replace(/^\d+\.\s+/, ''));
                    i += 1;
                    continue;
                }
                if (!isOrdered && /^(\*|-|\+)\s+/.test(current)) {
                    items.push(current.replace(/^(\*|-|\+)\s+/, ''));
                    i += 1;
                    continue;
                }
                break;
            }
            const ListTag = isOrdered ? 'ol' : 'ul';
            blocks.push(
                <ListTag
                    key={`md-list-${i}`}
                    className={cn(
                        'space-y-1 text-zinc-300 my-3 pl-4',
                        isOrdered ? 'list-decimal' : 'list-disc'
                    )}
                >
                    {items.map((item, index) => (
                        <li key={`md-li-${i}-${index}`} className="leading-relaxed">
                            {renderInlineMarkdown(item)}
                        </li>
                    ))}
                </ListTag>
            );
            continue;
        }

        const paragraphLines: string[] = [];
        while (i < lines.length && lines[i] !== undefined) {
            const current = lines[i] as string;
            if (!current.trim() || isBlockStart(current)) break;
            paragraphLines.push(current);
            i += 1;
        }
        const paragraphText = paragraphLines.join(' ');
        blocks.push(
            <p key={`md-paragraph-${i}`} className="text-zinc-300 leading-relaxed">
                {renderInlineMarkdown(paragraphText)}
            </p>
        );
    }

    return blocks;
}

interface MarkdownRendererProps {
    content: string;
    className?: string;
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
    return (
        <div className={cn('space-y-3 max-w-none', className)}>
            {renderMarkdownBlocks(content)}
        </div>
    );
}

interface ContentRendererProps {
    sections?: ContentSection[];
    markdownContent?: string;
    contentMode?: 'markdown' | 'structured';
    className?: string;
    courseId?: string;
}

export function ContentRenderer({
    sections,
    markdownContent,
    contentMode = 'structured',
    className,
    courseId,
}: ContentRendererProps) {
    // If markdown mode or no sections, render markdown content
    if (contentMode === 'markdown' || !sections || sections.length === 0) {
        if (!markdownContent) {
            return (
                <div className="text-center py-12 text-zinc-500">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="font-mono">No hay contenido disponible.</p>
                </div>
            );
        }

        return <MarkdownRenderer content={markdownContent} className={className} />;
    }

    // Render structured sections
    return (
        <div className={cn('space-y-2', className)}>
            {sections
                .sort((a, b) => a.order - b.order)
                .map((section, index) => (
                    <SectionRenderer
                        key={section.id}
                        section={section}
                        defaultOpen={index === 0} // First section open by default
                        courseId={courseId}
                    />
                ))}
        </div>
    );
}

export default ContentRenderer;
