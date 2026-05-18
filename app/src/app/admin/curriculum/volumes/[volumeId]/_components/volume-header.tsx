'use client';

import { ArrowLeft, BookOpen, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { CEFRLevel, ContentStatus } from '@/types';

interface VolumeHeaderProps {
    volumeNumber: number;
    cefrLevelStart: CEFRLevel;
    cefrLevelEnd: CEFRLevel;
    status: ContentStatus;
    title: string;
    hasChanges: boolean;
    saving: boolean;
    onBack: () => void;
    onSave: () => void;
}

export function VolumeHeader({
    volumeNumber,
    cefrLevelStart,
    cefrLevelEnd,
    status,
    title,
    hasChanges,
    saving,
    onBack,
    onSave,
}: VolumeHeaderProps) {
    return (
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3 md:gap-4">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onBack}
                    className="shrink-0 mt-1 md:mt-0"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-2 shrink-0">
                            <BookOpen className="h-5 w-5 text-terminal-cyan" />
                            <h1 className="font-mono text-lg md:text-xl font-bold text-terminal-cyan whitespace-nowrap">
                                Volume {volumeNumber}
                            </h1>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="font-mono text-[10px] md:text-xs whitespace-nowrap">
                                {cefrLevelStart} → {cefrLevelEnd}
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

