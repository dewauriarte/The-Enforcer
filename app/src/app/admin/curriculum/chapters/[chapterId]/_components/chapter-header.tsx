'use client';

import Link from 'next/link';
import { ArrowLeft, ChevronRight, FileText, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { ContentStatus } from '@/types';

interface ChapterHeaderProps {
    volumeId: string;
    volumeNumber?: number;
    chapterNumber: number;
    estimatedMinutes: number;
    status: ContentStatus;
    title: string;
    hasChanges: boolean;
    saving: boolean;
    onBackToVolume: () => void;
    onSave: () => void;
}

export function ChapterHeader({
    volumeId,
    volumeNumber,
    chapterNumber,
    estimatedMinutes,
    status,
    title,
    hasChanges,
    saving,
    onBackToVolume,
    onSave,
}: ChapterHeaderProps) {
    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
                <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 mt-1 md:mt-0"
                    onClick={onBackToVolume}
                >
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                        <Link href="/admin/curriculum" className="hover:text-foreground">
                            Curriculum
                        </Link>
                        <ChevronRight className="h-3 w-3" />
                        <Link
                            href={`/admin/curriculum/volumes/${volumeId}`}
                            className="hover:text-foreground"
                        >
                            Vol {volumeNumber}
                        </Link>
                        <ChevronRight className="h-3 w-3" />
                        <span className="text-foreground">Chapter {chapterNumber}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-2 shrink-0">
                            <FileText className="h-5 w-5 text-yellow-400" />
                            <h1 className="font-mono text-lg md:text-xl font-bold text-yellow-400 whitespace-nowrap">
                                Chapter {chapterNumber}
                            </h1>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="font-mono text-[10px] md:text-xs whitespace-nowrap">
                                {estimatedMinutes} min
                            </Badge>
                            <Badge
                                variant="outline"
                                className={cn(
                                    'font-mono text-[10px] md:text-xs whitespace-nowrap',
                                    status === 'published' && 'text-terminal-green',
                                    status === 'draft' && 'text-yellow-400',
                                    status === 'archived' && 'text-muted-foreground'
                                )}
                            >
                                {status}
                            </Badge>
                        </div>
                    </div>
                    <p className="font-mono text-xs md:text-sm text-muted-foreground line-clamp-2 md:line-clamp-1 break-words">
                        {title}
                    </p>
                </div>
            </div>
            <div className="flex items-center justify-end gap-2 pl-12 md:pl-0">
                {hasChanges && (
                    <span className="font-mono text-[10px] md:text-xs text-yellow-400 animate-pulse whitespace-nowrap">
                        Unsaved changes
                    </span>
                )}
                <Button
                    onClick={onSave}
                    disabled={saving || !hasChanges}
                    className="font-mono text-xs w-auto"
                    size="sm"
                >
                    <Save className="mr-2 h-3.5 w-3.5" />
                    {saving ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </div>
    );
}

