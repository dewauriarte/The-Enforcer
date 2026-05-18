// ============================================
// COURSE FORGE PAGE
// Drill execution environment for FORGE mode
// ============================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/firebase/auth";
import { useCourseContext } from '@/lib/course-context';
import {
    getDrillById,
    getDrillsByLesson,
    getDrillsByChapter,
    getAllPublishedDrills,
} from "@/lib/firebase/content";
import {
    recordDrillAttempt,
    updateLessonModeStatus,
    addPoints,
} from "@/lib/firebase/progress";
import type { Drill, DrillExercise, DrillType } from "@/types";
import {
    Zap,
    ArrowLeft,
    ArrowRight,
    CheckCircle,
    XCircle,
    Clock,
    RotateCcw,
    Trophy,
    AlertTriangle,
    Play,
    Volume2,
    Loader2,
} from 'lucide-react';

// ============================================
// TYPES
// ============================================

interface DrillState {
    drill: Drill | null;
    currentExerciseIndex: number;
    answers: Map<string, UserAnswer>;
    startTime: number;
    exerciseStartTime: number;
    isComplete: boolean;
}

interface UserAnswer {
    exerciseId: string;
    userAnswer: string;
    isCorrect: boolean;
    timeSpent: number; // ms
}

interface DrillResults {
    totalCorrect: number;
    totalExercises: number;
    accuracy: number;
    averageTime: number;
    totalTime: number;
    passed: boolean;
}

// ============================================
// DRILL EXERCISE COMPONENTS
// ============================================

interface ExerciseProps {
    exercise: DrillExercise;
    drillType: DrillType;
    onAnswer: (answer: string, isCorrect: boolean) => void;
    showFeedback: boolean;
    userAnswer?: string;
    isCorrect?: boolean;
    targetLanguageName?: string;
}

// Multiple Choice Exercise
function MultipleChoiceExercise({ exercise, onAnswer, showFeedback, userAnswer, isCorrect }: ExerciseProps) {
    const [selected, setSelected] = useState<number | null>(null);

    const handleSelect = (index: number) => {
        if (showFeedback) return;
        setSelected(index);
        const answer = exercise.alternatives?.[index] || '';
        const correct = answer.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();
        onAnswer(answer, correct);
    };

    return (
        <div className="space-y-4">
            <div className="text-lg text-white mb-6">{exercise.prompt}</div>

            {exercise.imageUrl && (
                <img src={exercise.imageUrl} alt="Exercise" className="max-w-md mx-auto mb-4 rounded border border-zinc-700" />
            )}

            <div className="grid gap-3">
                {exercise.alternatives?.map((option, index) => {
                    const isSelected = selected === index || userAnswer === option;
                    const isCorrectOption = option.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();

                    let borderColor = 'border-zinc-700 hover:border-[#ffa500]';
                    let bgColor = 'bg-zinc-900/50';

                    if (showFeedback) {
                        if (isCorrectOption) {
                            borderColor = 'border-[#00ff41]';
                            bgColor = 'bg-[#00ff41]/10';
                        } else if (isSelected && !isCorrectOption) {
                            borderColor = 'border-[#ff0033]';
                            bgColor = 'bg-[#ff0033]/10';
                        }
                    } else if (isSelected) {
                        borderColor = 'border-[#ffa500]';
                        bgColor = 'bg-[#ffa500]/10';
                    }

                    return (
                        <button
                            key={index}
                            onClick={() => handleSelect(index)}
                            disabled={showFeedback}
                            className={`p-4 text-left border ${borderColor} ${bgColor} transition-all disabled:cursor-not-allowed`}
                        >
                            <span className="text-zinc-500 mr-3">{String.fromCharCode(65 + index)}.</span>
                            <span className="text-white">{option}</span>
                            {showFeedback && isCorrectOption && (
                                <CheckCircle className="inline-block ml-2 w-4 h-4 text-[#00ff41]" />
                            )}
                            {showFeedback && isSelected && !isCorrectOption && (
                                <XCircle className="inline-block ml-2 w-4 h-4 text-[#ff0033]" />
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

// Fill in the Gap Exercise
function FillGapExercise({ exercise, onAnswer, showFeedback, userAnswer, isCorrect }: ExerciseProps) {
    const [input, setInput] = useState('');

    const handleSubmit = () => {
        if (showFeedback || !input.trim()) return;
        const correct = input.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();
        onAnswer(input, correct);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSubmit();
        }
    };

    return (
        <div className="space-y-4">
            <div className="text-lg text-white mb-6">
                {exercise.prompt.includes('___')
                    ? exercise.prompt.split('___').map((part, i, arr) => (
                        <span key={i}>
                            {part}
                            {i < arr.length - 1 && (
                                <span className="inline-block min-w-[100px] border-b-2 border-[#ffa500] mx-1">
                                    {showFeedback ? (
                                        <span className={isCorrect ? 'text-[#00ff41]' : 'text-[#ff0033]'}>
                                            {userAnswer || input}
                                        </span>
                                    ) : ''}
                                </span>
                            )}
                        </span>
                    ))
                    : exercise.prompt
                }
            </div>

            {!showFeedback && (
                <div className="flex gap-4">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type your answer..."
                        className="bg-zinc-900 border-zinc-700 text-white"
                        autoFocus
                    />
                    <Button
                        onClick={handleSubmit}
                        disabled={!input.trim()}
                        className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none"
                    >
                        Submit
                    </Button>
                </div>
            )}

            {showFeedback && (
                <div className={`p-4 border ${isCorrect ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                    {isCorrect ? (
                        <div className="flex items-center gap-2 text-[#00ff41]">
                            <CheckCircle className="w-5 h-5" />
                            <span>Correct!</span>
                        </div>
                    ) : (
                        <div>
                            <div className="flex items-center gap-2 text-[#ff0033] mb-2">
                                <XCircle className="w-5 h-5" />
                                <span>Incorrect</span>
                            </div>
                            <p className="text-zinc-400">
                                Correct answer: <span className="text-[#00ff41]">{exercise.correctAnswer}</span>
                            </p>
                        </div>
                    )}
                    {exercise.explanation && (
                        <p className="text-zinc-400 text-sm mt-2">{exercise.explanation}</p>
                    )}
                </div>
            )}
        </div>
    );
}

// True/False Exercise
function TrueFalseExercise({ exercise, onAnswer, showFeedback, userAnswer, isCorrect }: ExerciseProps) {
    const [selected, setSelected] = useState<string | null>(null);

    const handleSelect = (value: string) => {
        if (showFeedback) return;
        setSelected(value);
        const correct = value.toLowerCase() === exercise.correctAnswer.toLowerCase();
        onAnswer(value, correct);
    };

    const options = ['True', 'False'];

    return (
        <div className="space-y-4">
            <div className="text-lg text-white mb-6">{exercise.prompt}</div>

            <div className="flex gap-4 justify-center">
                {options.map((option) => {
                    const isSelected = selected === option || userAnswer === option;
                    const isCorrectOption = option.toLowerCase() === exercise.correctAnswer.toLowerCase();

                    let borderColor = 'border-zinc-700 hover:border-[#ffa500]';
                    let bgColor = 'bg-zinc-900/50';

                    if (showFeedback) {
                        if (isCorrectOption) {
                            borderColor = 'border-[#00ff41]';
                            bgColor = 'bg-[#00ff41]/10';
                        } else if (isSelected && !isCorrectOption) {
                            borderColor = 'border-[#ff0033]';
                            bgColor = 'bg-[#ff0033]/10';
                        }
                    } else if (isSelected) {
                        borderColor = 'border-[#ffa500]';
                        bgColor = 'bg-[#ffa500]/10';
                    }

                    return (
                        <button
                            key={option}
                            onClick={() => handleSelect(option)}
                            disabled={showFeedback}
                            className={`px-8 py-4 text-lg border ${borderColor} ${bgColor} transition-all disabled:cursor-not-allowed min-w-[120px]`}
                        >
                            <span className="text-white">{option}</span>
                        </button>
                    );
                })}
            </div>

            {showFeedback && exercise.explanation && (
                <div className="p-4 border border-zinc-700 bg-zinc-900/50 mt-4">
                    <p className="text-zinc-400 text-sm">{exercise.explanation}</p>
                </div>
            )}
        </div>
    );
}

// Translation Exercise
function TranslationExercise({ exercise, onAnswer, showFeedback, userAnswer, isCorrect, targetLanguageName }: ExerciseProps) {
    const [input, setInput] = useState('');
    const displayTargetLanguage = String(targetLanguageName || '').trim() || 'target language';

    const handleSubmit = () => {
        if (showFeedback || !input.trim()) return;
        // Simple comparison - could be enhanced with fuzzy matching
        const correct = input.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();
        onAnswer(input, correct);
    };

    return (
        <div className="space-y-4">
            <div className="p-4 border border-[#ffa500]/30 bg-[#ffa500]/5 mb-6">
                <p className="text-zinc-500 text-sm mb-1">Translate to {displayTargetLanguage}:</p>
                <p className="text-xl text-white">{exercise.prompt}</p>
            </div>

            {!showFeedback && (
                <div className="space-y-4">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={`Type your translation in ${displayTargetLanguage}...`}
                        className="bg-zinc-900 border-zinc-700 text-white min-h-[100px]"
                        autoFocus
                    />
                    <Button
                        onClick={handleSubmit}
                        disabled={!input.trim()}
                        className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none w-full"
                    >
                        Submit Translation
                    </Button>
                </div>
            )}

            {showFeedback && (
                <div className={`p-4 border ${isCorrect ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                    <div className="space-y-2">
                        <p className="text-zinc-400">Your answer:</p>
                        <p className={isCorrect ? 'text-[#00ff41]' : 'text-[#ff0033]'}>{userAnswer}</p>
                        {!isCorrect && (
                            <>
                                <p className="text-zinc-400 mt-2">Expected answer:</p>
                                <p className="text-[#00ff41]">{exercise.correctAnswer}</p>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

// Free Response Exercise (with simple self-check)
function FreeResponseExercise({ exercise, onAnswer, showFeedback, userAnswer }: ExerciseProps) {
    const [input, setInput] = useState('');
    const [selfChecked, setSelfChecked] = useState<boolean | null>(null);

    const handleSubmit = () => {
        if (showFeedback || !input.trim()) return;
        onAnswer(input, true); // Mark as answered, user will self-check
    };

    const handleSelfCheck = (correct: boolean) => {
        setSelfChecked(correct);
        // Update the answer with the self-check result
        onAnswer(input || userAnswer || '', correct);
    };

    return (
        <div className="space-y-4">
            <div className="text-lg text-white mb-6">{exercise.prompt}</div>

            {exercise.contextText && (
                <div className="p-4 border border-zinc-700 bg-zinc-900/50 mb-4">
                    <p className="text-zinc-400 text-sm">{exercise.contextText}</p>
                </div>
            )}

            {!showFeedback && selfChecked === null && (
                <div className="space-y-4">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type your response..."
                        className="bg-zinc-900 border-zinc-700 text-white min-h-[120px]"
                        autoFocus
                    />
                    <Button
                        onClick={handleSubmit}
                        disabled={!input.trim()}
                        className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none w-full"
                    >
                        Submit Response
                    </Button>
                </div>
            )}

            {(showFeedback || userAnswer) && selfChecked === null && (
                <div className="space-y-4">
                    <div className="p-4 border border-zinc-700 bg-zinc-900/50">
                        <p className="text-zinc-400 text-sm mb-2">Your response:</p>
                        <p className="text-white">{userAnswer || input}</p>
                    </div>

                    {exercise.correctAnswer && (
                        <div className="p-4 border border-[#00f3ff]/30 bg-[#00f3ff]/5">
                            <p className="text-zinc-400 text-sm mb-2">Model answer:</p>
                            <p className="text-[#00f3ff]">{exercise.correctAnswer}</p>
                        </div>
                    )}

                    <div className="flex gap-4 justify-center">
                        <p className="text-zinc-400 self-center">Was your answer correct?</p>
                        <Button
                            onClick={() => handleSelfCheck(true)}
                            className="bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41] hover:bg-[#00ff41]/30 rounded-none"
                        >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Yes
                        </Button>
                        <Button
                            onClick={() => handleSelfCheck(false)}
                            className="bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033] hover:bg-[#ff0033]/30 rounded-none"
                        >
                            <XCircle className="w-4 h-4 mr-2" />
                            No
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

// Generic Exercise (fallback)
function GenericExercise({ exercise, onAnswer, showFeedback, userAnswer, isCorrect }: ExerciseProps) {
    const [input, setInput] = useState('');

    const handleSubmit = () => {
        if (showFeedback || !input.trim()) return;
        const correct = input.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();
        onAnswer(input, correct);
    };

    return (
        <div className="space-y-4">
            <div className="text-lg text-white mb-6">{exercise.prompt}</div>

            {!showFeedback && (
                <div className="flex gap-4">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                        placeholder="Type your answer..."
                        className="bg-zinc-900 border-zinc-700 text-white"
                        autoFocus
                    />
                    <Button
                        onClick={handleSubmit}
                        disabled={!input.trim()}
                        className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none"
                    >
                        Submit
                    </Button>
                </div>
            )}

            {showFeedback && (
                <div className={`p-4 border ${isCorrect ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                    {isCorrect ? (
                        <div className="flex items-center gap-2 text-[#00ff41]">
                            <CheckCircle className="w-5 h-5" />
                            <span>Correct!</span>
                        </div>
                    ) : (
                        <div>
                            <div className="flex items-center gap-2 text-[#ff0033] mb-2">
                                <XCircle className="w-5 h-5" />
                                <span>Incorrect</span>
                            </div>
                            <p className="text-zinc-400">
                                Correct answer: <span className="text-[#00ff41]">{exercise.correctAnswer}</span>
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// Ordering Exercise - Drag and drop words to arrange in correct order
function OrderingExercise({ exercise, onAnswer, showFeedback, userAnswer, isCorrect }: ExerciseProps) {
    // Parse the words to order from prompt (separated by | )
    const wordsToOrder = exercise.prompt.split('|').map(w => w.trim()).filter(Boolean);
    const [orderedWords, setOrderedWords] = useState<string[]>([]);
    const [availableWords, setAvailableWords] = useState<string[]>([]);

    // Initialize with shuffled words
    useState(() => {
        const shuffled = [...wordsToOrder].sort(() => Math.random() - 0.5);
        setAvailableWords(shuffled);
    });

    // Reset when exercise changes
    useEffect(() => {
        const shuffled = [...wordsToOrder].sort(() => Math.random() - 0.5);
        setAvailableWords(shuffled);
        setOrderedWords([]);
    }, [exercise.id]);

    const handleWordClick = (word: string) => {
        if (showFeedback) return;
        setAvailableWords(prev => prev.filter(w => w !== word));
        setOrderedWords(prev => [...prev, word]);
    };

    const handleRemoveWord = (index: number) => {
        if (showFeedback) return;
        const word = orderedWords[index];
        setOrderedWords(prev => prev.filter((_, i) => i !== index));
        setAvailableWords(prev => [...prev, word]);
    };

    const handleSubmit = () => {
        if (showFeedback || orderedWords.length === 0) return;
        const answer = orderedWords.join(' ');
        const correct = answer.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();
        onAnswer(answer, correct);
    };

    return (
        <div className="space-y-6">
            <div className="text-lg text-white mb-4">
                <span className="text-zinc-400 text-sm block mb-2">Arrange in correct order:</span>
                {exercise.contextText && (
                    <span className="text-zinc-500 text-sm italic">({exercise.contextText})</span>
                )}
            </div>

            {/* Answer zone */}
            <div className="min-h-[60px] p-4 border-2 border-dashed border-[#ffa500]/50 bg-[#ffa500]/5 flex flex-wrap gap-2">
                {orderedWords.length === 0 ? (
                    <span className="text-zinc-600 text-sm">Click words below to build your sentence...</span>
                ) : (
                    orderedWords.map((word, index) => (
                        <button
                            key={`ordered-${index}`}
                            onClick={() => handleRemoveWord(index)}
                            disabled={showFeedback}
                            className={`px-3 py-2 border transition-all ${showFeedback
                                ? isCorrect ? 'border-[#00ff41] bg-[#00ff41]/20 text-[#00ff41]' : 'border-[#ff0033] bg-[#ff0033]/20 text-[#ff0033]'
                                : 'border-[#ffa500] bg-[#ffa500]/20 text-white hover:bg-[#ffa500]/30'
                                }`}
                        >
                            {word}
                        </button>
                    ))
                )}
            </div>

            {/* Available words */}
            {!showFeedback && (
                <div className="flex flex-wrap gap-2">
                    {availableWords.map((word, index) => (
                        <button
                            key={`available-${index}`}
                            onClick={() => handleWordClick(word)}
                            className="px-3 py-2 border border-zinc-700 bg-zinc-900/50 text-white hover:border-[#ffa500] hover:bg-[#ffa500]/10 transition-all"
                        >
                            {word}
                        </button>
                    ))}
                </div>
            )}

            {/* Submit button */}
            {!showFeedback && orderedWords.length > 0 && (
                <Button
                    onClick={handleSubmit}
                    className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none w-full"
                >
                    Check Order
                </Button>
            )}

            {/* Feedback */}
            {showFeedback && (
                <div className={`p-4 border ${isCorrect ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                    {isCorrect ? (
                        <div className="flex items-center gap-2 text-[#00ff41]">
                            <CheckCircle className="w-5 h-5" />
                            <span>Correct order!</span>
                        </div>
                    ) : (
                        <div>
                            <div className="flex items-center gap-2 text-[#ff0033] mb-2">
                                <XCircle className="w-5 h-5" />
                                <span>Incorrect order</span>
                            </div>
                            <p className="text-zinc-400">
                                Correct: <span className="text-[#00ff41]">{exercise.correctAnswer}</span>
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// Matching Exercise - Connect pairs from two columns
function MatchingExercise({ exercise, onAnswer, showFeedback, userAnswer, isCorrect }: ExerciseProps) {
    // Parse pairs: "left1:right1;left2:right2" format in correctAnswer
    // alternatives contains left items, we need to match with right items
    const pairs = exercise.correctAnswer.split(';').map(pair => {
        const [left, right] = pair.split(':').map(s => s.trim());
        return { left, right };
    });
    const leftItems = pairs.map(p => p.left);
    const rightItems = [...pairs.map(p => p.right)].sort(() => Math.random() - 0.5);

    const [matches, setMatches] = useState<Map<string, string>>(new Map());
    const [selectedLeft, setSelectedLeft] = useState<string | null>(null);

    useEffect(() => {
        setMatches(new Map());
        setSelectedLeft(null);
    }, [exercise.id]);

    const handleLeftClick = (item: string) => {
        if (showFeedback) return;
        setSelectedLeft(item);
    };

    const handleRightClick = (item: string) => {
        if (showFeedback || !selectedLeft) return;
        const newMatches = new Map(matches);
        // Remove any existing match for this right item
        for (const [key, value] of newMatches) {
            if (value === item) newMatches.delete(key);
        }
        newMatches.set(selectedLeft, item);
        setMatches(newMatches);
        setSelectedLeft(null);
    };

    const handleSubmit = () => {
        if (showFeedback || matches.size !== leftItems.length) return;
        // Check all matches
        let allCorrect = true;
        for (const pair of pairs) {
            if (matches.get(pair.left) !== pair.right) {
                allCorrect = false;
                break;
            }
        }
        const answer = Array.from(matches).map(([l, r]) => `${l}:${r}`).join(';');
        onAnswer(answer, allCorrect);
    };

    const getMatchedRight = (left: string) => matches.get(left);
    const isRightMatched = (right: string) => Array.from(matches.values()).includes(right);

    return (
        <div className="space-y-6">
            <div className="text-lg text-white mb-4">
                <span className="text-zinc-400 text-sm block mb-2">Match the pairs:</span>
            </div>

            <div className="grid grid-cols-2 gap-8">
                {/* Left column */}
                <div className="space-y-2">
                    {leftItems.map((item, index) => {
                        const matched = getMatchedRight(item);
                        const isSelected = selectedLeft === item;

                        return (
                            <button
                                key={`left-${index}`}
                                onClick={() => handleLeftClick(item)}
                                disabled={showFeedback}
                                className={`w-full p-3 text-left border transition-all ${isSelected
                                    ? 'border-[#00f3ff] bg-[#00f3ff]/20'
                                    : matched
                                        ? 'border-[#ffa500] bg-[#ffa500]/10'
                                        : 'border-zinc-700 bg-zinc-900/50 hover:border-[#00f3ff]'
                                    }`}
                            >
                                <span className="text-white">{item}</span>
                                {matched && (
                                    <span className="text-[#ffa500] text-sm ml-2">→ {matched}</span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Right column */}
                <div className="space-y-2">
                    {rightItems.map((item, index) => {
                        const isMatched = isRightMatched(item);

                        return (
                            <button
                                key={`right-${index}`}
                                onClick={() => handleRightClick(item)}
                                disabled={showFeedback || !selectedLeft}
                                className={`w-full p-3 text-left border transition-all ${isMatched
                                    ? 'border-[#ffa500] bg-[#ffa500]/10 opacity-50'
                                    : selectedLeft
                                        ? 'border-zinc-700 bg-zinc-900/50 hover:border-[#00f3ff] cursor-pointer'
                                        : 'border-zinc-700 bg-zinc-900/50 opacity-60'
                                    }`}
                            >
                                <span className="text-white">{item}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Submit button */}
            {!showFeedback && matches.size === leftItems.length && (
                <Button
                    onClick={handleSubmit}
                    className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none w-full"
                >
                    Check Matches
                </Button>
            )}

            {/* Feedback */}
            {showFeedback && (
                <div className={`p-4 border ${isCorrect ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                    {isCorrect ? (
                        <div className="flex items-center gap-2 text-[#00ff41]">
                            <CheckCircle className="w-5 h-5" />
                            <span>All pairs matched correctly!</span>
                        </div>
                    ) : (
                        <div>
                            <div className="flex items-center gap-2 text-[#ff0033] mb-2">
                                <XCircle className="w-5 h-5" />
                                <span>Some matches are incorrect</span>
                            </div>
                            <div className="text-zinc-400 text-sm mt-2">
                                <p className="mb-1">Correct pairs:</p>
                                {pairs.map((pair, i) => (
                                    <p key={i} className="text-[#00ff41]">{pair.left} → {pair.right}</p>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// Error Correction Exercise - Find and fix the error
function ErrorCorrectionExercise({ exercise, onAnswer, showFeedback, userAnswer, isCorrect }: ExerciseProps) {
    const [input, setInput] = useState('');

    const handleSubmit = () => {
        if (showFeedback || !input.trim()) return;
        // Compare with correct answer (which should be the corrected sentence)
        const correct = input.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();
        onAnswer(input, correct);
    };

    return (
        <div className="space-y-6">
            <div className="text-zinc-400 text-sm mb-2">Find and correct the error in this sentence:</div>

            {/* Sentence with error */}
            <div className="p-4 border border-[#ff0033]/30 bg-[#ff0033]/5">
                <p className="text-xl text-white font-mono">{exercise.prompt}</p>
            </div>

            {/* Hint if available */}
            {exercise.contextText && (
                <p className="text-zinc-500 text-sm">
                    <span className="text-[#ffa500]">Hint:</span> {exercise.contextText}
                </p>
            )}

            {!showFeedback && (
                <div className="space-y-4">
                    <div>
                        <label className="text-zinc-400 text-sm block mb-2">Write the corrected sentence:</label>
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                            placeholder="Type the corrected sentence..."
                            className="bg-zinc-900 border-zinc-700 text-white"
                            autoFocus
                        />
                    </div>
                    <Button
                        onClick={handleSubmit}
                        disabled={!input.trim()}
                        className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none w-full"
                    >
                        Check Correction
                    </Button>
                </div>
            )}

            {showFeedback && (
                <div className={`p-4 border ${isCorrect ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                    {isCorrect ? (
                        <div className="flex items-center gap-2 text-[#00ff41]">
                            <CheckCircle className="w-5 h-5" />
                            <span>Correct! Error identified and fixed.</span>
                        </div>
                    ) : (
                        <div>
                            <div className="flex items-center gap-2 text-[#ff0033] mb-2">
                                <XCircle className="w-5 h-5" />
                                <span>Not quite right</span>
                            </div>
                            <p className="text-zinc-400">Your answer: <span className="text-[#ff0033]">{userAnswer}</span></p>
                            <p className="text-zinc-400 mt-1">Correct: <span className="text-[#00ff41]">{exercise.correctAnswer}</span></p>
                        </div>
                    )}
                    {exercise.explanation && (
                        <p className="text-zinc-400 text-sm mt-3 pt-3 border-t border-zinc-700">{exercise.explanation}</p>
                    )}
                </div>
            )}
        </div>
    );
}

// Minimal Pairs Exercise - Audio discrimination
function MinimalPairsExercise({ exercise, onAnswer, showFeedback, userAnswer, isCorrect }: ExerciseProps) {
    const [selected, setSelected] = useState<number | null>(null);
    const [audioPlayed, setAudioPlayed] = useState(false);

    const playAudio = () => {
        if (exercise.audioUrl) {
            const audio = new Audio(exercise.audioUrl);
            audio.play();
            setAudioPlayed(true);
        }
    };

    const handleSelect = (index: number) => {
        if (showFeedback) return;
        setSelected(index);
        const answer = exercise.alternatives?.[index] || '';
        const correct = answer.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();
        onAnswer(answer, correct);
    };

    return (
        <div className="space-y-6">
            <div className="text-lg text-white text-center mb-4">
                <span className="text-zinc-400 text-sm block mb-2">Listen and select what you hear:</span>
            </div>

            {/* Audio player */}
            <div className="flex justify-center">
                <Button
                    onClick={playAudio}
                    className="bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff] hover:bg-[#00f3ff]/30 rounded-none px-8 py-6"
                >
                    <Volume2 className="w-8 h-8 mr-2" />
                    {audioPlayed ? 'Play Again' : 'Play Audio'}
                </Button>
            </div>

            {/* If no audio URL, show the prompt as text */}
            {!exercise.audioUrl && (
                <div className="text-center p-4 border border-zinc-700 bg-zinc-900/50">
                    <p className="text-zinc-500 text-sm mb-2">Audio not available - read aloud:</p>
                    <p className="text-xl text-[#00f3ff]">{exercise.prompt}</p>
                </div>
            )}

            {/* Options */}
            <div className="grid grid-cols-2 gap-4 mt-8">
                {exercise.alternatives?.map((option, index) => {
                    const isSelected = selected === index || userAnswer === option;
                    const isCorrectOption = option.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();

                    let borderColor = 'border-zinc-700 hover:border-[#00f3ff]';
                    let bgColor = 'bg-zinc-900/50';

                    if (showFeedback) {
                        if (isCorrectOption) {
                            borderColor = 'border-[#00ff41]';
                            bgColor = 'bg-[#00ff41]/10';
                        } else if (isSelected && !isCorrectOption) {
                            borderColor = 'border-[#ff0033]';
                            bgColor = 'bg-[#ff0033]/10';
                        }
                    } else if (isSelected) {
                        borderColor = 'border-[#00f3ff]';
                        bgColor = 'bg-[#00f3ff]/10';
                    }

                    return (
                        <button
                            key={index}
                            onClick={() => handleSelect(index)}
                            disabled={showFeedback}
                            className={`p-6 text-center text-xl border ${borderColor} ${bgColor} transition-all disabled:cursor-not-allowed`}
                        >
                            <span className="text-white font-mono">{option}</span>
                        </button>
                    );
                })}
            </div>

            {/* Feedback */}
            {showFeedback && exercise.explanation && (
                <div className="p-4 border border-zinc-700 bg-zinc-900/50 mt-4">
                    <p className="text-zinc-400 text-sm">{exercise.explanation}</p>
                </div>
            )}
        </div>
    );
}

// Dictation Exercise - Listen and write
function DictationExercise({ exercise, onAnswer, showFeedback, userAnswer, isCorrect }: ExerciseProps) {
    const [input, setInput] = useState('');
    const [playCount, setPlayCount] = useState(0);
    const maxPlays = 3;

    const playAudio = () => {
        if (exercise.audioUrl && playCount < maxPlays) {
            const audio = new Audio(exercise.audioUrl);
            audio.play();
            setPlayCount(prev => prev + 1);
        }
    };

    const handleSubmit = () => {
        if (showFeedback || !input.trim()) return;
        // Normalize for comparison
        const userNormalized = input.toLowerCase().trim().replace(/[.,!?]/g, '');
        const correctNormalized = exercise.correctAnswer.toLowerCase().trim().replace(/[.,!?]/g, '');
        const correct = userNormalized === correctNormalized;
        onAnswer(input, correct);
    };

    return (
        <div className="space-y-6">
            <div className="text-lg text-white text-center mb-4">
                <span className="text-zinc-400 text-sm block mb-2">Listen and write exactly what you hear:</span>
            </div>

            {/* Audio player */}
            <div className="flex flex-col items-center gap-2">
                <Button
                    onClick={playAudio}
                    disabled={playCount >= maxPlays}
                    className="bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff] hover:bg-[#00f3ff]/30 rounded-none px-8 py-6 disabled:opacity-50"
                >
                    <Volume2 className="w-8 h-8 mr-2" />
                    {playCount === 0 ? 'Play Audio' : `Play Again (${maxPlays - playCount} left)`}
                </Button>
                <p className="text-zinc-600 text-xs">Plays remaining: {maxPlays - playCount}</p>
            </div>

            {/* Text input */}
            {!showFeedback && (
                <div className="space-y-4">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type what you hear..."
                        className="bg-zinc-900 border-zinc-700 text-white min-h-[100px]"
                        autoFocus
                    />
                    <Button
                        onClick={handleSubmit}
                        disabled={!input.trim()}
                        className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none w-full"
                    >
                        Check Dictation
                    </Button>
                </div>
            )}

            {/* Feedback */}
            {showFeedback && (
                <div className={`p-4 border ${isCorrect ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                    {isCorrect ? (
                        <div className="flex items-center gap-2 text-[#00ff41]">
                            <CheckCircle className="w-5 h-5" />
                            <span>Perfect dictation!</span>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-[#ff0033]">
                                <XCircle className="w-5 h-5" />
                                <span>Not quite right</span>
                            </div>
                            <p className="text-zinc-400">Your answer:</p>
                            <p className="text-[#ff0033] font-mono">{userAnswer}</p>
                            <p className="text-zinc-400 mt-2">Correct:</p>
                            <p className="text-[#00ff41] font-mono">{exercise.correctAnswer}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// Pattern Drill Exercise - Military-style pattern practice
function PatternDrillExercise({ exercise, onAnswer, showFeedback, userAnswer, isCorrect }: ExerciseProps) {
    const [input, setInput] = useState('');

    const handleSubmit = () => {
        if (showFeedback || !input.trim()) return;
        const correct = input.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();
        onAnswer(input, correct);
    };

    // Parse cue word if available (format: "prompt [cue]")
    const cueMatch = exercise.prompt.match(/\[(.+?)\]/);
    const cueWord = cueMatch ? cueMatch[1] : exercise.contextText;
    const mainPrompt = exercise.prompt.replace(/\[.+?\]/, '').trim();

    return (
        <div className="space-y-6">
            {/* Instructions */}
            <div className="text-zinc-400 text-sm">
                Transform using the pattern. Respond quickly.
            </div>

            {/* Main prompt/pattern */}
            <div className="p-4 border border-[#ffa500]/30 bg-[#ffa500]/5">
                <p className="text-xl text-white">{mainPrompt}</p>
            </div>

            {/* Cue word */}
            {cueWord && (
                <div className="text-center">
                    <span className="text-zinc-500 text-sm">Cue:</span>
                    <span className="text-[#00f3ff] text-2xl font-bold ml-2">{cueWord}</span>
                </div>
            )}

            {!showFeedback && (
                <div className="space-y-4">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                        placeholder="Type your response..."
                        className="bg-zinc-900 border-zinc-700 text-white text-lg text-center"
                        autoFocus
                    />
                    <Button
                        onClick={handleSubmit}
                        disabled={!input.trim()}
                        className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none w-full"
                    >
                        <Zap className="w-4 h-4 mr-2" />
                        Submit
                    </Button>
                </div>
            )}

            {showFeedback && (
                <div className={`p-4 border ${isCorrect ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                    {isCorrect ? (
                        <div className="flex items-center gap-2 text-[#00ff41]">
                            <CheckCircle className="w-5 h-5" />
                            <span>Correct! Good automation.</span>
                        </div>
                    ) : (
                        <div>
                            <div className="flex items-center gap-2 text-[#ff0033] mb-2">
                                <XCircle className="w-5 h-5" />
                                <span>Incorrect</span>
                            </div>
                            <p className="text-zinc-400">Expected: <span className="text-[#00ff41]">{exercise.correctAnswer}</span></p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// ============================================
// MAIN FORGE PAGE COMPONENT
// ============================================

export default function CourseForgePage() {
    const { user } = useAuth();
    const { courseId, course } = useCourseContext();
    const router = useRouter();
    const searchParams = useSearchParams();

    // URL params
    const drillIdParam = searchParams.get('drillId');
    const lessonIdParam = searchParams.get('lessonId');
    const chapterIdParam = searchParams.get('chapterId');

    // State
    const [loading, setLoading] = useState(true);
    const [drills, setDrills] = useState<Drill[]>([]);
    const [currentDrillIndex, setCurrentDrillIndex] = useState(0);
    const [drillState, setDrillState] = useState<DrillState>({
        drill: null,
        currentExerciseIndex: 0,
        answers: new Map(),
        startTime: 0,
        exerciseStartTime: 0,
        isComplete: false,
    });
    const [showFeedback, setShowFeedback] = useState(false);
    const [results, setResults] = useState<DrillResults | null>(null);
    const [allDrillsComplete, setAllDrillsComplete] = useState(false);
    const targetLanguageName = course?.nativeName?.trim() || course?.name?.trim() || String(course?.targetLanguage || '').toUpperCase() || 'target language';

    // Load drills
    useEffect(() => {
        const loadDrills = async () => {
            if (!user) return;

            try {
                setLoading(true);
                let loadedDrills: Drill[] = [];

                if (drillIdParam) {
                    // Load specific drill
                    const drill = await getDrillById(drillIdParam);
                    if (drill) loadedDrills = [drill];
                } else if (lessonIdParam) {
                    // Load drills for lesson
                    loadedDrills = await getDrillsByLesson(lessonIdParam);
                } else if (chapterIdParam) {
                    // Load drills for chapter
                    loadedDrills = await getDrillsByChapter(chapterIdParam);
                } else {
                    // Load general drills (limit to first few)
                    loadedDrills = await getAllPublishedDrills(5, courseId);
                }

                setDrills(loadedDrills);

                if (loadedDrills.length > 0) {
                    initializeDrill(loadedDrills[0]);
                }
            } catch (error) {
                console.error('Error loading drills:', error);
            } finally {
                setLoading(false);
            }
        };

        loadDrills();
    }, [user, drillIdParam, lessonIdParam, chapterIdParam, courseId]);

    const initializeDrill = (drill: Drill) => {
        setDrillState({
            drill,
            currentExerciseIndex: 0,
            answers: new Map(),
            startTime: Date.now(),
            exerciseStartTime: Date.now(),
            isComplete: false,
        });
        setShowFeedback(false);
        setResults(null);
    };

    const handleAnswer = useCallback((answer: string, isCorrect: boolean) => {
        if (showFeedback || !drillState.drill) return;

        const exercise = drillState.drill.items[drillState.currentExerciseIndex];
        const timeSpent = Date.now() - drillState.exerciseStartTime;

        const newAnswers = new Map(drillState.answers);
        newAnswers.set(exercise.id, {
            exerciseId: exercise.id,
            userAnswer: answer,
            isCorrect,
            timeSpent,
        });

        setDrillState(prev => ({
            ...prev,
            answers: newAnswers,
        }));

        setShowFeedback(true);
    }, [showFeedback, drillState]);

    const handleNext = async () => {
        if (!drillState.drill) return;

        const isLastExercise = drillState.currentExerciseIndex >= drillState.drill.items.length - 1;

        if (isLastExercise) {
            // Calculate results
            const answers = Array.from(drillState.answers.values());
            const totalCorrect = answers.filter(a => a.isCorrect).length;
            const totalExercises = drillState.drill.items.length;
            const accuracy = (totalCorrect / totalExercises) * 100;
            const totalTime = Date.now() - drillState.startTime;
            const averageTime = answers.reduce((sum, a) => sum + a.timeSpent, 0) / answers.length;

            const drillResults: DrillResults = {
                totalCorrect,
                totalExercises,
                accuracy,
                averageTime,
                totalTime,
                passed: accuracy >= 70,
            };

            setResults(drillResults);
            setDrillState(prev => ({ ...prev, isComplete: true }));

            // Record attempt
            if (user) {
                try {
                    await recordDrillAttempt(user.uid, drillState.drill.id, drillResults.passed, {
                        correctCount: totalCorrect,
                        totalCount: totalExercises,
                        averageLatency: averageTime,
                        timeSpent: Math.round(totalTime / 1000),
                        errors: answers
                            .filter(a => !a.isCorrect)
                            .map(a => ({
                                exerciseId: a.exerciseId,
                                userAnswer: a.userAnswer,
                                correctAnswer: drillState.drill!.items.find(i => i.id === a.exerciseId)?.correctAnswer || '',
                            })),
                    });

                    // Award points
                    if (drillResults.passed) {
                        await addPoints(user.uid, Math.round(accuracy));
                    }
                } catch (error) {
                    console.error('Error recording attempt:', error);
                }
            }
        } else {
            // Move to next exercise
            setDrillState(prev => ({
                ...prev,
                currentExerciseIndex: prev.currentExerciseIndex + 1,
                exerciseStartTime: Date.now(),
            }));
            setShowFeedback(false);
        }
    };

    const handleNextDrill = async () => {
        if (currentDrillIndex < drills.length - 1) {
            setCurrentDrillIndex(prev => prev + 1);
            initializeDrill(drills[currentDrillIndex + 1]);
        } else {
            // All drills complete
            setAllDrillsComplete(true);

            // Update lesson mode status if from a lesson
            if (user && lessonIdParam && results?.passed) {
                try {
                    // Get lesson info to update progress
                    const drill = drills[0];
                    if (drill?.lessonId && drill?.volumeId && drill?.chapterId) {
                        await updateLessonModeStatus(
                            user.uid,
                            drill.volumeId,
                            drill.chapterId,
                            drill.lessonId,
                            'forge',
                            true,
                            results.accuracy
                        );
                    }
                } catch (error) {
                    console.error('Error updating lesson status:', error);
                }
            }
        }
    };

    const handleRetry = () => {
        if (drillState.drill) {
            initializeDrill(drillState.drill);
        }
    };

    const handleBack = () => {
        if (lessonIdParam) {
            router.push(`/${courseId}/lesson/${lessonIdParam}?mode=forge`);
        } else {
            router.push(`/${courseId}/curriculum`);
        }
    };

    // Render exercise based on type
    const renderExercise = () => {
        if (!drillState.drill) return null;

        const exercise = drillState.drill.items[drillState.currentExerciseIndex];
        const drillType = exercise.type || drillState.drill.type;
        const answer = drillState.answers.get(exercise.id);

        const props: ExerciseProps = {
            exercise,
            drillType,
            onAnswer: handleAnswer,
            showFeedback,
            userAnswer: answer?.userAnswer,
            isCorrect: answer?.isCorrect,
            targetLanguageName,
        };

        switch (drillType) {
            case 'multiple_choice':
                return <MultipleChoiceExercise {...props} />;
            case 'fill_gap':
                return <FillGapExercise {...props} />;
            case 'true_false':
                return <TrueFalseExercise {...props} />;
            case 'translation':
                return <TranslationExercise {...props} />;
            case 'free_response':
                return <FreeResponseExercise {...props} />;
            case 'ordering':
                return <OrderingExercise {...props} />;
            case 'matching':
                return <MatchingExercise {...props} />;
            case 'error_correction':
                return <ErrorCorrectionExercise {...props} />;
            case 'minimal_pairs':
                return <MinimalPairsExercise {...props} />;
            case 'dictation':
                return <DictationExercise {...props} />;
            case 'pattern_drill':
            case 'substitution_drill':
            case 'transformation_drill':
            case 'backward_buildup':
            case 'expansion_drill':
            case 'chain_drill':
            case 'speed_drill':
                return <PatternDrillExercise {...props} />;
            case 'shadowing':
                // Shadowing uses audio playback, fallback to minimal pairs style
                return <MinimalPairsExercise {...props} />;
            default:
                // For types with alternatives, use multiple choice
                if (exercise.alternatives && exercise.alternatives.length > 0) {
                    return <MultipleChoiceExercise {...props} />;
                }
                return <GenericExercise {...props} />;
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#ffa500] mx-auto mb-4" />
                    <p className="text-[#ffa500] font-mono">{">"} LOADING DRILLS...</p>
                </div>
            </div>
        );
    }

    // No drills available
    if (drills.length === 0) {
        return (
            <div className="space-y-8 font-mono max-w-4xl mx-auto pb-16">
                <div className="text-center py-12">
                    <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-[#ffa500]" />
                    <h1 className="text-2xl font-bold text-[#ffa500] tracking-wider mb-2">
                        NO DRILLS AVAILABLE
                    </h1>
                    <p className="text-zinc-400 mb-8">
                        {lessonIdParam
                            ? 'No drills have been created for this lesson yet.'
                            : 'Select a lesson with drills to practice.'}
                    </p>
                    <Button
                        onClick={handleBack}
                        className="bg-zinc-800 text-white border border-zinc-700 hover:bg-zinc-700 rounded-none"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Curriculum
                    </Button>
                </div>
            </div>
        );
    }

    // All drills complete
    if (allDrillsComplete) {
        return (
            <div className="space-y-8 font-mono max-w-4xl mx-auto pb-16">
                <Card className="border-[#00ff41] bg-[#00ff41]/5">
                    <CardContent className="py-12 text-center">
                        <Trophy className="w-20 h-20 mx-auto mb-6 text-[#00ff41]" />
                        <h1 className="text-3xl font-bold text-[#00ff41] tracking-wider mb-4">
                            FORGE COMPLETE!
                        </h1>
                        <p className="text-zinc-400 mb-8">
                            You have completed all {drills.length} drill{drills.length > 1 ? 's' : ''}.
                        </p>
                        <div className="flex gap-4 justify-center">
                            <Button
                                onClick={handleBack}
                                className="bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41] hover:bg-[#00ff41]/30 rounded-none"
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

    // Results screen
    if (drillState.isComplete && results) {
        return (
            <div className="space-y-8 font-mono max-w-4xl mx-auto pb-16">
                <Card className={`border-${results.passed ? '[#00ff41]' : '[#ff0033]'} bg-${results.passed ? '[#00ff41]' : '[#ff0033]'}/5`}>
                    <CardHeader>
                        <CardTitle className={`text-${results.passed ? '[#00ff41]' : '[#ff0033]'} text-center text-2xl`}>
                            {results.passed ? 'DRILL PASSED!' : 'DRILL FAILED'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="p-4 border border-zinc-800 bg-black/40 text-center">
                                <p className="text-3xl font-bold text-white">{results.totalCorrect}/{results.totalExercises}</p>
                                <p className="text-xs text-zinc-500">CORRECT</p>
                            </div>
                            <div className="p-4 border border-zinc-800 bg-black/40 text-center">
                                <p className={`text-3xl font-bold ${results.passed ? 'text-[#00ff41]' : 'text-[#ff0033]'}`}>
                                    {Math.round(results.accuracy)}%
                                </p>
                                <p className="text-xs text-zinc-500">ACCURACY</p>
                            </div>
                            <div className="p-4 border border-zinc-800 bg-black/40 text-center">
                                <p className="text-3xl font-bold text-white">
                                    {Math.round(results.averageTime / 1000)}s
                                </p>
                                <p className="text-xs text-zinc-500">AVG TIME</p>
                            </div>
                            <div className="p-4 border border-zinc-800 bg-black/40 text-center">
                                <p className="text-3xl font-bold text-white">
                                    {Math.round(results.totalTime / 1000)}s
                                </p>
                                <p className="text-xs text-zinc-500">TOTAL TIME</p>
                            </div>
                        </div>

                        {/* Progress bar */}
                        <div>
                            <div className="flex justify-between text-xs text-zinc-500 mb-2">
                                <span>0%</span>
                                <span>70% (Pass)</span>
                                <span>100%</span>
                            </div>
                            <div className="h-4 bg-zinc-800 relative">
                                <div
                                    className={`h-full ${results.passed ? 'bg-[#00ff41]' : 'bg-[#ff0033]'}`}
                                    style={{ width: `${results.accuracy}%` }}
                                />
                                <div
                                    className="absolute top-0 h-full w-0.5 bg-white"
                                    style={{ left: '70%' }}
                                />
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-4 justify-center pt-4">
                            {!results.passed && (
                                <Button
                                    onClick={handleRetry}
                                    className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none"
                                >
                                    <RotateCcw className="w-4 h-4 mr-2" />
                                    Retry Drill
                                </Button>
                            )}
                            <Button
                                onClick={handleNextDrill}
                                className={`${results.passed
                                    ? 'bg-[#00ff41]/20 text-[#00ff41] border-[#00ff41] hover:bg-[#00ff41]/30'
                                    : 'bg-zinc-800 text-white border-zinc-700 hover:bg-zinc-700'
                                    } border rounded-none`}
                            >
                                {currentDrillIndex < drills.length - 1 ? (
                                    <>
                                        Next Drill
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        Finish
                                    </>
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Active drill
    return (
        <div className="space-y-6 font-mono max-w-4xl mx-auto pb-16">
            {/* Header */}
            <div className="flex items-center gap-4 border-b border-zinc-800 pb-4">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleBack}
                    className="text-zinc-500 hover:text-[#ffa500]"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Exit
                </Button>
                <div className="flex-1">
                    <h1 className="text-[#ffa500] font-bold tracking-wider">
                        FORGE MODE
                    </h1>
                    <p className="text-xs text-zinc-500">
                        Drill {currentDrillIndex + 1} of {drills.length}
                    </p>
                </div>
                <div className="text-right">
                    <p className="text-white font-bold">{drillState.drill?.title}</p>
                    <p className="text-xs text-zinc-500">
                        {drillState.drill?.type.replace('_', ' ').toUpperCase()}
                    </p>
                </div>
            </div>

            {/* Progress */}
            <div className="space-y-2">
                <div className="flex justify-between text-xs text-zinc-500">
                    <span>Exercise {drillState.currentExerciseIndex + 1} of {drillState.drill?.items.length}</span>
                    <span>
                        {Array.from(drillState.answers.values()).filter(a => a.isCorrect).length} correct
                    </span>
                </div>
                <Progress
                    value={((drillState.currentExerciseIndex + (showFeedback ? 1 : 0)) / (drillState.drill?.items.length || 1)) * 100}
                    className="h-2 bg-zinc-800"
                />
            </div>

            {/* Drill Instructions */}
            {drillState.currentExerciseIndex === 0 && !showFeedback && drillState.drill?.instructions && (
                <Card className="border-[#ffa500]/30 bg-[#ffa500]/5">
                    <CardContent className="py-4">
                        <p className="text-zinc-400 text-sm">{drillState.drill.instructions}</p>
                    </CardContent>
                </Card>
            )}

            {/* Exercise */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardContent className="py-8">
                    {renderExercise()}
                </CardContent>
            </Card>

            {/* Next Button */}
            {showFeedback && (
                <div className="flex justify-end">
                    <Button
                        onClick={handleNext}
                        className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none px-8"
                    >
                        {drillState.currentExerciseIndex >= (drillState.drill?.items.length || 0) - 1 ? (
                            <>
                                Finish Drill
                                <CheckCircle className="w-4 h-4 ml-2" />
                            </>
                        ) : (
                            <>
                                Next Exercise
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </>
                        )}
                    </Button>
                </div>
            )}
        </div>
    );
}
