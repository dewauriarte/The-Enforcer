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
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
    HelpCircle, 
    Clock, 
    Trophy, 
    Shuffle, 
    CheckCircle2, 
    XCircle,
    ChevronDown,
    ChevronUp,
    Eye
} from 'lucide-react';
import type { Quiz, QuizQuestion } from '@/types';

interface QuizPreviewProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    quiz: Quiz | null;
}

export function QuizPreview({ open, onOpenChange, quiz }: QuizPreviewProps) {
    const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);

    if (!quiz) return null;
    const canShowFeedback = !!quiz.showFeedback;

    const renderQuestionBody = (question: QuizQuestion) => {
        if (question.type === 'multiple_choice' || question.type === 'multiple_select') {
            return (
                <div className="grid gap-2">
                    {question.options?.map((option, optIndex) => {
                        const isCorrect = canShowFeedback && (question.type === 'multiple_choice' 
                            ? option === question.correctAnswer
                            : (question.correctAnswer as any)?.includes(option));
                        const optionImage = question.optionImages?.[optIndex];
                        const optionAudio = question.optionAudios?.[optIndex];

                        return (
                            <div 
                                key={optIndex} 
                                className={`space-y-2 p-2 rounded text-xs font-mono border ${
                                    isCorrect 
                                        ? 'bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400' 
                                        : 'bg-background border-border text-muted-foreground'
                                }`}
                            >
                                <div className="flex items-center gap-2">
                                    {isCorrect ? (
                                        <CheckCircle2 className="h-3 w-3 shrink-0" />
                                    ) : (
                                        <div className="h-3 w-3" />
                                    )}
                                    <span>{option}</span>
                                </div>
                                {optionImage && (
                                    <img
                                        src={optionImage}
                                        alt="Option"
                                        className="max-h-40 rounded border border-border object-contain bg-black/5"
                                    />
                                )}
                                {optionAudio && (
                                    <audio controls src={optionAudio} className="w-full" />
                                )}
                            </div>
                        );
                    })}
                </div>
            );
        }

        if (question.type === 'true_false') {
            return (
                <div className="flex gap-2">
                    {['True', 'False'].map((opt) => (
                        <div 
                            key={opt}
                            className={`px-3 py-1.5 rounded text-xs font-mono border ${
                                canShowFeedback && opt === question.correctAnswer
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

        if (question.type === 'matching') {
            const pairs = question.matchingPairs || [];
            return (
                <div className="grid gap-2">
                    {pairs.length ? (
                        pairs.map((p, i) => (
                            <div key={i} className="grid grid-cols-2 gap-2 text-xs font-mono">
                                <div className="p-2 rounded border bg-background">{p.left || '—'}</div>
                                <div className="p-2 rounded border bg-background">{p.right || '—'}</div>
                            </div>
                        ))
                    ) : (
                        <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                            No matching pairs configured.
                        </div>
                    )}
                </div>
            );
        }

        if (question.type === 'ordering') {
            const items = question.orderingItems || [];
            return (
                <ol className="list-decimal pl-5 space-y-1 font-mono text-xs">
                    {items.length ? (
                        items.map((it, i) => <li key={i}>{it || '—'}</li>)
                    ) : (
                        <li className="text-muted-foreground">No ordering items configured.</li>
                    )}
                </ol>
            );
        }

        if (question.type === 'categorize') {
            const categories = (question.categories || []).map((c) => c.trim()).filter(Boolean);
            const items = question.categoryItems || [];
            if (!canShowFeedback) {
                return (
                    <div className="space-y-2">
                        <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                            Feedback is hidden for this quiz.
                        </div>
                        {categories.length > 0 && (
                            <div className="space-y-1">
                                <p className="font-mono text-xs font-bold text-muted-foreground">CATEGORIES:</p>
                                <div className="flex flex-wrap gap-2">
                                    {categories.map((c) => (
                                        <Badge key={c} variant="outline" className="font-mono text-xs">
                                            {c}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                );
            }
            return (
                <div className="grid gap-3">
                    {categories.length ? (
                        categories.map((cat) => (
                            <div key={cat} className="space-y-2">
                                <Badge variant="secondary" className="font-mono text-xs">{cat}</Badge>
                                <div className="grid gap-1">
                                    {items.filter((it) => it.category?.trim() === cat).map((it, i) => (
                                        <div key={i} className="p-2 rounded border bg-background text-xs font-mono">
                                            {it.item || '—'}
                                        </div>
                                    ))}
                                    {items.filter((it) => it.category?.trim() === cat).length === 0 && (
                                        <div className="text-xs font-mono text-muted-foreground">No items.</div>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                            No categories configured.
                        </div>
                    )}
                </div>
            );
        }

        if (question.type === 'slider') {
            return canShowFeedback ? (
                <div className="space-y-2 font-mono text-xs">
                    <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="font-mono text-xs">
                            Min: {question.sliderMin ?? 0}
                        </Badge>
                        <Badge variant="outline" className="font-mono text-xs">
                            Max: {question.sliderMax ?? 0}
                        </Badge>
                        <Badge variant="outline" className="font-mono text-xs">
                            Step: {question.sliderStep ?? 1}
                        </Badge>
                        <Badge variant="outline" className="font-mono text-xs">
                            Tolerance: ±{question.sliderTolerance ?? 0}
                        </Badge>
                    </div>
                    <div className="p-2 rounded bg-background border">
                        <span className="text-muted-foreground">Correct Value: </span>
                        <span className="text-green-600 dark:text-green-400 font-medium">
                            {typeof question.sliderCorrectValue === 'number' ? question.sliderCorrectValue : '—'}
                        </span>
                    </div>
                </div>
            ) : (
                <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                    Feedback is hidden for this quiz.
                </div>
            );
        }

        if (question.type === 'hotspot') {
            if (!question.questionImageUrl) {
                return (
                    <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                        Hotspot requires an image.
                    </div>
                );
            }
            const coords = canShowFeedback ? question.hotspotCoordinates : undefined;
            return (
                <div className="space-y-2">
                    <div className="relative w-full aspect-video bg-black/5 rounded border overflow-hidden">
                        <img
                            src={question.questionImageUrl}
                            alt="Hotspot"
                            className="w-full h-full object-contain"
                        />
                        {coords && (
                            <div
                                className="absolute border-2 border-terminal-red rounded-full bg-terminal-red/20 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                                style={{
                                    left: `${coords.x}%`,
                                    top: `${coords.y}%`,
                                    width: `${coords.radius * 2}%`,
                                    height: `${coords.radius * 2}%`,
                                }}
                            />
                        )}
                    </div>
                    {!canShowFeedback && (
                        <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                            Feedback is hidden for this quiz.
                        </div>
                    )}
                </div>
            );
        }

        if (question.type === 'poll') {
            const options = (question.options || []).map((o) => o.trim()).filter(Boolean);
            return (
                <div className="space-y-2">
                    <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                        Poll question: no correct answer, no scoring.
                    </div>
                    <div className="grid gap-2">
                        {options.map((opt, i) => (
                            <div key={i} className="p-2 rounded border bg-background text-xs font-mono">
                                {opt}
                            </div>
                        ))}
                        {options.length === 0 && (
                            <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                                No options configured.
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        return canShowFeedback ? (
            <div className="p-2 rounded bg-background border text-xs font-mono">
                <span className="text-muted-foreground">Correct Answer: </span>
                <span className="text-green-600 dark:text-green-400 font-medium">
                    {Array.isArray(question.correctAnswer) 
                        ? question.correctAnswer.join(', ') 
                        : String(question.correctAnswer)}
                </span>
            </div>
        ) : (
            <div className="p-2 rounded bg-background border text-xs font-mono text-muted-foreground">
                Feedback is hidden for this quiz.
            </div>
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-3xl w-[95vw] flex flex-col">
                <DialogHeader className="flex-shrink-0">
                    <DialogTitle className="font-mono text-terminal-cyan flex items-center gap-2">
                        <Eye className="h-5 w-5" />
                        QUIZ PREVIEW
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Read-only view of quiz content and settings
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto pr-2">
                    <div className="space-y-6">
                        {/* Header Info */}
                        <div className="space-y-4">
                            <div>
                                <h2 className="font-mono text-xl font-bold">{quiz.title}</h2>
                                <p className="font-mono text-sm text-muted-foreground mt-1">
                                    {quiz.description || 'No description provided.'}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <Badge variant="outline" className="font-mono text-xs">
                                    {quiz.type.replace('_', ' ').toUpperCase()}
                                </Badge>
                                <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                                    <Trophy className="h-3 w-3" />
                                    Pass: {quiz.passingScore}%
                                </Badge>
                                {quiz.shuffleQuestions && (
                                    <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                                        <Shuffle className="h-3 w-3" />
                                        Shuffle Qs
                                    </Badge>
                                )}
                                {quiz.shuffleOptions && (
                                    <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                                        <Shuffle className="h-3 w-3" />
                                        Shuffle Options
                                    </Badge>
                                )}
                                {quiz.defaultQuestionTime && (
                                    <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {quiz.defaultQuestionTime}s/Q
                                    </Badge>
                                )}
                                {quiz.speedBonusEnabled && (
                                    <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                                        <Trophy className="h-3 w-3" />
                                        Speed Bonus
                                    </Badge>
                                )}
                                {quiz.streakBonusEnabled && (
                                    <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                                        <Trophy className="h-3 w-3" />
                                        Streak Bonus
                                    </Badge>
                                )}
                                {quiz.showLeaderboard && (
                                    <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                                        <Eye className="h-3 w-3" />
                                        Leaderboard
                                    </Badge>
                                )}
                                {quiz.liveMode && (
                                    <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                                        <Eye className="h-3 w-3" />
                                        Live Mode
                                    </Badge>
                                )}
                                {typeof quiz.maxAttempts === 'number' && (
                                    <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                                        <HelpCircle className="h-3 w-3" />
                                        Attempts: {quiz.maxAttempts}
                                    </Badge>
                                )}
                                {!canShowFeedback && (
                                    <Badge variant="outline" className="font-mono text-xs flex items-center gap-1">
                                        <XCircle className="h-3 w-3" />
                                        Feedback Hidden
                                    </Badge>
                                )}
                            </div>
                        </div>

                        <Separator />

                        {/* Questions List */}
                        <div className="space-y-3">
                            <h3 className="font-mono text-sm font-bold text-muted-foreground">
                                QUESTIONS ({quiz.questions.length})
                            </h3>
                            
                            {quiz.questions.map((question, index) => (
                                <Card key={question.id} className="overflow-hidden">
                                    <CardHeader 
                                        className="py-3 px-4 cursor-pointer hover:bg-accent/30 transition-colors"
                                        onClick={() => setExpandedQuestion(expandedQuestion === question.id ? null : question.id)}
                                    >
                                        <div className="flex items-start gap-3">
                                            <Badge variant="secondary" className="font-mono text-xs mt-0.5">
                                                Q{index + 1}
                                            </Badge>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-mono text-sm font-medium line-clamp-2">
                                                    {question.question}
                                                </p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Badge variant="outline" className="text-[10px] h-5">
                                                        {question.type.replace('_', ' ')}
                                                    </Badge>
                                                    <span className="text-[10px] text-muted-foreground font-mono">
                                                        {question.points} pts
                                                    </span>
                                                </div>
                                            </div>
                                            {expandedQuestion === question.id ? (
                                                <ChevronUp className="h-4 w-4 text-muted-foreground" />
                                            ) : (
                                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                            )}
                                        </div>
                                    </CardHeader>
                                    
                                    {expandedQuestion === question.id && (
                                        <CardContent className="pt-0 pb-4 px-4 bg-accent/10">
                                            <div className="mt-3 space-y-3 pl-9">
                                                {(question.questionImageUrl || question.questionAudioUrl) && (
                                                    <div className="space-y-2">
                                                        <p className="font-mono text-xs font-bold text-muted-foreground">MEDIA:</p>
                                                        {question.questionImageUrl && (
                                                            <img
                                                                src={question.questionImageUrl}
                                                                alt="Question"
                                                                className="max-h-72 rounded border border-border object-contain bg-black/5"
                                                            />
                                                        )}
                                                        {question.questionAudioUrl && (
                                                            <audio controls src={question.questionAudioUrl} className="w-full" />
                                                        )}
                                                    </div>
                                                )}

                                                <div className="flex flex-wrap gap-2">
                                                    {typeof question.timeLimit === 'number' && (
                                                        <Badge variant="outline" className="font-mono text-[10px]">
                                                            {question.timeLimit}s
                                                        </Badge>
                                                    )}
                                                    {question.bonusTimePoints && (
                                                        <Badge variant="outline" className="font-mono text-[10px]">
                                                            Speed Bonus
                                                        </Badge>
                                                    )}
                                                    {question.category && (
                                                        <Badge variant="outline" className="font-mono text-[10px]">
                                                            {question.category}
                                                        </Badge>
                                                    )}
                                                    <Badge variant="outline" className="font-mono text-[10px]">
                                                        Diff {question.difficulty}
                                                    </Badge>
                                                </div>

                                                {/* Options / Answer */}
                                                <div className="space-y-2">
                                                    <p className="font-mono text-xs font-bold text-muted-foreground">OPTIONS / ANSWER:</p>
                                                    {renderQuestionBody(question)}
                                                </div>

                                                {/* Explanation */}
                                                {canShowFeedback && question.explanation && (
                                                    <div className="space-y-1">
                                                        <p className="font-mono text-xs font-bold text-muted-foreground">EXPLANATION:</p>
                                                        <p className="font-mono text-xs text-muted-foreground italic">
                                                            {question.explanation}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    )}
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
