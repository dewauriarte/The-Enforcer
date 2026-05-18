'use client';

import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
    Clock,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    PlayCircle,
    Image as ImageIcon,
    Eye
} from 'lucide-react';
import Image from 'next/image';
import type { Drill, DrillExercise, DrillType } from '@/types';

interface DrillPreviewProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    drill: Drill | null;
}

export function DrillPreview({ open, onOpenChange, drill }: DrillPreviewProps) {
    const [expandedItem, setExpandedItem] = useState<string | null>(null);

    if (!drill) return null;

    const renderItemBody = (item: DrillExercise, effectiveType: DrillType) => {
        if (effectiveType === 'matching') {
            const pairs = item.matchingPairs || [];
            return pairs.length ? (
                <div className="space-y-2">
                    {pairs.map((pair, i) => (
                        <div key={i} className="grid grid-cols-2 gap-2 text-xs font-mono">
                            <div className="p-2 border rounded bg-background">{pair.left || '—'}</div>
                            <div className="p-2 border rounded bg-background">{pair.right || '—'}</div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                    No matching pairs configured.
                </div>
            );
        }

        if (effectiveType === 'ordering') {
            const orderingItems = item.orderingItems || [];
            const items = orderingItems.map((it) => it.text.trim()).filter(Boolean);
            return items.length ? (
                <ol className="list-decimal pl-5 space-y-1 font-mono text-xs">
                    {items.map((it, i) => <li key={i}>{it}</li>)}
                </ol>
            ) : (
                <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                    No ordering items configured.
                </div>
            );
        }

        if (effectiveType === 'true_false') {
            const normalized = String(item.correctAnswer || 'true').trim().toLowerCase();
            const correct = normalized === 'false' ? 'False' : 'True';
            return (
                <div className="flex gap-2">
                    {['True', 'False'].map((opt) => (
                        <div
                            key={opt}
                            className={`px-3 py-1.5 rounded text-xs font-mono border ${
                                opt === correct
                                    ? 'bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400'
                                    : 'bg-background border-border text-muted-foreground'
                            }`}
                        >
                            {opt}
                        </div>
                    ))}
                </div>
            );
        }

        if (effectiveType === 'multiple_choice' && item.alternatives?.length) {
            const correct = String(item.correctAnswer || '').trim();
            const alts = item.alternatives.map((a) => a.trim()).filter(Boolean);
            return (
                <div className="grid gap-2">
                    {alts.map((alt, i) => {
                        const isCorrect = !!correct && alt === correct;
                        return (
                            <div
                                key={i}
                                className={`flex items-center gap-2 p-2 rounded text-xs font-mono border ${
                                    isCorrect
                                        ? 'bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400'
                                        : 'bg-background border-border text-muted-foreground'
                                }`}
                            >
                                {isCorrect ? (
                                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                                ) : (
                                    <div className="h-4 w-4" />
                                )}
                                <span>{alt}</span>
                            </div>
                        );
                    })}
                </div>
            );
        }

        if (effectiveType === 'speaking' || effectiveType === 'free_response') {
            return (
                <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                    No fixed correct answer. This drill is evaluated by AI based on the prompt context.
                </div>
            );
        }

        return item.correctAnswer ? (
            <div className="p-2 rounded bg-green-500/10 border border-green-500/30 text-green-600 dark:text-green-400 text-sm font-mono flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                {item.correctAnswer}
            </div>
        ) : (
            <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                No correct answer configured.
            </div>
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-3xl w-[95vw] flex flex-col">
                <DialogHeader className="flex-shrink-0">
                    <DialogTitle className="font-mono text-orange-400 flex items-center gap-2">
                        <Eye className="h-5 w-5" />
                        DRILL PREVIEW
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Read-only view of drill content and logic
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto pr-2">
                    <div className="space-y-6">
                        {/* Header Info */}
                        <div className="space-y-4">
                            <div>
                                <h2 className="font-mono text-xl font-bold">{drill.title || drill.type}</h2>
                                {drill.instructions && (
                                    <p className="font-mono text-sm text-muted-foreground mt-1">
                                        <span className="font-bold text-foreground">Instructions: </span>
                                        {drill.instructions}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <Badge variant="outline" className="font-mono text-xs">
                                    {drill.type?.replace('_', ' ').toUpperCase()}
                                </Badge>
                                <Badge variant="outline" className="font-mono text-xs border-orange-400/30 text-orange-400">
                                    Difficulty: {drill.difficulty}/5
                                </Badge>
                                {drill.sessionMode && (
                                    <Badge variant="outline" className="font-mono text-xs">
                                        {String(drill.sessionMode).toUpperCase()}
                                    </Badge>
                                )}
                                {drill.activityType && (
                                    <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
                                        {drill.activityType}
                                    </Badge>
                                )}
                                <Badge variant="outline" className="font-mono text-xs">
                                    {drill.status}
                                </Badge>
                                {drill.timeLimit && (
                                    <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {drill.timeLimit}s / item
                                    </Badge>
                                )}
                                <Badge variant="outline" className="font-mono text-xs">
                                    {drill.repetitionsRequired} Reps
                                </Badge>
                                {drill.targetCategory && (
                                    <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
                                        Target: {drill.targetCategory}
                                    </Badge>
                                )}
                            </div>
                        </div>

                        <Separator />

                        {(drill.content || (drill.attachments && drill.attachments.length > 0)) && (
                            <>
                                {drill.content && (
                                    <div className="space-y-2">
                                        <h3 className="font-mono text-sm font-bold text-muted-foreground">
                                            CONTENT
                                        </h3>
                                        <div className="p-3 border rounded bg-muted/20">
                                            <pre className="font-mono text-xs whitespace-pre-wrap break-words">
                                                {drill.content}
                                            </pre>
                                        </div>
                                    </div>
                                )}
                                {drill.attachments && drill.attachments.length > 0 && (
                                    <div className="space-y-2">
                                        <h3 className="font-mono text-sm font-bold text-muted-foreground">
                                            ATTACHMENTS ({drill.attachments.length})
                                        </h3>
                                        <div className="grid gap-2">
                                            {drill.attachments.map((a) => (
                                                <a
                                                    key={a.id}
                                                    href={a.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center justify-between gap-3 p-3 border rounded bg-muted/20"
                                                >
                                                    <div className="min-w-0">
                                                        <div className="font-mono text-xs font-semibold truncate">
                                                            {a.title || 'Untitled'}
                                                        </div>
                                                        {a.description && (
                                                            <div className="font-mono text-xs text-muted-foreground truncate">
                                                                {a.description}
                                                            </div>
                                                        )}
                                                    </div>
                                                    {a.duration && (
                                                        <div className="font-mono text-xs text-muted-foreground">
                                                            {a.duration}
                                                        </div>
                                                    )}
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <Separator />
                            </>
                        )}

                        {/* Items List */}
                        <div className="space-y-3">
                            <h3 className="font-mono text-sm font-bold text-muted-foreground">
                                ITEMS ({drill.items?.length || 0})
                            </h3>

                            {drill.items?.map((item, index) => {
                                const effectiveType = (item.type || drill.type) as DrillType;
                                return (
                                <Card key={item.id || index} className="overflow-hidden">
                                    <CardHeader
                                        className="py-3 px-4 cursor-pointer hover:bg-accent/30 transition-colors"
                                        onClick={() => setExpandedItem(expandedItem === (item.id || String(index)) ? null : (item.id || String(index)))}
                                    >
                                        <div className="flex items-start gap-3">
                                            <Badge variant="secondary" className="font-mono text-xs mt-0.5">
                                                #{index + 1}
                                            </Badge>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-mono text-sm font-medium line-clamp-2">
                                                    {item.prompt}
                                                </p>
                                                {/* Badges for media content */}
                                                <div className="flex gap-2 mt-1">
                                                    {(item.audioUrl || item.promptAudioUrl) && (
                                                        <Badge variant="outline" className="text-[10px] h-5 flex items-center gap-1 bg-blue-400/10 border-blue-400/20 text-blue-400">
                                                            <PlayCircle className="h-3 w-3" /> Audio
                                                        </Badge>
                                                    )}
                                                    {item.imageUrl && (
                                                        <Badge variant="outline" className="text-[10px] h-5 flex items-center gap-1 bg-purple-400/10 border-purple-400/20 text-purple-400">
                                                            <ImageIcon className="h-3 w-3" /> Image
                                                        </Badge>
                                                    )}
                                                    <Badge variant="outline" className="text-[10px] h-5">
                                                        {effectiveType.replace('_', ' ')}
                                                    </Badge>
                                                </div>
                                            </div>
                                            {expandedItem === (item.id || String(index)) ? (
                                                <ChevronUp className="h-4 w-4 text-muted-foreground" />
                                            ) : (
                                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                            )}
                                        </div>
                                    </CardHeader>

                                    {expandedItem === (item.id || String(index)) && (
                                        <CardContent className="pt-0 pb-4 px-4 bg-accent/10">
                                            <div className="mt-3 space-y-4 pl-9">
                                                {/* Prompt Material */}
                                                {(item.audioUrl || item.promptAudioUrl || item.imageUrl || item.videoUrl || item.youtubeUrl) && (
                                                    <div className="flex gap-4 mb-2">
                                                        {item.imageUrl && (
                                                            <div className="relative w-24 h-24 bg-black/5 rounded border overflow-hidden">
                                                                <Image
                                                                    src={item.imageUrl}
                                                                    alt="Prompt"
                                                                    fill
                                                                    className="object-contain"
                                                                    unoptimized
                                                                />
                                                            </div>
                                                        )}
                                                        <div className="flex flex-col gap-2 justify-center">
                                                            {(item.audioUrl || item.promptAudioUrl) && (
                                                                <div className="flex items-center gap-2">
                                                                    <audio controls src={item.audioUrl || item.promptAudioUrl} className="h-8 w-48" />
                                                                </div>
                                                            )}
                                                            {item.videoUrl && (
                                                                <a href={item.videoUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 underline">
                                                                    Open Video
                                                                </a>
                                                            )}
                                                            {item.youtubeUrl && (
                                                                <a href={item.youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 underline">
                                                                    Open YouTube
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {typeof item.timeLimit === 'number' && (
                                                    <div className="flex flex-wrap gap-2">
                                                        <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                                                            <Clock className="h-3 w-3" />
                                                            {item.timeLimit}s
                                                        </Badge>
                                                    </div>
                                                )}

                                                {(item.transformationType || item.substitutionCue || item.expansionElement) && (
                                                    <div className="flex flex-wrap gap-2">
                                                        {item.transformationType && (
                                                            <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
                                                                {item.transformationType}
                                                            </Badge>
                                                        )}
                                                        {item.substitutionCue && (
                                                            <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
                                                                Cue: {item.substitutionCue}
                                                            </Badge>
                                                        )}
                                                        {item.expansionElement && (
                                                            <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
                                                                Add: {item.expansionElement}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                )}

                                                {(item.contextText || item.contextAudioUrl || item.contextVideoUrl) && (
                                                    <div className="space-y-2">
                                                        <p className="font-mono text-xs font-bold text-muted-foreground">CONTEXT:</p>
                                                        {item.contextText && (
                                                            <div className="p-2 rounded bg-background border text-xs font-mono whitespace-pre-wrap break-words">
                                                                {item.contextText}
                                                            </div>
                                                        )}
                                                        {item.contextAudioUrl && (
                                                            <audio controls src={item.contextAudioUrl} className="w-full" />
                                                        )}
                                                        {item.contextVideoUrl && (
                                                            <a href={item.contextVideoUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 underline">
                                                                Open Context Video
                                                            </a>
                                                        )}
                                                    </div>
                                                )}

                                                <div className="space-y-1">
                                                    <p className="font-mono text-xs font-bold text-muted-foreground">ANSWER / STRUCTURE:</p>
                                                    {renderItemBody(item, effectiveType)}
                                                </div>

                                                {/* Alternatives / Options */}
                                                {effectiveType !== 'multiple_choice' && item.alternatives && item.alternatives.length > 0 && (
                                                    <div className="space-y-1">
                                                        <p className="font-mono text-xs font-bold text-muted-foreground">ALTERNATIVES / DISTRACTORS:</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {item.alternatives.map((alt, i) => (
                                                                <div key={i} className="px-2 py-1 rounded bg-background border text-xs font-mono text-muted-foreground">
                                                                    {alt}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Matching Pairs */}
                                                {item.matchingPairs && item.matchingPairs.length > 0 && (
                                                    <div className="space-y-1">
                                                        <p className="font-mono text-xs font-bold text-muted-foreground">MATCHING PAIRS:</p>
                                                        <div className="grid grid-cols-2 gap-2 max-w-md">
                                                            {item.matchingPairs.map((pair, i) => (
                                                                <div key={i} className="col-span-2 grid grid-cols-2 gap-2 text-xs font-mono">
                                                                    <div className="p-2 border rounded bg-background">{pair.left}</div>
                                                                    <div className="p-2 border rounded bg-background">{pair.right}</div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Explanation */}
                                                {item.explanation && (
                                                    <div className="space-y-1 pt-2 border-t border-dashed border-border">
                                                        <p className="font-mono text-xs font-bold text-muted-foreground">EXPLANATION:</p>
                                                        <p className="font-mono text-xs text-muted-foreground italic">
                                                            {item.explanation}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    )}
                                </Card>
                            );
                            })}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
