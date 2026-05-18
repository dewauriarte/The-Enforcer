'use client';

import { Eye, Pencil, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { Drill, DrillType } from '@/types';

const drillTypeLabels: Record<DrillType, string> = {
    minimal_pairs: 'Minimal Pairs',
    fill_gap: 'Fill Gap',
    pattern_drill: 'Pattern Drill',
    translation: 'Translation',
    shadowing: 'Shadowing',
    error_correction: 'Error Correction',
    ordering: 'Ordering',
    matching: 'Matching',
    dictation: 'Dictation',
    substitution_drill: 'Substitution Drill',
    transformation_drill: 'Transformation Drill',
    backward_buildup: 'Backward Buildup',
    expansion_drill: 'Expansion Drill',
    chain_drill: 'Chain Drill',
    speed_drill: 'Speed Drill',
    multiple_choice: 'Multiple Choice',
    free_response: 'Free Response',
    speaking: 'Speaking',
    true_false: 'True/False',
};

const drillTypeColors: Record<DrillType, string> = {
    minimal_pairs: 'text-pink-400',
    fill_gap: 'text-blue-400',
    pattern_drill: 'text-yellow-400',
    translation: 'text-green-400',
    shadowing: 'text-purple-400',
    error_correction: 'text-terminal-red',
    ordering: 'text-orange-400',
    matching: 'text-cyan-400',
    dictation: 'text-terminal-cyan',
    substitution_drill: 'text-lime-400',
    transformation_drill: 'text-rose-400',
    backward_buildup: 'text-amber-400',
    expansion_drill: 'text-emerald-400',
    chain_drill: 'text-violet-400',
    speed_drill: 'text-red-400',
    multiple_choice: 'text-sky-400',
    free_response: 'text-fuchsia-400',
    speaking: 'text-teal-400',
    true_false: 'text-indigo-400',
};

interface DrillPreviewDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    drill: Drill | null;
    onEdit: (drill: Drill) => void;
}

export function DrillPreviewDialog({
    open,
    onOpenChange,
    drill,
    onEdit,
}: DrillPreviewDialogProps) {
    if (!drill) {
        return (
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="font-mono text-terminal-cyan">Loading...</DialogTitle>
                    </DialogHeader>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 font-mono text-terminal-cyan">
                        <Eye className="h-5 w-5" />
                        DRILL PREVIEW
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Preview drill details and exercises
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Drill Info */}
                    <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
                        <h3 className="font-mono text-sm font-bold text-terminal-cyan break-words">
                            {drill.title}
                        </h3>
                        {drill.instructions && (
                            <p className="font-mono text-xs text-muted-foreground break-words">
                                {drill.instructions}
                            </p>
                        )}
                        <div className="flex flex-wrap gap-2">
                            <Badge variant="outline" className={`font-mono text-xs ${drillTypeColors[drill.type]}`}>
                                {drillTypeLabels[drill.type]}
                            </Badge>
                            <Badge variant="outline" className="font-mono text-xs">
                                {drill.items.length} Exercises
                            </Badge>
                            <Badge variant="outline" className="font-mono text-xs">
                                Difficulty: {drill.difficulty}/5
                            </Badge>
                            <Badge
                                variant="outline"
                                className={`font-mono text-xs ${drill.status === 'published'
                                    ? 'text-terminal-green'
                                    : drill.status === 'draft'
                                        ? 'text-yellow-400'
                                        : 'text-muted-foreground'
                                    }`}
                            >
                                {drill.status}
                            </Badge>
                        </div>
                        <div className="flex flex-wrap gap-4 text-xs font-mono text-muted-foreground">
                            <span>📂 {drill.targetCategory}</span>
                            {drill.timeLimit && <span>⏱ {drill.timeLimit}s/item</span>}
                            <span>🔄 {drill.repetitionsRequired} reps</span>
                        </div>
                    </div>

                    {/* Content Section */}
                    {drill.content && (
                        <div className="space-y-2">
                            <h4 className="font-mono text-sm font-bold">CONTENT</h4>
                            <div className="p-4 border rounded-lg bg-muted/30">
                                <pre className="font-mono text-xs whitespace-pre-wrap break-words">
                                    {drill.content}
                                </pre>
                            </div>
                        </div>
                    )}

                    {/* Attachments Section */}
                    {drill.attachments && drill.attachments.length > 0 && (
                        <div className="space-y-2">
                            <h4 className="font-mono text-sm font-bold">
                                ATTACHMENTS ({drill.attachments.length})
                            </h4>
                            <div className="grid gap-2">
                                {drill.attachments.map((attachment) => (
                                    <div
                                        key={attachment.id}
                                        className="flex items-center gap-3 p-3 border rounded-lg bg-muted/30"
                                    >
                                        <Badge variant="outline" className="font-mono text-xs capitalize">
                                            {attachment.type === 'youtube' ? '▶️ YouTube' :
                                                attachment.type === 'video' ? '🎬 Video' :
                                                    attachment.type === 'audio' ? '🎵 Audio' :
                                                        attachment.type === 'image' ? '🖼️ Image' :
                                                            attachment.type === 'document' ? '📄 Doc' :
                                                                '🔗 Link'}
                                        </Badge>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-mono text-xs font-medium truncate">
                                                {attachment.title || 'Untitled'}
                                            </p>
                                            {attachment.description && (
                                                <p className="font-mono text-xs text-muted-foreground truncate">
                                                    {attachment.description}
                                                </p>
                                            )}
                                        </div>
                                        {attachment.duration && (
                                            <span className="font-mono text-xs text-muted-foreground">
                                                {attachment.duration}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Exercises List */}
                    <div className="space-y-4">
                        <h4 className="font-mono text-sm font-bold">EXERCISES</h4>
                        {drill.items.map((exercise, idx) => (
                            <div key={exercise.id} className="p-4 border rounded-lg space-y-3">
                                <div className="flex items-start gap-2">
                                    <span className="font-mono text-xs text-terminal-cyan font-bold flex-shrink-0">
                                        #{idx + 1}
                                    </span>
                                    <p className="font-mono text-sm break-words flex-1">
                                        {exercise.prompt}
                                    </p>
                                </div>

                                <div className="pl-6 font-mono text-xs">
                                    <div className="flex items-center gap-2 text-terminal-green">
                                        <CheckCircle className="h-3 w-3 flex-shrink-0" />
                                        <span className="break-words">Answer: {exercise.correctAnswer}</span>
                                    </div>
                                </div>

                                {exercise.alternatives && exercise.alternatives.length > 0 && (
                                    <div className="pl-6 space-y-1">
                                        <p className="font-mono text-xs text-muted-foreground">Wrong alternatives:</p>
                                        {exercise.alternatives.map((alt, i) => (
                                            <div key={i} className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                                                <XCircle className="h-3 w-3 flex-shrink-0 opacity-50" />
                                                <span className="break-words">{alt}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {exercise.explanation && (
                                    <div className="pl-6 p-2 bg-muted/50 rounded text-xs font-mono text-muted-foreground">
                                        💡 {exercise.explanation}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} className="font-mono text-xs">
                        Close
                    </Button>
                    <Button onClick={() => {
                        onOpenChange(false);
                        onEdit(drill);
                    }} className="font-mono text-xs">
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit Drill
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
