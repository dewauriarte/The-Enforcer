'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { SystemFeedback } from '@/components/ui/system-feedback';
import {
    Target,
    Clock,
    RefreshCw,
    Volume2,
    ArrowRight,
    CheckCircle,
    XCircle,
    Zap,
    Brain,
    Repeat,
    ArrowDown,
} from 'lucide-react';

// ============================================
// PATTERN DRILL COMPONENT
// Massive repetition of a grammatical structure
// ============================================

interface PatternDrillProps {
    pattern: string; // e.g. "I have [past participle]"
    prompts: string[]; // e.g. ["eaten", "slept", "worked"]
    targetAnswer: (prompt: string) => string; // Function to generate expected answer
    repetitionsRequired?: number;
    targetSeconds?: number;
    onComplete?: (stats: { accuracy: number; avgTime: number; totalReps: number }) => void;
}

export function PatternDrill({
    pattern,
    prompts,
    targetAnswer,
    repetitionsRequired = 50,
    targetSeconds = 3,
    onComplete
}: PatternDrillProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [userInput, setUserInput] = useState('');
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [stats, setStats] = useState({ correct: 0, incorrect: 0, times: [] as number[] });
    const [promptStart, setPromptStart] = useState<number>(Date.now());
    const inputRef = useRef<HTMLInputElement>(null);

    const currentPrompt = prompts[currentIndex % prompts.length];
    const totalCompleted = stats.correct + stats.incorrect;
    const progress = (totalCompleted / repetitionsRequired) * 100;

    useEffect(() => {
        setPromptStart(Date.now());
        inputRef.current?.focus();
    }, [currentIndex]);

    const handleSubmit = () => {
        const expected = targetAnswer(currentPrompt).toLowerCase().trim();
        const answer = userInput.toLowerCase().trim();
        const responseTime = (Date.now() - promptStart) / 1000;

        if (answer === expected) {
            setIsCorrect(true);
            setStats(prev => ({
                ...prev,
                correct: prev.correct + 1,
                times: [...prev.times, responseTime]
            }));
        } else {
            setIsCorrect(false);
            setStats(prev => ({ ...prev, incorrect: prev.incorrect + 1 }));
        }

        setTimeout(() => {
            if (totalCompleted + 1 >= repetitionsRequired) {
                const avgTime = stats.times.length > 0
                    ? stats.times.reduce((a, b) => a + b, 0) / stats.times.length
                    : 0;
                onComplete?.({
                    accuracy: (stats.correct + (isCorrect ? 1 : 0)) / repetitionsRequired * 100,
                    avgTime,
                    totalReps: repetitionsRequired
                });
            } else {
                setCurrentIndex(prev => prev + 1);
                setUserInput('');
                setIsCorrect(null);
            }
        }, 500);
    };

    const avgTime = stats.times.length > 0
        ? stats.times.reduce((a, b) => a + b, 0) / stats.times.length
        : 0;

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800">
                <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                    <Repeat className="h-5 w-5" />
                    PATTERN_DRILL
                </CardTitle>
                <CardDescription className="text-zinc-500">
                    // {pattern}
                </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
                {/* Progress */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs text-zinc-500">
                        <span>{totalCompleted}/{repetitionsRequired} reps</span>
                        <span>Avg: {avgTime.toFixed(1)}s / Target: {targetSeconds}s</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>

                {/* Current Prompt */}
                <div className="text-center py-8">
                    <p className="text-sm text-zinc-500 mb-2">PROMPT:</p>
                    <p className="text-3xl font-bold text-white">{currentPrompt}</p>
                </div>

                {/* Input */}
                <div className="flex gap-2">
                    <Input
                        ref={inputRef}
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                        placeholder="Type the complete pattern..."
                        className={`flex-1 bg-black/60 border-zinc-700 text-lg font-mono ${
                            isCorrect === true ? 'border-terminal-green' :
                            isCorrect === false ? 'border-terminal-red' : ''
                        }`}
                    />
                    <Button onClick={handleSubmit} className="bg-terminal-cyan/20 text-terminal-cyan border border-terminal-cyan">
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                </div>

                {/* Feedback */}
                {isCorrect !== null && (
                    <div className={`text-center p-2 ${isCorrect ? 'text-terminal-green' : 'text-terminal-red'}`}>
                        {isCorrect ? (
                            <span className="flex items-center justify-center gap-2">
                                <CheckCircle className="h-4 w-4" /> CORRECT
                            </span>
                        ) : (
                            <span className="flex flex-col items-center gap-1">
                                <span className="flex items-center gap-2">
                                    <XCircle className="h-4 w-4" /> INCORRECT
                                </span>
                                <span className="text-xs text-zinc-500">
                                    Expected: {targetAnswer(currentPrompt)}
                                </span>
                            </span>
                        )}
                    </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-zinc-800">
                    <div className="text-center">
                        <p className="text-2xl font-bold text-terminal-green">{stats.correct}</p>
                        <p className="text-xs text-zinc-500">Correct</p>
                    </div>
                    <div className="text-center">
                        <p className="text-2xl font-bold text-terminal-red">{stats.incorrect}</p>
                        <p className="text-xs text-zinc-500">Errors</p>
                    </div>
                    <div className="text-center">
                        <p className={`text-2xl font-bold ${avgTime <= targetSeconds ? 'text-terminal-cyan' : 'text-orange-400'}`}>
                            {avgTime.toFixed(1)}s
                        </p>
                        <p className="text-xs text-zinc-500">Avg Time</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

// ============================================
// SUBSTITUTION DRILL COMPONENT
// Change ONE element maintaining structure
// ============================================

interface SubstitutionItem {
    cue: string; // What to substitute
    base: string; // Current sentence
    expected: string; // Expected result
}

interface SubstitutionDrillProps {
    baseSentence: string;
    items: SubstitutionItem[];
    onComplete?: (stats: { accuracy: number; avgTime: number }) => void;
}

export function SubstitutionDrill({ baseSentence, items, onComplete }: SubstitutionDrillProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [currentSentence, setCurrentSentence] = useState(baseSentence);
    const [userInput, setUserInput] = useState('');
    const [showResult, setShowResult] = useState(false);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [stats, setStats] = useState({ correct: 0, total: 0, times: [] as number[] });
    const [promptStart, setPromptStart] = useState<number>(Date.now());
    const inputRef = useRef<HTMLInputElement>(null);

    const currentItem = items[currentIndex];
    const progress = (currentIndex / items.length) * 100;

    useEffect(() => {
        setPromptStart(Date.now());
        inputRef.current?.focus();
    }, [currentIndex]);

    const handleSubmit = () => {
        const expected = currentItem.expected.toLowerCase().trim();
        const answer = userInput.toLowerCase().trim();
        const responseTime = (Date.now() - promptStart) / 1000;
        const correct = answer === expected;

        setIsCorrect(correct);
        setShowResult(true);
        setStats(prev => ({
            correct: prev.correct + (correct ? 1 : 0),
            total: prev.total + 1,
            times: [...prev.times, responseTime]
        }));

        setTimeout(() => {
            if (currentIndex >= items.length - 1) {
                const avgTime = stats.times.length > 0
                    ? [...stats.times, responseTime].reduce((a, b) => a + b, 0) / (stats.times.length + 1)
                    : responseTime;
                onComplete?.({
                    accuracy: ((stats.correct + (correct ? 1 : 0)) / items.length) * 100,
                    avgTime
                });
            } else {
                setCurrentSentence(currentItem.expected);
                setCurrentIndex(prev => prev + 1);
                setUserInput('');
                setShowResult(false);
                setIsCorrect(null);
            }
        }, 1500);
    };

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800">
                <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                    <RefreshCw className="h-5 w-5" />
                    SUBSTITUTION_DRILL
                </CardTitle>
                <CardDescription className="text-zinc-500">
                    // Substitute ONE element
                </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
                {/* Progress */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs text-zinc-500">
                        <span>{currentIndex + 1}/{items.length}</span>
                        <span>Accuracy: {stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>

                {/* Current Sentence */}
                <div className="p-4 bg-black/40 border border-zinc-800">
                    <p className="text-xs text-zinc-500 mb-2">CURRENT SENTENCE:</p>
                    <p className="text-xl text-white">{currentSentence}</p>
                </div>

                {/* Substitution Cue */}
                <div className="text-center py-4">
                    <p className="text-xs text-zinc-500 mb-2">SUBSTITUTE WITH:</p>
                    <Badge variant="outline" className="text-2xl px-6 py-2 border-terminal-cyan text-terminal-cyan">
                        ({currentItem?.cue})
                    </Badge>
                </div>

                {/* Input */}
                <div className="flex gap-2">
                    <Input
                        ref={inputRef}
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                        placeholder="Type the new sentence..."
                        disabled={showResult}
                        className={`flex-1 bg-black/60 border-zinc-700 text-lg font-mono ${
                            isCorrect === true ? 'border-terminal-green' :
                            isCorrect === false ? 'border-terminal-red' : ''
                        }`}
                    />
                    <Button 
                        onClick={handleSubmit} 
                        disabled={showResult}
                        className="bg-terminal-cyan/20 text-terminal-cyan border border-terminal-cyan"
                    >
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                </div>

                {/* Result */}
                {showResult && (
                    <div className={`p-4 border ${isCorrect ? 'border-terminal-green bg-terminal-green/10' : 'border-terminal-red bg-terminal-red/10'}`}>
                        {isCorrect ? (
                            <p className="text-terminal-green flex items-center gap-2">
                                <CheckCircle className="h-4 w-4" /> CORRECT!
                            </p>
                        ) : (
                            <div>
                                <p className="text-terminal-red flex items-center gap-2 mb-2">
                                    <XCircle className="h-4 w-4" /> INCORRECT
                                </p>
                                <p className="text-sm text-zinc-400">
                                    Expected: <span className="text-terminal-green">{currentItem?.expected}</span>
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

// ============================================
// TRANSFORMATION DRILL COMPONENT
// Transform sentences between forms
// ============================================

type TransformationType = 'affirmative' | 'negative' | 'question' | 'wh_question' | 'passive' | 'reported';

interface TransformationItem {
    original: string;
    targetType: TransformationType;
    expected: string;
}

interface TransformationDrillProps {
    items: TransformationItem[];
    onComplete?: (stats: { accuracy: number; avgTime: number }) => void;
}

export function TransformationDrill({ items, onComplete }: TransformationDrillProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [userInput, setUserInput] = useState('');
    const [showResult, setShowResult] = useState(false);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [stats, setStats] = useState({ correct: 0, total: 0, times: [] as number[] });
    const [promptStart, setPromptStart] = useState<number>(Date.now());
    const inputRef = useRef<HTMLInputElement>(null);

    const currentItem = items[currentIndex];
    const progress = ((currentIndex + 1) / items.length) * 100;

    const transformLabels: Record<TransformationType, string> = {
        affirmative: 'AFFIRMATIVE',
        negative: 'NEGATIVE',
        question: 'YES/NO QUESTION',
        wh_question: 'WH-QUESTION',
        passive: 'PASSIVE VOICE',
        reported: 'REPORTED SPEECH'
    };

    useEffect(() => {
        setPromptStart(Date.now());
        inputRef.current?.focus();
    }, [currentIndex]);

    const handleSubmit = () => {
        const expected = currentItem.expected.toLowerCase().trim().replace(/[?.!]/g, '');
        const answer = userInput.toLowerCase().trim().replace(/[?.!]/g, '');
        const responseTime = (Date.now() - promptStart) / 1000;
        const correct = answer === expected;

        setIsCorrect(correct);
        setShowResult(true);
        setStats(prev => ({
            correct: prev.correct + (correct ? 1 : 0),
            total: prev.total + 1,
            times: [...prev.times, responseTime]
        }));

        setTimeout(() => {
            if (currentIndex >= items.length - 1) {
                const avgTime = [...stats.times, responseTime].reduce((a, b) => a + b, 0) / (stats.times.length + 1);
                onComplete?.({
                    accuracy: ((stats.correct + (correct ? 1 : 0)) / items.length) * 100,
                    avgTime
                });
            } else {
                setCurrentIndex(prev => prev + 1);
                setUserInput('');
                setShowResult(false);
                setIsCorrect(null);
            }
        }, 1500);
    };

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800">
                <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    TRANSFORMATION_DRILL
                </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
                {/* Progress */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs text-zinc-500">
                        <span>{currentIndex + 1}/{items.length}</span>
                        <span>Accuracy: {stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>

                {/* Original Sentence */}
                <div className="p-4 bg-black/40 border border-zinc-800">
                    <p className="text-xs text-zinc-500 mb-2">ORIGINAL:</p>
                    <p className="text-xl text-white">{currentItem?.original}</p>
                </div>

                {/* Transform To */}
                <div className="text-center">
                    <ArrowDown className="h-6 w-6 mx-auto text-terminal-cyan mb-2" />
                    <Badge variant="outline" className="text-lg px-4 py-2 border-terminal-red text-terminal-red">
                        → {transformLabels[currentItem?.targetType]}
                    </Badge>
                </div>

                {/* Input */}
                <div className="flex gap-2">
                    <Input
                        ref={inputRef}
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                        placeholder="Type the transformed sentence..."
                        disabled={showResult}
                        className={`flex-1 bg-black/60 border-zinc-700 text-lg font-mono ${
                            isCorrect === true ? 'border-terminal-green' :
                            isCorrect === false ? 'border-terminal-red' : ''
                        }`}
                    />
                    <Button 
                        onClick={handleSubmit} 
                        disabled={showResult}
                        className="bg-terminal-cyan/20 text-terminal-cyan border border-terminal-cyan"
                    >
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                </div>

                {/* Result */}
                {showResult && (
                    <div className={`p-4 border ${isCorrect ? 'border-terminal-green bg-terminal-green/10' : 'border-terminal-red bg-terminal-red/10'}`}>
                        {isCorrect ? (
                            <p className="text-terminal-green flex items-center gap-2">
                                <CheckCircle className="h-4 w-4" /> CORRECT!
                            </p>
                        ) : (
                            <div>
                                <p className="text-terminal-red flex items-center gap-2 mb-2">
                                    <XCircle className="h-4 w-4" /> INCORRECT
                                </p>
                                <p className="text-sm text-zinc-400">
                                    Expected: <span className="text-terminal-green">{currentItem?.expected}</span>
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

// ============================================
// BACKWARD BUILD-UP DRILL COMPONENT
// Build long phrases from the end
// ============================================

interface BackwardBuildupProps {
    targetSentence: string;
    onComplete?: (stats: { completed: boolean; attempts: number }) => void;
}

export function BackwardBuildupDrill({ targetSentence, onComplete }: BackwardBuildupProps) {
    const words = targetSentence.split(' ');
    const [currentStep, setCurrentStep] = useState(1);
    const [userInput, setUserInput] = useState('');
    const [showResult, setShowResult] = useState(false);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [attempts, setAttempts] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    // Build the fragment from the end
    const currentFragment = words.slice(-currentStep).join(' ');
    const progress = (currentStep / words.length) * 100;

    useEffect(() => {
        inputRef.current?.focus();
    }, [currentStep]);

    const handleSubmit = () => {
        const expected = currentFragment.toLowerCase().trim();
        const answer = userInput.toLowerCase().trim();
        const correct = answer === expected;

        setIsCorrect(correct);
        setShowResult(true);
        setAttempts(prev => prev + 1);

        setTimeout(() => {
            if (correct) {
                if (currentStep >= words.length) {
                    onComplete?.({ completed: true, attempts });
                } else {
                    setCurrentStep(prev => prev + 1);
                    setUserInput('');
                    setShowResult(false);
                    setIsCorrect(null);
                }
            } else {
                // On error, stay on same step
                setUserInput('');
                setShowResult(false);
                setIsCorrect(null);
            }
        }, 1000);
    };

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800">
                <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                    <ArrowDown className="h-5 w-5" />
                    BACKWARD_BUILDUP
                </CardTitle>
                <CardDescription className="text-zinc-500">
                    // Build the sentence from the end
                </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
                {/* Progress */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs text-zinc-500">
                        <span>Step {currentStep}/{words.length}</span>
                        <span>Attempts: {attempts}</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>

                {/* Target Fragment Preview */}
                <div className="p-4 bg-black/40 border border-zinc-800 text-center">
                    <p className="text-xs text-zinc-500 mb-2">REPEAT THIS FRAGMENT:</p>
                    <p className="text-2xl text-terminal-cyan font-bold">
                        ...{currentFragment}
                    </p>
                </div>

                {/* Full sentence reference */}
                <div className="text-center text-xs text-zinc-600">
                    <p>Full target: {targetSentence}</p>
                </div>

                {/* Input */}
                <div className="flex gap-2">
                    <Input
                        ref={inputRef}
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                        placeholder="Type the fragment..."
                        disabled={showResult}
                        className={`flex-1 bg-black/60 border-zinc-700 text-lg font-mono ${
                            isCorrect === true ? 'border-terminal-green' :
                            isCorrect === false ? 'border-terminal-red' : ''
                        }`}
                    />
                    <Button 
                        onClick={handleSubmit} 
                        disabled={showResult}
                        className="bg-terminal-cyan/20 text-terminal-cyan border border-terminal-cyan"
                    >
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                </div>

                {/* Result */}
                {showResult && (
                    <div className={`p-4 border text-center ${isCorrect ? 'border-terminal-green bg-terminal-green/10' : 'border-terminal-red bg-terminal-red/10'}`}>
                        {isCorrect ? (
                            <p className="text-terminal-green flex items-center justify-center gap-2">
                                <CheckCircle className="h-4 w-4" /> 
                                {currentStep >= words.length ? 'COMPLETED!' : 'NEXT FRAGMENT...'}
                            </p>
                        ) : (
                            <p className="text-terminal-red flex items-center justify-center gap-2">
                                <XCircle className="h-4 w-4" /> TRY AGAIN
                            </p>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

// ============================================
// MINIMAL PAIRS DRILL COMPONENT
// Audio discrimination for pronunciation
// ============================================

interface MinimalPair {
    word1: string;
    word2: string;
    ipa1?: string;
    ipa2?: string;
    audio1Url?: string;
    audio2Url?: string;
    targetSound: string;
}

interface MinimalPairsDrillProps {
    pairs: MinimalPair[];
    onComplete?: (stats: { accuracy: number; correct: number; total: number }) => void;
}

export function MinimalPairsDrill({ pairs, onComplete }: MinimalPairsDrillProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedWord, setSelectedWord] = useState<1 | 2 | null>(null);
    const [correctAnswer, setCorrectAnswer] = useState<1 | 2>(1);
    const [showResult, setShowResult] = useState(false);
    const [stats, setStats] = useState({ correct: 0, total: 0 });

    const currentPair = pairs[currentIndex];
    const progress = ((currentIndex + 1) / pairs.length) * 100;

    // Randomize which word is "correct" for each pair
    useEffect(() => {
        setCorrectAnswer(Math.random() > 0.5 ? 1 : 2);
    }, [currentIndex]);

    const playAudio = () => {
        // In production, play the audio for the correct answer
        const word = correctAnswer === 1 ? currentPair?.word1 : currentPair?.word2;
        // Use Web Speech API as fallback
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        speechSynthesis.speak(utterance);
    };

    const handleSelect = (selection: 1 | 2) => {
        if (showResult) return;
        
        setSelectedWord(selection);
        setShowResult(true);

        const isCorrect = selection === correctAnswer;
        setStats(prev => ({
            correct: prev.correct + (isCorrect ? 1 : 0),
            total: prev.total + 1
        }));

        setTimeout(() => {
            if (currentIndex >= pairs.length - 1) {
                onComplete?.({
                    accuracy: ((stats.correct + (isCorrect ? 1 : 0)) / pairs.length) * 100,
                    correct: stats.correct + (isCorrect ? 1 : 0),
                    total: pairs.length
                });
            } else {
                setCurrentIndex(prev => prev + 1);
                setSelectedWord(null);
                setShowResult(false);
            }
        }, 1500);
    };

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800">
                <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                    <Volume2 className="h-5 w-5" />
                    MINIMAL_PAIRS
                </CardTitle>
                <CardDescription className="text-zinc-500">
                    // Target sound: {currentPair?.targetSound}
                </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
                {/* Progress */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs text-zinc-500">
                        <span>{currentIndex + 1}/{pairs.length}</span>
                        <span>Accuracy: {stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>

                {/* Audio Button */}
                <div className="text-center py-4">
                    <Button
                        onClick={playAudio}
                        size="lg"
                        className="bg-terminal-cyan/20 text-terminal-cyan border border-terminal-cyan hover:bg-terminal-cyan/30"
                    >
                        <Volume2 className="h-6 w-6 mr-2" />
                        PLAY SOUND
                    </Button>
                    <p className="text-xs text-zinc-500 mt-2">Which word did you hear?</p>
                </div>

                {/* Word Options */}
                <div className="grid grid-cols-2 gap-4">
                    <Button
                        onClick={() => handleSelect(1)}
                        disabled={showResult}
                        className={`h-24 text-2xl font-bold border transition-all ${
                            showResult && correctAnswer === 1
                                ? 'border-terminal-green bg-terminal-green/20 text-terminal-green'
                                : showResult && selectedWord === 1
                                ? 'border-terminal-red bg-terminal-red/20 text-terminal-red'
                                : 'border-zinc-700 bg-black/40 text-white hover:border-terminal-cyan'
                        }`}
                    >
                        <div>
                            <p>{currentPair?.word1}</p>
                            {currentPair?.ipa1 && (
                                <p className="text-xs font-normal text-zinc-500">{currentPair.ipa1}</p>
                            )}
                        </div>
                    </Button>
                    <Button
                        onClick={() => handleSelect(2)}
                        disabled={showResult}
                        className={`h-24 text-2xl font-bold border transition-all ${
                            showResult && correctAnswer === 2
                                ? 'border-terminal-green bg-terminal-green/20 text-terminal-green'
                                : showResult && selectedWord === 2
                                ? 'border-terminal-red bg-terminal-red/20 text-terminal-red'
                                : 'border-zinc-700 bg-black/40 text-white hover:border-terminal-cyan'
                        }`}
                    >
                        <div>
                            <p>{currentPair?.word2}</p>
                            {currentPair?.ipa2 && (
                                <p className="text-xs font-normal text-zinc-500">{currentPair.ipa2}</p>
                            )}
                        </div>
                    </Button>
                </div>

                {/* Result */}
                {showResult && (
                    <div className={`text-center p-4 border ${selectedWord === correctAnswer ? 'border-terminal-green bg-terminal-green/10' : 'border-terminal-red bg-terminal-red/10'}`}>
                        {selectedWord === correctAnswer ? (
                            <p className="text-terminal-green flex items-center justify-center gap-2">
                                <CheckCircle className="h-4 w-4" /> CORRECT!
                            </p>
                        ) : (
                            <p className="text-terminal-red flex items-center justify-center gap-2">
                                <XCircle className="h-4 w-4" /> The word was: {correctAnswer === 1 ? currentPair?.word1 : currentPair?.word2}
                            </p>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

// ============================================
// SPEED DRILL COMPONENT
// Timed rapid-fire responses
// ============================================

interface SpeedDrillItem {
    prompt: string;
    expectedAnswer: string;
}

interface SpeedDrillProps {
    items: SpeedDrillItem[];
    timePerItem?: number; // seconds
    onComplete?: (stats: { accuracy: number; avgTime: number; completedInTime: number }) => void;
}

export function SpeedDrill({ items, timePerItem = 5, onComplete }: SpeedDrillProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [userInput, setUserInput] = useState('');
    const [timeLeft, setTimeLeft] = useState(timePerItem);
    const [isActive, setIsActive] = useState(true);
    const [stats, setStats] = useState({ correct: 0, inTime: 0, times: [] as number[] });
    const [promptStart, setPromptStart] = useState<number>(Date.now());
    const inputRef = useRef<HTMLInputElement>(null);

    const currentItem = items[currentIndex];
    const progress = ((currentIndex + 1) / items.length) * 100;

    // Timer
    useEffect(() => {
        if (!isActive || timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    // Time's up - auto submit
                    handleSubmit(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isActive, timeLeft, currentIndex]);

    useEffect(() => {
        setTimeLeft(timePerItem);
        setPromptStart(Date.now());
        inputRef.current?.focus();
    }, [currentIndex, timePerItem]);

    const handleSubmit = (timeout = false) => {
        if (!isActive) return;
        
        const expected = currentItem.expectedAnswer.toLowerCase().trim();
        const answer = userInput.toLowerCase().trim();
        const responseTime = (Date.now() - promptStart) / 1000;
        const correct = answer === expected;
        const inTime = responseTime <= timePerItem;

        setStats(prev => ({
            correct: prev.correct + (correct ? 1 : 0),
            inTime: prev.inTime + (correct && inTime ? 1 : 0),
            times: [...prev.times, responseTime]
        }));

        if (currentIndex >= items.length - 1) {
            setIsActive(false);
            const avgTime = [...stats.times, responseTime].reduce((a, b) => a + b, 0) / (stats.times.length + 1);
            onComplete?.({
                accuracy: ((stats.correct + (correct ? 1 : 0)) / items.length) * 100,
                avgTime,
                completedInTime: stats.inTime + (correct && inTime ? 1 : 0)
            });
        } else {
            setCurrentIndex(prev => prev + 1);
            setUserInput('');
        }
    };

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800">
                <CardTitle className="text-terminal-red text-lg tracking-wider flex items-center gap-2 animate-pulse">
                    <Clock className="h-5 w-5" />
                    SPEED_DRILL
                </CardTitle>
                <CardDescription className="text-zinc-500">
                    // {timePerItem}s per question - NO HESITATION
                </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
                {/* Progress */}
                <Progress value={progress} className="h-2" />

                {/* Timer */}
                <div className="text-center">
                    <p className={`text-6xl font-bold ${timeLeft <= 2 ? 'text-terminal-red animate-pulse' : 'text-terminal-cyan'}`}>
                        {timeLeft}
                    </p>
                    <p className="text-xs text-zinc-500">SECONDS</p>
                </div>

                {/* Prompt */}
                <div className="p-6 bg-black/60 border border-zinc-800 text-center">
                    <p className="text-2xl text-white font-bold">{currentItem?.prompt}</p>
                </div>

                {/* Input */}
                <div className="flex gap-2">
                    <Input
                        ref={inputRef}
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                        placeholder="ANSWER NOW!"
                        className="flex-1 bg-black/60 border-terminal-red text-xl font-mono text-center"
                        autoComplete="off"
                    />
                    <Button 
                        onClick={() => handleSubmit()}
                        className="bg-terminal-red/20 text-terminal-red border border-terminal-red"
                    >
                        <Zap className="h-4 w-4" />
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800">
                    <div className="text-center">
                        <p className="text-2xl font-bold text-terminal-green">{stats.correct}</p>
                        <p className="text-xs text-zinc-500">Correct</p>
                    </div>
                    <div className="text-center">
                        <p className="text-2xl font-bold text-terminal-cyan">{stats.inTime}</p>
                        <p className="text-xs text-zinc-500">In Time</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
