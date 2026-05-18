'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { SystemTypewriter } from "@/components/ui/system-typewriter";
import { SystemFeedback } from "@/components/ui/system-feedback";
import { useAuth } from "@/lib/firebase/auth";
import { useErrorBank, ErrorBasedDrill } from "@/hooks/useErrorBank";
import { addToErrorBank, updateErrorBankEntry } from "@/lib/firebase/progress";
import type { DrillExercise } from "@/types";
import {
    AlertTriangle,
    Target,
    Zap,
    Brain,
    Clock,
    CheckCircle2,
    XCircle,
    RefreshCw,
    ArrowRight,
    Flame,
    RotateCcw,
} from 'lucide-react';

interface ErrorDrillModeProps {
    onBack: () => void;
    onComplete: (stats: { correct: number; total: number; accuracy: number }) => void;
}

type CorrectionPhase = 'answering' | 'showing_correct' | 'correction_reps' | 'complete';

export function ErrorDrillMode({ onBack, onComplete }: ErrorDrillModeProps) {
    const { user } = useAuth();
    const {
        errors,
        errorsDueForReview,
        loading,
        generating,
        errorMessage,
        dueCount,
        totalErrors,
        generateErrorDrill,
        updateErrorAfterReview,
        getWeakestCategories,
    } = useErrorBank(user?.uid);

    // Drill state
    const [drill, setDrill] = useState<ErrorBasedDrill | null>(null);
    const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [totalAttempts, setTotalAttempts] = useState(0);
    const [sessionStart, setSessionStart] = useState<Date | null>(null);

    // Current exercise state
    const [userAnswer, setUserAnswer] = useState('');
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [phase, setPhase] = useState<CorrectionPhase>('answering');
    const [correctionRepsLeft, setCorrectionRepsLeft] = useState(0);
    const [isCorrect, setIsCorrect] = useState(false);

    const currentExercise = drill?.exercises[currentExerciseIndex];
    const progress = drill ? ((currentExerciseIndex + 1) / drill.exercises.length) * 100 : 0;

    // Generate drill on mount
    const handleGenerateDrill = useCallback(async () => {
        const generatedDrill = await generateErrorDrill({ maxItems: 15, difficulty: 3 });
        if (generatedDrill) {
            setDrill(generatedDrill);
            setSessionStart(new Date());
            setCurrentExerciseIndex(0);
            setScore(0);
            setTotalAttempts(0);
        }
    }, [generateErrorDrill]);

    // Check answer for different drill types
    const checkAnswer = useCallback((exercise: DrillExercise, answer: string | number): boolean => {
        const type = exercise.type || 'fill_gap';

        if (type === 'multiple_choice' || type === 'minimal_pairs' || type === 'true_false') {
            // For multiple choice, answer is the index
            const alternatives = exercise.alternatives || [];
            const selected = alternatives[answer as number];
            return selected?.toLowerCase().trim() === exercise.correctAnswer?.toLowerCase().trim();
        }

        // For text-based answers
        const userText = (answer as string).toLowerCase().trim();
        const correctText = exercise.correctAnswer?.toLowerCase().trim() || '';

        // Flexible matching - allow minor variations
        if (userText === correctText) return true;

        // Remove punctuation for comparison
        const cleanUser = userText.replace(/[.,!?;:'"]/g, '');
        const cleanCorrect = correctText.replace(/[.,!?;:'"]/g, '');

        return cleanUser === cleanCorrect;
    }, []);

    // Handle answer submission
    const handleSubmitAnswer = useCallback(async () => {
        if (!currentExercise || !user) return;

        const type = currentExercise.type || 'fill_gap';
        let answer: string | number;

        if (type === 'multiple_choice' || type === 'minimal_pairs' || type === 'true_false') {
            if (selectedOption === null) return;
            answer = selectedOption;
        } else {
            if (!userAnswer.trim()) return;
            answer = userAnswer;
        }

        const correct = checkAnswer(currentExercise, answer);
        setIsCorrect(correct);
        setTotalAttempts(prev => prev + 1);

        if (correct) {
            setScore(prev => prev + 1);
            setPhase('complete');

            // Update SRS for the error entry if this exercise came from an error
            if (drill?.errorEntryIds && drill.errorEntryIds[currentExerciseIndex]) {
                await updateErrorAfterReview(drill.errorEntryIds[currentExerciseIndex], 3); // Good
            }
        } else {
            // WRONG ANSWER - Start correction cycle
            setPhase('showing_correct');

            // Add to error bank
            await addToErrorBank(user.uid, {
                word: currentExercise.prompt,
                context: currentExercise.correctAnswer || '',
                errorType: 'drill',
                sourceLesson: 'error_correction',
            });

            // Update SRS with "Again" rating
            if (drill?.errorEntryIds && drill.errorEntryIds[currentExerciseIndex]) {
                await updateErrorAfterReview(drill.errorEntryIds[currentExerciseIndex], 1); // Again
            }
        }
    }, [currentExercise, user, selectedOption, userAnswer, checkAnswer, drill, updateErrorAfterReview]);

    // Start correction repetitions
    const startCorrectionReps = useCallback(() => {
        setCorrectionRepsLeft(3);
        setPhase('correction_reps');
        setUserAnswer('');
        setSelectedOption(null);
    }, []);

    // Handle correction rep answer
    const handleCorrectionRep = useCallback(() => {
        if (!currentExercise) return;

        const type = currentExercise.type || 'fill_gap';
        let answer: string | number;

        if (type === 'multiple_choice' || type === 'minimal_pairs' || type === 'true_false') {
            if (selectedOption === null) return;
            answer = selectedOption;
        } else {
            if (!userAnswer.trim()) return;
            answer = userAnswer;
        }

        const correct = checkAnswer(currentExercise, answer);

        if (correct) {
            const newRepsLeft = correctionRepsLeft - 1;
            setCorrectionRepsLeft(newRepsLeft);
            setUserAnswer('');
            setSelectedOption(null);

            if (newRepsLeft === 0) {
                setPhase('complete');
            }
        } else {
            // Wrong again during correction - restart the 3 reps
            setCorrectionRepsLeft(3);
            setUserAnswer('');
            setSelectedOption(null);
        }
    }, [currentExercise, selectedOption, userAnswer, checkAnswer, correctionRepsLeft]);

    // Move to next exercise
    const nextExercise = useCallback(() => {
        if (!drill) return;

        if (currentExerciseIndex < drill.exercises.length - 1) {
            setCurrentExerciseIndex(prev => prev + 1);
            setPhase('answering');
            setUserAnswer('');
            setSelectedOption(null);
            setIsCorrect(false);
        } else {
            // Session complete
            const accuracy = totalAttempts > 0 ? Math.round((score / totalAttempts) * 100) : 0;
            onComplete({ correct: score, total: totalAttempts, accuracy });
        }
    }, [drill, currentExerciseIndex, score, totalAttempts, onComplete]);

    // Render exercise based on type
    const renderExercise = () => {
        if (!currentExercise) return null;

        const type = currentExercise.type || 'fill_gap';
        const isInputDisabled = phase !== 'answering' && phase !== 'correction_reps';

        // Multiple choice / true_false / minimal_pairs
        if (type === 'multiple_choice' || type === 'minimal_pairs' || type === 'true_false') {
            const alternatives = currentExercise.alternatives || [];
            const allOptions = type === 'true_false'
                ? ['True', 'False']
                : [...alternatives, currentExercise.correctAnswer].filter(Boolean);

            // Shuffle options (but keep consistent during correction)
            const shuffledOptions = phase === 'answering'
                ? allOptions.sort(() => Math.random() - 0.5)
                : allOptions;

            return (
                <div className="space-y-4">
                    <p className="text-xl text-white font-mono text-center mb-6">
                        {currentExercise.prompt}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl mx-auto">
                        {shuffledOptions.map((option, index) => {
                            const isSelected = selectedOption === index;
                            const isCorrectOption = option?.toLowerCase().trim() === currentExercise.correctAnswer?.toLowerCase().trim();
                            const showResult = phase === 'showing_correct' || phase === 'complete';

                            return (
                                <Button
                                    key={index}
                                    onClick={() => !isInputDisabled && setSelectedOption(index)}
                                    disabled={isInputDisabled}
                                    className={`h-auto py-4 text-lg border rounded-none transition-all ${showResult
                                        ? isCorrectOption
                                            ? 'bg-[#00ff41]/20 border-[#00ff41] text-[#00ff41]'
                                            : isSelected
                                                ? 'bg-[#ff0033]/20 border-[#ff0033] text-[#ff0033]'
                                                : 'bg-zinc-900/50 border-zinc-800 text-zinc-600'
                                        : isSelected
                                            ? 'bg-[#00f3ff]/20 border-[#00f3ff] text-[#00f3ff]'
                                            : 'bg-zinc-900/50 border-zinc-700 text-zinc-300 hover:bg-[#00f3ff]/10 hover:border-[#00f3ff]'
                                        }`}
                                >
                                    {option}
                                </Button>
                            );
                        })}
                    </div>
                </div>
            );
        }

        // Text input types (fill_gap, pattern_drill, substitution_drill, etc.)
        return (
            <div className="space-y-4">
                <div className="p-4 border border-zinc-800 bg-black/40 rounded">
                    {currentExercise.substitutionCue && (
                        <p className="text-sm text-[#00f3ff] mb-2">
                            Cue: <span className="font-bold">{currentExercise.substitutionCue}</span>
                        </p>
                    )}
                    {currentExercise.transformationType && (
                        <p className="text-sm text-orange-400 mb-2">
                            Transform to: <span className="font-bold uppercase">{currentExercise.transformationType}</span>
                        </p>
                    )}
                    <p className="text-xl text-white font-mono">
                        {currentExercise.prompt}
                    </p>
                </div>

                <div className="max-w-xl mx-auto">
                    <input
                        type="text"
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && phase === 'answering') handleSubmitAnswer();
                            if (e.key === 'Enter' && phase === 'correction_reps') handleCorrectionRep();
                        }}
                        disabled={phase !== 'answering' && phase !== 'correction_reps'}
                        placeholder={phase === 'correction_reps' ? 'Type the correct answer...' : '> Type your answer...'}
                        className="w-full p-4 bg-black/60 border border-zinc-700 text-white font-mono text-lg focus:border-[#00f3ff] focus:outline-none disabled:opacity-50"
                        autoFocus
                    />
                </div>

                {(phase === 'showing_correct' || phase === 'complete') && (
                    <div className={`p-4 border rounded max-w-xl mx-auto ${isCorrect
                        ? 'border-[#00ff41]/50 bg-[#00ff41]/10'
                        : 'border-[#ff0033]/50 bg-[#ff0033]/10'
                        }`}>
                        <p className="text-sm text-zinc-400 mb-1">Correct answer:</p>
                        <p className={`text-xl font-mono ${isCorrect ? 'text-[#00ff41]' : 'text-[#ff0033]'}`}>
                            {currentExercise.correctAnswer}
                        </p>
                        {currentExercise.explanation && (
                            <p className="text-sm text-zinc-400 mt-2">
                                💡 {currentExercise.explanation}
                            </p>
                        )}
                    </div>
                )}
            </div>
        );
    };

    // Loading state
    if (loading) {
        return (
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardContent className="py-12 text-center">
                    <RefreshCw className="w-8 h-8 text-[#00f3ff] animate-spin mx-auto mb-4" />
                    <p className="text-zinc-400 font-mono">Loading Error Bank...</p>
                </CardContent>
            </Card>
        );
    }

    // No drill generated yet - show error bank summary and generate button
    if (!drill) {
        const weakCategories = getWeakestCategories();

        return (
            <div className="space-y-6">
                <div className="flex justify-between items-end border-b border-zinc-800 pb-2">
                    <button onClick={onBack} className="text-xs text-zinc-500 hover:text-[#00f3ff]">
                        {"<"} BACK
                    </button>
                    <span className="text-xs text-terminal-red">MODE: ERROR_ATTACK</span>
                </div>

                <Card className="border-zinc-800 bg-zinc-900/30 border-terminal-red/30">
                    <CardHeader>
                        <CardTitle className="text-terminal-red font-mono flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5" />
                            ERROR BANK: {totalErrors} ERRORS TRACKED
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Stats */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="p-4 border border-zinc-800 bg-black/40 text-center">
                                <p className="text-3xl font-bold text-terminal-red">{dueCount}</p>
                                <p className="text-xs text-zinc-500">DUE FOR REVIEW</p>
                            </div>
                            <div className="p-4 border border-zinc-800 bg-black/40 text-center">
                                <p className="text-3xl font-bold text-[#00f3ff]">{totalErrors}</p>
                                <p className="text-xs text-zinc-500">TOTAL ERRORS</p>
                            </div>
                            <div className="p-4 border border-zinc-800 bg-black/40 text-center">
                                <p className="text-3xl font-bold text-[#00ff41]">
                                    {errors.filter(e => e.interval >= 21).length}
                                </p>
                                <p className="text-xs text-zinc-500">MASTERED</p>
                            </div>
                        </div>

                        {/* Weakest categories */}
                        {weakCategories.length > 0 && (
                            <div className="space-y-2">
                                <p className="text-xs text-zinc-500 font-mono">// YOUR WEAKEST AREAS</p>
                                <div className="flex flex-wrap gap-2">
                                    {weakCategories.slice(0, 5).map(({ category, count }) => (
                                        <Badge
                                            key={category}
                                            variant="outline"
                                            className="text-terminal-red border-terminal-red/50 bg-terminal-red/10"
                                        >
                                            {category}: {count} errors
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Error message */}
                        {errorMessage && (
                            <div className="p-3 border border-terminal-red/50 bg-terminal-red/10 rounded">
                                <p className="text-terminal-red text-sm font-mono">{errorMessage}</p>
                            </div>
                        )}

                        {/* Generate button */}
                        <Button
                            onClick={handleGenerateDrill}
                            disabled={generating || totalErrors === 0}
                            className="w-full h-16 bg-terminal-red/20 text-terminal-red border border-terminal-red hover:bg-terminal-red/30 font-mono text-lg"
                        >
                            {generating ? (
                                <>
                                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                                    GENERATING CORRECTION DRILL...
                                </>
                            ) : (
                                <>
                                    <Flame className="w-5 h-5 mr-2" />
                                    ATTACK MY ERRORS ({dueCount > 0 ? `${dueCount} due` : 'all'})
                                </>
                            )}
                        </Button>

                        {totalErrors === 0 && (
                            <p className="text-center text-zinc-500 text-sm font-mono">
                                No errors in your Error Bank yet. Complete some drills first!
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Active drill session
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-end border-b border-zinc-800 pb-2">
                <div className="flex gap-4 items-center">
                    <button onClick={onBack} className="text-xs text-zinc-500 hover:text-[#00f3ff]">
                        {"<"} ABORT
                    </button>
                    <span className="text-xs text-zinc-500">
                        EXERCISE: {currentExerciseIndex + 1}/{drill.exercises.length}
                    </span>
                </div>
                <span className="text-xs text-terminal-red font-bold">MODE: ERROR_ATTACK</span>
            </div>

            {/* Progress bar */}
            <div className="space-y-1">
                <Progress value={progress} className="h-2 bg-zinc-800" />
                <div className="flex justify-between text-xs text-zinc-500 font-mono">
                    <span>PROGRESS: {Math.round(progress)}%</span>
                    <span>ACCURACY: {totalAttempts > 0 ? Math.round((score / totalAttempts) * 100) : 0}%</span>
                </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-4 gap-3">
                <div className="p-3 border border-zinc-800 bg-black/40 text-center">
                    <Target className="w-4 h-4 text-[#00ff41] mx-auto mb-1" />
                    <p className="text-xl font-bold text-white">{score}</p>
                    <p className="text-[10px] text-zinc-500">CORRECT</p>
                </div>
                <div className="p-3 border border-zinc-800 bg-black/40 text-center">
                    <XCircle className="w-4 h-4 text-terminal-red mx-auto mb-1" />
                    <p className="text-xl font-bold text-white">{totalAttempts - score}</p>
                    <p className="text-[10px] text-zinc-500">ERRORS</p>
                </div>
                <div className="p-3 border border-zinc-800 bg-black/40 text-center">
                    <Brain className="w-4 h-4 text-[#00f3ff] mx-auto mb-1" />
                    <p className="text-xl font-bold text-white">{totalAttempts}</p>
                    <p className="text-[10px] text-zinc-500">ATTEMPTS</p>
                </div>
                <div className="p-3 border border-zinc-800 bg-black/40 text-center">
                    <Clock className="w-4 h-4 text-orange-400 mx-auto mb-1" />
                    <p className="text-xl font-bold text-white">
                        {sessionStart ? Math.floor((Date.now() - sessionStart.getTime()) / 60000) : 0}
                    </p>
                    <p className="text-[10px] text-zinc-500">MINUTES</p>
                </div>
            </div>

            {/* Correction phase indicator */}
            {phase === 'correction_reps' && (
                <div className="p-3 border border-terminal-red bg-terminal-red/10 rounded animate-pulse">
                    <div className="flex items-center justify-center gap-3">
                        <RotateCcw className="w-5 h-5 text-terminal-red" />
                        <p className="text-terminal-red font-mono font-bold">
                            CORRECTION CYCLE: {correctionRepsLeft} REPS REMAINING
                        </p>
                    </div>
                    <p className="text-center text-xs text-zinc-400 mt-1">
                        Type the CORRECT answer {correctionRepsLeft} more time(s) to continue
                    </p>
                </div>
            )}

            {/* Exercise */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardContent className="py-8">
                    {renderExercise()}
                </CardContent>
            </Card>

            {/* Action buttons */}
            <div className="flex justify-center gap-4">
                {phase === 'answering' && (
                    <Button
                        onClick={handleSubmitAnswer}
                        disabled={
                            (currentExercise?.type === 'multiple_choice' && selectedOption === null) ||
                            (currentExercise?.type !== 'multiple_choice' && !userAnswer.trim())
                        }
                        className="bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff] hover:bg-[#00f3ff]/30 font-mono"
                    >
                        SUBMIT_ANSWER
                    </Button>
                )}

                {phase === 'showing_correct' && (
                    <Button
                        onClick={startCorrectionReps}
                        className="bg-terminal-red/20 text-terminal-red border border-terminal-red hover:bg-terminal-red/30 font-mono animate-pulse"
                    >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        START CORRECTION (3x)
                    </Button>
                )}

                {phase === 'correction_reps' && (
                    <Button
                        onClick={handleCorrectionRep}
                        disabled={
                            (currentExercise?.type === 'multiple_choice' && selectedOption === null) ||
                            (currentExercise?.type !== 'multiple_choice' && !userAnswer.trim())
                        }
                        className="bg-terminal-red/20 text-terminal-red border border-terminal-red hover:bg-terminal-red/30 font-mono"
                    >
                        VERIFY ({correctionRepsLeft} left)
                    </Button>
                )}

                {phase === 'complete' && (
                    <Button
                        onClick={nextExercise}
                        className={`font-mono ${isCorrect
                            ? 'bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41] hover:bg-[#00ff41]/30'
                            : 'bg-zinc-800 text-white border border-zinc-600 hover:bg-zinc-700'
                            }`}
                    >
                        {currentExerciseIndex < drill.exercises.length - 1 ? (
                            <>
                                NEXT_EXERCISE <ArrowRight className="w-4 h-4 ml-2" />
                            </>
                        ) : (
                            <>
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                COMPLETE_SESSION
                            </>
                        )}
                    </Button>
                )}
            </div>

            {/* Feedback message */}
            {phase === 'complete' && (
                <div className="max-w-xl mx-auto">
                    <SystemFeedback
                        status={isCorrect ? "success" : "info"}
                        title={isCorrect ? "CORRECT!" : "CORRECTION COMPLETE"}
                        details={
                            isCorrect
                                ? ["Pattern reinforced.", "Continue attacking errors."]
                                : ["Error addressed.", "SRS interval reset.", "You'll see this again soon."]
                        }
                    />
                </div>
            )}
        </div>
    );
}

export default ErrorDrillMode;
