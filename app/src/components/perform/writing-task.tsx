// ============================================
// WRITING TASK COMPONENT
// Timed writing + word count + AI evaluation
// ============================================

'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { AIRequestContext, PerformTask, CEFRLevel, PerformEvaluation } from '@/types';
import { useAuth } from '@/lib/firebase/auth';
import {
    PenLine,
    Timer,
    Loader2,
    CheckCircle,
    XCircle,
    AlertTriangle,
    RotateCcw,
    Send,
    Play,
    Target,
    Flame,
    Award,
    Edit3,
    FileText,
} from 'lucide-react';

// ============================================
// TYPES
// ============================================

interface WritingTaskProps {
    task: PerformTask;
    userLevel: CEFRLevel;
    aiContext?: AIRequestContext;
    onComplete: (result: WritingResult) => void;
    onBack?: () => void;
}

export interface WritingResult {
    taskId: string;
    text: string;
    timeSpent: number;
    wordCount: number;
    evaluation: PerformEvaluation | null;
    passed: boolean;
}

// ============================================
// TIMER COMPONENT
// ============================================

function TaskTimer({ 
    timeRemaining, 
    totalTime, 
    isWarning 
}: { 
    timeRemaining: number; 
    totalTime: number; 
    isWarning: boolean;
}) {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    const percentage = (timeRemaining / totalTime) * 100;

    return (
        <div className={`flex items-center gap-2 ${isWarning ? 'text-[#ff0033] animate-pulse' : 'text-[#00ff41]'}`}>
            <Timer className="w-5 h-5" />
            <span className="font-mono text-xl font-bold">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <div className="w-24 h-2 bg-zinc-800">
                <div 
                    className={`h-full transition-all ${isWarning ? 'bg-[#ff0033]' : 'bg-[#00ff41]'}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

// ============================================
// WORD COUNT INDICATOR
// ============================================

function WordCountIndicator({ 
    current, 
    min, 
    max 
}: { 
    current: number; 
    min?: number; 
    max?: number;
}) {
    let status: 'low' | 'good' | 'high' | 'none' = 'none';
    
    if (min && current < min) {
        status = 'low';
    } else if (max && current > max) {
        status = 'high';
    } else if (min || max) {
        status = 'good';
    }

    const colorClass = {
        'low': 'text-[#ffa500]',
        'good': 'text-[#00ff41]',
        'high': 'text-[#ff0033]',
        'none': 'text-zinc-400',
    }[status];

    return (
        <div className={`flex items-center gap-2 ${colorClass}`}>
            <FileText className="w-4 h-4" />
            <span className="font-mono font-bold">{current}</span>
            {(min || max) && (
                <span className="text-zinc-500 text-sm">
                    / {min && max ? `${min}-${max}` : min ? `${min}+` : `max ${max}`}
                </span>
            )}
            {status === 'low' && <span className="text-xs">(need more)</span>}
            {status === 'high' && <span className="text-xs">(too long)</span>}
        </div>
    );
}

// ============================================
// EVALUATION DISPLAY COMPONENT
// ============================================

function EvaluationDisplay({ evaluation }: { evaluation: PerformEvaluation }) {
    const { assessment, errors, strengths, areasForImprovement, drillCommand, verdict, progressNote, correctedVersion } = evaluation;

    const scoreColor = assessment.overallScore >= 70 ? 'text-[#00ff41]' : assessment.overallScore >= 50 ? 'text-[#ffa500]' : 'text-[#ff0033]';

    return (
        <div className="space-y-6">
            {/* Overall Score */}
            <div className="text-center">
                <p className={`text-6xl font-bold ${scoreColor}`}>
                    {assessment.overallScore}%
                </p>
                <p className="text-zinc-500 mt-2">
                    CEFR: {assessment.estimatedCEFR} | ILR: {assessment.estimatedILR}
                </p>
            </div>

            {/* Verdict */}
            <div className={`p-4 border ${assessment.overallScore >= 70 ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                <p className="text-white font-bold">{verdict}</p>
            </div>

            {/* Score Breakdown */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                    { label: 'Fluency', score: assessment.fluencyScore },
                    { label: 'Accuracy', score: assessment.accuracyScore },
                    { label: 'Vocabulary', score: assessment.lexicalScore },
                    { label: 'Coherence', score: assessment.coherenceScore },
                    { label: 'Task', score: assessment.taskCompletionScore },
                ].map(({ label, score }) => (
                    <div key={label} className="p-3 border border-zinc-800 bg-black/40 text-center">
                        <p className="text-2xl font-bold text-white">{score}/10</p>
                        <p className="text-xs text-zinc-500">{label.toUpperCase()}</p>
                    </div>
                ))}
            </div>

            {/* Strengths */}
            {strengths.length > 0 && (
                <div>
                    <h4 className="text-[#00ff41] font-bold mb-2 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        STRENGTHS
                    </h4>
                    <ul className="space-y-1">
                        {strengths.map((s, i) => (
                            <li key={i} className="text-zinc-300 text-sm pl-4 border-l-2 border-[#00ff41]">
                                {s}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Errors */}
            {errors.length > 0 && (
                <div>
                    <h4 className="text-[#ff0033] font-bold mb-2 flex items-center gap-2">
                        <XCircle className="w-4 h-4" />
                        ERRORS IDENTIFIED ({errors.length})
                    </h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                        {errors.map((error, i) => (
                            <div key={i} className="p-3 border border-zinc-800 bg-zinc-900/50">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs px-2 py-0.5 bg-[#ff0033]/20 text-[#ff0033] uppercase">
                                        {error.category}
                                    </span>
                                    <span className="text-xs text-zinc-500">
                                        Severity: {error.severity}/5
                                    </span>
                                </div>
                                <p className="text-[#ff0033] line-through text-sm">{error.bad}</p>
                                <p className="text-[#00ff41] text-sm">{error.good}</p>
                                <p className="text-zinc-400 text-xs mt-1">{error.reason}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Areas for Improvement */}
            {areasForImprovement.length > 0 && (
                <div>
                    <h4 className="text-[#ffa500] font-bold mb-2 flex items-center gap-2">
                        <Target className="w-4 h-4" />
                        FOCUS AREAS
                    </h4>
                    <ul className="space-y-1">
                        {areasForImprovement.map((area, i) => (
                            <li key={i} className="text-zinc-300 text-sm pl-4 border-l-2 border-[#ffa500]">
                                {area}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Drill Command */}
            {drillCommand && (
                <div className="p-4 border border-[#ff0033] bg-[#ff0033]/5">
                    <h4 className="text-[#ff0033] font-bold mb-2 flex items-center gap-2">
                        <Flame className="w-4 h-4" />
                        DRILL ASSIGNMENT
                    </h4>
                    <p className="text-white font-mono">{drillCommand.instruction}</p>
                    <p className="text-zinc-400 text-sm mt-2">
                        Pattern: <span className="text-[#ff0033]">{drillCommand.pattern}</span>
                    </p>
                    <p className="text-zinc-400 text-sm">
                        Repetitions: <span className="text-[#ff0033]">{drillCommand.repetitions}x</span>
                    </p>
                </div>
            )}

            {/* Corrected Version */}
            {correctedVersion && (
                <div>
                    <h4 className="text-zinc-400 font-bold mb-2 flex items-center gap-2">
                        <Edit3 className="w-4 h-4" />
                        CORRECTED VERSION
                    </h4>
                    <div className="p-4 border border-zinc-700 bg-zinc-900/50 max-h-60 overflow-y-auto">
                        <p className="text-[#00ff41] whitespace-pre-wrap">{correctedVersion}</p>
                    </div>
                </div>
            )}

            {/* Progress Note */}
            <div className="p-4 border border-zinc-700 bg-zinc-900/30">
                <h4 className="text-zinc-400 font-bold mb-2 flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    PATH TO NEXT LEVEL
                </h4>
                <p className="text-zinc-300 text-sm">{progressNote}</p>
            </div>
        </div>
    );
}

// ============================================
// MAIN WRITING TASK COMPONENT
// ============================================

export function WritingTask({ task, userLevel, aiContext, onComplete, onBack }: WritingTaskProps) {
    const { user } = useAuth();
    // Writing state
    const [text, setText] = useState('');
    const [hasStarted, setHasStarted] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    
    // Timer state
    const [timeRemaining, setTimeRemaining] = useState(task.timeLimit);
    const [timeSpent, setTimeSpent] = useState(0);
    
    // Evaluation state
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [evaluation, setEvaluation] = useState<PerformEvaluation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [repeatTargetText, setRepeatTargetText] = useState('');
    const [repeatRemaining, setRepeatRemaining] = useState(0);
    const [repeatAttemptText, setRepeatAttemptText] = useState('');
    const [isCheckingRepeat, setIsCheckingRepeat] = useState(false);
    const [repeatLastCheck, setRepeatLastCheck] = useState<PerformEvaluation | null>(null);
    const [repeatChecksPassed, setRepeatChecksPassed] = useState(0);

    // Refs
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Word count
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

    // Check word requirements
    const meetsMinWords = !task.minWords || wordCount >= task.minWords;
    const meetsMaxWords = !task.maxWords || wordCount <= task.maxWords;

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    useEffect(() => {
        if (!evaluation) return;
        const targetText = String(evaluation.repeat?.targetText || evaluation.correctedVersion || '').trim();
        const reps = Math.max(1, Math.min(20, Number(evaluation.repeat?.repetitions ?? evaluation.drillCommand?.repetitions ?? 5)));
        setRepeatTargetText(targetText);
        setRepeatRemaining(reps);
        setRepeatAttemptText('');
        setRepeatLastCheck(null);
        setRepeatChecksPassed(0);
    }, [evaluation]);

    // Timer effect
    useEffect(() => {
        if (hasStarted && !isFinished && timeRemaining > 0) {
            timerRef.current = setInterval(() => {
                setTimeRemaining(prev => {
                    if (prev <= 1) {
                        // Time's up
                        handleTimeUp();
                        return 0;
                    }
                    return prev - 1;
                });
                setTimeSpent(prev => prev + 1);
            }, 1000);

            return () => {
                if (timerRef.current) clearInterval(timerRef.current);
            };
        }
    }, [hasStarted, isFinished, timeRemaining]);

    // Start writing
    const startWriting = () => {
        setHasStarted(true);
        // Focus textarea
        setTimeout(() => {
            textareaRef.current?.focus();
        }, 100);
    };

    // Handle time up
    const handleTimeUp = () => {
        if (timerRef.current) clearInterval(timerRef.current);
        setIsFinished(true);
    };

    // Finish writing manually
    const finishWriting = () => {
        if (timerRef.current) clearInterval(timerRef.current);
        setIsFinished(true);
    };

    // Reset task
    const resetTask = () => {
        setText('');
        setTimeRemaining(task.timeLimit);
        setTimeSpent(0);
        setHasStarted(false);
        setIsFinished(false);
        setEvaluation(null);
        setError(null);
        setRepeatTargetText('');
        setRepeatRemaining(0);
        setRepeatAttemptText('');
        setRepeatLastCheck(null);
        setRepeatChecksPassed(0);
    };

    const checkRepeat = async () => {
        if (!evaluation) return;
        if (!repeatAttemptText.trim()) return;
        if (!repeatTargetText.trim()) {
            setError('Missing corrected target text. Please try again.');
            return;
        }

        setIsCheckingRepeat(true);
        setError(null);
        try {
            if (!user) {
                throw new Error('User not authenticated');
            }

            const token = await user.getIdToken();
            const response = await fetch('/api/ai/evaluate-perform', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    taskType: 'writing',
                    prompt: `Rewrite this exactly as corrected:\n${repeatTargetText}`,
                    userResponse: repeatAttemptText,
                    userLevel,
                    timeSpent: 1,
                    wordCount: repeatAttemptText.trim().split(/\s+/).length,
                    mode: 'repeat_correction',
                    expectedText: repeatTargetText,
                    aiContext,
                }),
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data?.error || 'Repeat check failed');
            }

            const nextEval: PerformEvaluation | undefined = data?.evaluation;
            if (!nextEval) throw new Error('Repeat check failed');

            setRepeatLastCheck(nextEval);
            const passed = !!nextEval.repeatCheck?.passed;
            if (passed) {
                setRepeatChecksPassed((prev) => prev + 1);
                setRepeatRemaining((prev) => Math.max(0, prev - 1));
                setRepeatAttemptText('');
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to check repetition.');
        } finally {
            setIsCheckingRepeat(false);
        }
    };

    // Submit for evaluation
    const submitForEvaluation = async () => {
        if (!text.trim()) {
            setError('Please write something before submitting.');
            return;
        }

        setIsEvaluating(true);
        setError(null);

        try {
            if (!user) {
                throw new Error('User not authenticated');
            }

            const token = await user.getIdToken();
            const response = await fetch('/api/ai/evaluate-perform', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    taskType: 'writing',
                    prompt: task.prompt,
                    userResponse: text,
                    userLevel,
                    timeSpent,
                    wordCount,
                    minWords: task.minWords,
                    maxWords: task.maxWords,
                    rubric: task.rubric,
                    aiContext,
                }),
            });

            if (!response.ok) {
                throw new Error('Evaluation request failed');
            }

            const data = await response.json();
            
            if (data.success && data.evaluation) {
                setEvaluation(data.evaluation);
            } else {
                throw new Error(data.error || 'Evaluation failed');
            }
        } catch (err) {
            console.error('Evaluation error:', err);
            setError('Failed to evaluate response. Please try again.');
        } finally {
            setIsEvaluating(false);
        }
    };

    // Complete and return result
    const handleComplete = () => {
        const result: WritingResult = {
            taskId: task.id,
            text,
            timeSpent,
            wordCount,
            evaluation,
            passed: evaluation ? evaluation.assessment.overallScore >= 60 : false,
        };
        onComplete(result);
    };

    // Render evaluation results
    if (evaluation) {
        const canContinue = repeatRemaining <= 0;
        return (
            <div className="space-y-6 font-mono">
                <Card className={`border-${evaluation.assessment.overallScore >= 60 ? '[#00ff41]' : '[#ff0033]'}`}>
                    <CardHeader>
                        <CardTitle className={`text-${evaluation.assessment.overallScore >= 60 ? '[#00ff41]' : '[#ff0033]'} text-center text-xl`}>
                            WRITING EVALUATION COMPLETE
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {/* Show user's original text */}
                        <div className="mb-6">
                            <h4 className="text-zinc-400 text-sm mb-2">YOUR RESPONSE:</h4>
                            <div className="p-4 border border-zinc-700 bg-black/40 max-h-40 overflow-y-auto">
                                <p className="text-zinc-300 whitespace-pre-wrap text-sm">{text}</p>
                            </div>
                            <p className="text-zinc-500 text-xs mt-1">
                                {wordCount} words | {Math.floor(timeSpent / 60)}:{String(timeSpent % 60).padStart(2, '0')} elapsed
                            </p>
                        </div>

                        <EvaluationDisplay evaluation={evaluation} />

                        {repeatTargetText && (
                            <div className="mt-8 p-4 border border-[#ffa500] bg-[#ffa500]/5 space-y-3">
                                <div className="flex items-center justify-between gap-3 flex-wrap">
                                    <h4 className="text-[#ffa500] font-bold">REPETICIÓN OBLIGATORIA</h4>
                                    <div className="text-xs text-zinc-400">
                                        Restantes: <span className="text-[#ffa500] font-bold">{repeatRemaining}</span> · Aprobadas: {repeatChecksPassed}
                                    </div>
                                </div>

                                <div className="p-3 border border-zinc-700 bg-zinc-900/50">
                                    <p className="text-zinc-400 text-xs mb-2">Texto correcto a reescribir:</p>
                                    <p className="text-[#00ff41] whitespace-pre-wrap">{repeatTargetText}</p>
                                </div>

                                <div className="flex items-center gap-2 flex-wrap">
                                    <Button
                                        onClick={checkRepeat}
                                        disabled={isCheckingRepeat || !repeatAttemptText.trim() || repeatRemaining <= 0}
                                        className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:opacity-80 rounded-none"
                                    >
                                        {isCheckingRepeat ? (
                                            <>
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                Checking...
                                            </>
                                        ) : (
                                            <>
                                                <Send className="w-4 h-4 mr-2" />
                                                Enviar repetición
                                            </>
                                        )}
                                    </Button>
                                </div>

                                <Textarea
                                    value={repeatAttemptText}
                                    onChange={(e) => setRepeatAttemptText(e.target.value)}
                                    placeholder="Reescribe aquí exactamente la versión corregida..."
                                    className="min-h-[120px] font-mono text-sm rounded-none"
                                    disabled={repeatRemaining <= 0}
                                />

                                {repeatLastCheck?.repeatCheck && (
                                    <div className={`p-3 border ${repeatLastCheck.repeatCheck.passed ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                                        <div className="flex items-center justify-between gap-3 flex-wrap">
                                            <p className="text-white font-bold">
                                                {repeatLastCheck.repeatCheck.passed ? '✓ Aprobado' : '✗ No aprobado'}
                                            </p>
                                            <p className="text-xs text-zinc-300">
                                                Similaridad: <span className="font-bold">{repeatLastCheck.repeatCheck.similarity}</span>/100
                                            </p>
                                        </div>
                                        {repeatLastCheck.repeatCheck.notes?.length > 0 && (
                                            <ul className="mt-2 space-y-1">
                                                {repeatLastCheck.repeatCheck.notes.map((n, idx) => (
                                                    <li key={idx} className="text-xs text-zinc-200">{n}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                        
                        <div className="flex gap-4 justify-center mt-8">
                            <Button
                                onClick={resetTask}
                                className="bg-zinc-800 text-white border border-zinc-700 hover:bg-zinc-700 rounded-none"
                            >
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Try Again
                            </Button>
                            <Button
                                onClick={handleComplete}
                                disabled={!canContinue}
                                className={`${evaluation.assessment.overallScore >= 60 
                                    ? 'bg-[#00ff41]/20 text-[#00ff41] border-[#00ff41]' 
                                    : 'bg-[#ff0033]/20 text-[#ff0033] border-[#ff0033]'
                                } border hover:opacity-80 rounded-none`}
                            >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Continue
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Pre-start screen
    if (!hasStarted) {
        return (
            <div className="space-y-6 font-mono">
                {/* Task Info */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="py-8">
                        <div className="text-center mb-6">
                            <PenLine className="w-16 h-16 mx-auto mb-4 text-[#ff0033]" />
                            <h2 className="text-2xl font-bold text-white mb-2">{task.title}</h2>
                            <p className="text-zinc-400">WRITING TASK</p>
                        </div>

                        <div className="max-w-xl mx-auto space-y-4">
                            <div className="p-4 border border-zinc-700 bg-black/40">
                                <p className="text-zinc-300 text-lg">{task.prompt}</p>
                            </div>

                            {task.instructions && (
                                <p className="text-zinc-500 text-sm italic">{task.instructions}</p>
                            )}

                            <div className="grid grid-cols-3 gap-4 text-center">
                                <div className="p-3 border border-zinc-800">
                                    <p className="text-2xl font-bold text-white">
                                        {Math.floor(task.timeLimit / 60)}:{String(task.timeLimit % 60).padStart(2, '0')}
                                    </p>
                                    <p className="text-xs text-zinc-500">TIME LIMIT</p>
                                </div>
                                <div className="p-3 border border-zinc-800">
                                    <p className="text-2xl font-bold text-white">
                                        {task.minWords || '-'}{task.maxWords ? `-${task.maxWords}` : '+'}
                                    </p>
                                    <p className="text-xs text-zinc-500">WORD COUNT</p>
                                </div>
                                <div className="p-3 border border-zinc-800">
                                    <p className="text-2xl font-bold text-white">{task.cefrLevel}</p>
                                    <p className="text-xs text-zinc-500">TARGET LEVEL</p>
                                </div>
                            </div>

                            <Button
                                onClick={startWriting}
                                className="w-full bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033] hover:bg-[#ff0033]/30 rounded-none py-6 text-lg"
                            >
                                <Play className="w-6 h-6 mr-2" />
                                Start Writing
                            </Button>

                            {onBack && (
                                <Button
                                    onClick={onBack}
                                    variant="ghost"
                                    className="w-full text-zinc-500 hover:text-white"
                                >
                                    Back
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Active writing screen
    return (
        <div className="space-y-6 font-mono">
            {/* Task Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-[#ff0033] font-bold tracking-wider">
                        WRITING TASK
                    </h2>
                    <p className="text-xs text-zinc-500">
                        Level: {task.cefrLevel}
                    </p>
                </div>
                <TaskTimer 
                    timeRemaining={timeRemaining} 
                    totalTime={task.timeLimit}
                    isWarning={timeRemaining < 60}
                />
            </div>

            {/* Task Prompt */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardContent className="py-4">
                    <h3 className="text-white font-bold mb-2">{task.title}</h3>
                    <p className="text-zinc-300">{task.prompt}</p>
                </CardContent>
            </Card>

            {/* Writing Area */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardContent className="py-4 space-y-4">
                    <div className="flex items-center justify-between">
                        <label className="text-zinc-400 text-sm">Your Response</label>
                        <WordCountIndicator 
                            current={wordCount} 
                            min={task.minWords} 
                            max={task.maxWords} 
                        />
                    </div>

                    <Textarea
                        ref={textareaRef}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        disabled={isFinished}
                        placeholder="Start writing your response..."
                        className="bg-zinc-900 border-zinc-700 text-white min-h-[300px] text-lg leading-relaxed"
                    />

                    {/* Error Message */}
                    {error && (
                        <div className="flex items-center gap-2 p-3 border border-[#ff0033] bg-[#ff0033]/10">
                            <AlertTriangle className="w-5 h-5 text-[#ff0033]" />
                            <p className="text-[#ff0033] text-sm">{error}</p>
                        </div>
                    )}

                    {/* Word count warning */}
                    {!meetsMinWords && task.minWords && (
                        <p className="text-[#ffa500] text-sm">
                            You need at least {task.minWords - wordCount} more words.
                        </p>
                    )}
                    {!meetsMaxWords && task.maxWords && (
                        <p className="text-[#ff0033] text-sm">
                            You are {wordCount - task.maxWords} words over the limit.
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-end">
                {!isFinished ? (
                    <>
                        <Button
                            onClick={resetTask}
                            variant="outline"
                            className="border-zinc-700 text-zinc-400 hover:text-white rounded-none"
                        >
                            <RotateCcw className="w-4 h-4 mr-2" />
                            Reset
                        </Button>
                        <Button
                            onClick={finishWriting}
                            disabled={!text.trim()}
                            className="bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41] hover:bg-[#00ff41]/30 rounded-none"
                        >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Done Writing
                        </Button>
                    </>
                ) : (
                    <>
                        <Button
                            onClick={resetTask}
                            variant="outline"
                            className="border-zinc-700 text-zinc-400 hover:text-white rounded-none"
                        >
                            <RotateCcw className="w-4 h-4 mr-2" />
                            Start Over
                        </Button>
                        <Button
                            onClick={submitForEvaluation}
                            disabled={isEvaluating || !text.trim()}
                            className="bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033] hover:bg-[#ff0033]/30 rounded-none px-8"
                        >
                            {isEvaluating ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Evaluating...
                                </>
                            ) : (
                                <>
                                    <Send className="w-4 h-4 mr-2" />
                                    Submit for Evaluation
                                </>
                            )}
                        </Button>
                    </>
                )}
            </div>

            {/* Time's Up Notice */}
            {timeRemaining === 0 && !evaluation && (
                <div className="text-center p-4 border border-[#ffa500] bg-[#ffa500]/10">
                    <p className="text-[#ffa500] font-bold">TIME&apos;S UP!</p>
                    <p className="text-zinc-400 text-sm mt-1">
                        Review your work and submit for evaluation.
                    </p>
                </div>
            )}

            {/* Finished Notice */}
            {isFinished && timeRemaining > 0 && (
                <div className="text-center p-4 border border-[#00ff41] bg-[#00ff41]/10">
                    <p className="text-[#00ff41] font-bold">WRITING COMPLETE</p>
                    <p className="text-zinc-400 text-sm mt-1">
                        {Math.floor((task.timeLimit - timeRemaining) / 60)}:{String((task.timeLimit - timeRemaining) % 60).padStart(2, '0')} elapsed | {wordCount} words
                    </p>
                </div>
            )}
        </div>
    );
}
