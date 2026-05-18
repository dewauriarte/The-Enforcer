'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/firebase/auth';
import { getCardsForReview, getNewCards } from '@/lib/firebase/content';
import { updateSRSCard } from '@/lib/firebase/progress';
import {
    RotateCcw,
    Check,
    X,
    Volume2,
    ChevronLeft,
    ChevronRight,
    Brain,
    Clock,
    Zap,
} from 'lucide-react';
import type { SRSCard } from '@/types';

// FSRS Constants
const FSRS_PARAMS = {
    w: [0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49, 0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61],
    requestRetention: 0.9,
    maximumInterval: 36500,
};

// Grade options for FSRS
type Grade = 'again' | 'hard' | 'good' | 'easy';

interface FSRSState {
    difficulty: number;
    stability: number;
    scheduledDays: number;
}

// Calculate next review interval based on FSRS
function calculateNextInterval(grade: Grade, card: SRSCard): FSRSState {
    const { w } = FSRS_PARAMS;
    let difficulty = card.easeFactor || 5;
    let stability = card.interval || 1;

    const gradeMultipliers: Record<Grade, number> = {
        again: 0,
        hard: 0.5,
        good: 1,
        easy: 1.5,
    };

    const multiplier = gradeMultipliers[grade];

    if (grade === 'again') {
        // Reset - formula from FSRS
        stability = Math.max(1, w[11] * Math.pow(difficulty, -w[12]) * (Math.pow(stability + 1, w[13]) - 1));
        difficulty = Math.min(10, difficulty + 2);
    } else {
        // Success - increase stability
        stability = stability * (1 + Math.exp(w[8]) * (11 - difficulty) * Math.pow(stability, -w[9]) * multiplier);
        difficulty = Math.max(1, difficulty - (grade === 'easy' ? 1 : 0.5));
    }

    // Calculate scheduled days
    let scheduledDays = Math.round(stability);
    if (grade === 'again') scheduledDays = 1;
    if (grade === 'hard') scheduledDays = Math.max(1, Math.round(scheduledDays * 0.5));
    if (grade === 'easy') scheduledDays = Math.round(scheduledDays * 1.3);

    scheduledDays = Math.min(FSRS_PARAMS.maximumInterval, scheduledDays);

    return { difficulty, stability, scheduledDays };
}

// Mock cards - In production, fetch from Firestore
const mockCards: SRSCard[] = [
    {
        id: '1',
        front: 'I ___ ___ play football every day. (hábito pasado)',
        back: 'used to',
        context: 'I used to play football every day. (Ya no juego)',
        ipa: '/juːst tuː/',
        audioUrl: '',
        tags: ['grammar', 'used_to', 'past_habits'],
        difficulty: 3,
        nextReview: new Date(),
        interval: 1,
        easeFactor: 2.5,
        repetitions: 0,
        lapses: 0,
        state: 'new',
        status: 'published',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'system',
    },
    {
        id: '2',
        front: 'She ___ (arrive) yesterday at 5 PM.',
        back: 'arrived',
        context: 'She arrived yesterday at 5 PM.',
        ipa: '/əˈraɪvd/',
        tags: ['grammar', 'simple_past', 'regular_verbs'],
        difficulty: 2,
        nextReview: new Date(),
        interval: 1,
        easeFactor: 2.5,
        repetitions: 0,
        lapses: 0,
        state: 'new',
        status: 'published',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'system',
    },
    {
        id: '3',
        front: 'The meeting has been ___ (postpone) until Friday.',
        back: 'postponed',
        context: 'The meeting has been postponed until Friday.',
        ipa: '/pəʊstˈpəʊnd/',
        tags: ['grammar', 'passive_voice', 'past_participle'],
        difficulty: 4,
        nextReview: new Date(),
        interval: 1,
        easeFactor: 2.5,
        repetitions: 0,
        lapses: 0,
        state: 'new',
        status: 'published',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'system',
    },
    {
        id: '4',
        front: 'Pronunciation: "comfortable"',
        back: '/ˈkʌmftəbl/',
        context: 'Note: 3 syllables, not 4. The "or" is silent.',
        tags: ['pronunciation', 'tricky_words'],
        difficulty: 3,
        nextReview: new Date(),
        interval: 1,
        easeFactor: 2.5,
        repetitions: 0,
        lapses: 0,
        state: 'new',
        status: 'published',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'system',
    },
    {
        id: '5',
        front: 'Collocation: make a _____ (error common: do)',
        back: 'make a MISTAKE',
        context: 'We say "make a mistake", NOT "do a mistake"',
        tags: ['collocations', 'make_do'],
        difficulty: 2,
        nextReview: new Date(),
        interval: 1,
        easeFactor: 2.5,
        repetitions: 0,
        lapses: 0,
        state: 'new',
        status: 'published',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'system',
    },
];

interface FlashcardSessionProps {
    cards?: SRSCard[];
    onComplete?: (results: { correct: number; total: number }) => void;
}

export function FlashcardSession({ cards: propCards, onComplete }: FlashcardSessionProps) {
    const { user } = useAuth();
    const [sessionCards, setSessionCards] = useState<SRSCard[]>(propCards || []);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [sessionStats, setSessionStats] = useState({ correct: 0, incorrect: 0 });
    const [isComplete, setIsComplete] = useState(false);
    const [loading, setLoading] = useState(!propCards);

    // Load cards from Firebase if not provided
    useEffect(() => {
        async function loadCards() {
            if (propCards || !user) {
                setLoading(false);
                return;
            }

            try {
                const [reviewCards, newCards] = await Promise.all([
                    getCardsForReview(user.uid, 10),
                    getNewCards(undefined, 5, user.uid)
                ]);

                const allCards = [...reviewCards, ...newCards];
                
                if (allCards.length === 0) {
                    // Use mock cards as fallback
                    setSessionCards(mockCards);
                } else {
                    setSessionCards(allCards);
                }
            } catch (error) {
                console.error('Error loading SRS cards:', error);
                setSessionCards(mockCards);
            } finally {
                setLoading(false);
            }
        }

        loadCards();
    }, [user, propCards]);

    const currentCard = sessionCards[currentIndex];
    const progress = sessionCards.length > 0 ? ((currentIndex) / sessionCards.length) * 100 : 0;

    const handleGrade = async (grade: Grade) => {
        if (!currentCard) return;

        const fsrsResult = calculateNextInterval(grade, currentCard);

        // Update card in Firebase
        if (user && currentCard.id) {
            try {
                const ratingMap: Record<Grade, 1 | 2 | 3 | 4> = {
                    'again': 1,
                    'hard': 2,
                    'good': 3,
                    'easy': 4
                };
                await updateSRSCard(currentCard.id, ratingMap[grade], user.uid);
            } catch (error) {
                console.error('Error updating SRS card:', error);
            }
        }

        // Update stats
        if (grade === 'again') {
            setSessionStats((prev) => ({ ...prev, incorrect: prev.incorrect + 1 }));
        } else {
            setSessionStats((prev) => ({ ...prev, correct: prev.correct + 1 }));
        }

        // Move to next card or complete
        if (currentIndex < sessionCards.length - 1) {
            setCurrentIndex((prev) => prev + 1);
            setIsFlipped(false);
        } else {
            setIsComplete(true);
            onComplete?.({
                correct: sessionStats.correct + (grade !== 'again' ? 1 : 0),
                total: sessionCards.length,
            });
        }
    };

    const resetSession = async () => {
        setCurrentIndex(0);
        setIsFlipped(false);
        setSessionStats({ correct: 0, incorrect: 0 });
        setIsComplete(false);

        // Reload cards
        if (user && !propCards) {
            setLoading(true);
            try {
                const [reviewCards, newCards] = await Promise.all([
                    getCardsForReview(user.uid, 10),
                    getNewCards(undefined, 5, user.uid)
                ]);
                const allCards = [...reviewCards, ...newCards];
                setSessionCards(allCards.length > 0 ? allCards : mockCards);
            } catch (error) {
                console.error('Error reloading cards:', error);
            } finally {
                setLoading(false);
            }
        }
    };

    if (loading) {
        return (
            <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
                <CardHeader className="border-b border-zinc-800 pb-3">
                    <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                        <Brain className="h-5 w-5" />
                        SRS_FLASHCARDS
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                    <Skeleton className="h-[200px] w-full mb-4" />
                    <div className="grid grid-cols-4 gap-2">
                        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-10" />)}
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (sessionCards.length === 0) {
        return (
            <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
                <CardContent className="p-8 text-center">
                    <Brain className="h-12 w-12 mx-auto mb-4 text-zinc-600" />
                    <h2 className="text-xl font-bold text-white mb-2">NO CARDS DUE</h2>
                    <p className="text-zinc-500 text-sm">
                        Complete FORGE sessions to add cards to your SRS queue.
                    </p>
                </CardContent>
            </Card>
        );
    }

    if (isComplete) {
        const accuracy = Math.round(
            (sessionStats.correct / sessionCards.length) * 100
        );

        return (
            <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
                <CardContent className="p-8 text-center">
                    <div className="mb-6">
                        <span className="text-6xl">
                            {accuracy >= 80 ? '🎯' : accuracy >= 60 ? '📈' : '💪'}
                        </span>
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">SESSION COMPLETE</h2>
                    <p className="text-lg text-terminal-cyan mb-4">{accuracy}% Accuracy</p>
                    <div className="flex justify-center gap-8 mb-6">
                        <div className="text-center">
                            <p className="text-2xl font-bold text-terminal-green">
                                {sessionStats.correct}
                            </p>
                            <p className="text-xs text-zinc-500">Correct</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-terminal-red">
                                {sessionStats.incorrect}
                            </p>
                            <p className="text-xs text-zinc-500">To Review</p>
                        </div>
                    </div>
                    <Button onClick={resetSession} className="font-mono">
                        <RotateCcw className="mr-2 h-4 w-4" />
                        NEW SESSION
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800 pb-3">
                <div className="flex justify-between items-center">
                    <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                        <Brain className="h-5 w-5" />
                        SRS_FLASHCARDS
                    </CardTitle>
                    <span className="text-xs text-zinc-500">
                        {currentIndex + 1}/{sessionCards.length}
                    </span>
                </div>
                <Progress value={progress} className="h-1 mt-2" />
            </CardHeader>

            <CardContent className="p-4">
                {/* Card Display */}
                <div
                    onClick={() => setIsFlipped(!isFlipped)}
                    className={`min-h-[200px] p-6 border cursor-pointer transition-all duration-300 ${
                        isFlipped
                            ? 'bg-terminal-cyan/5 border-terminal-cyan/50'
                            : 'bg-black/40 border-zinc-800 hover:border-zinc-700'
                    }`}
                >
                    {!isFlipped ? (
                        // Front of card
                        <div className="text-center">
                            <p className="text-xs text-zinc-500 mb-4">FRONT</p>
                            <p className="text-xl text-white">{currentCard.front}</p>
                            {currentCard.tags && (
                                <div className="flex flex-wrap justify-center gap-1 mt-4">
                                    {currentCard.tags.slice(0, 3).map((tag) => (
                                        <Badge
                                            key={tag}
                                            variant="secondary"
                                            className="text-xs font-mono"
                                        >
                                            {tag}
                                        </Badge>
                                    ))}
                                </div>
                            )}
                            <p className="text-xs text-zinc-600 mt-6">Click to reveal answer</p>
                        </div>
                    ) : (
                        // Back of card
                        <div className="text-center">
                            <p className="text-xs text-zinc-500 mb-4">ANSWER</p>
                            <p className="text-2xl font-bold text-terminal-green mb-4">
                                {currentCard.back}
                            </p>
                            {currentCard.ipa && (
                                <p className="text-sm text-zinc-400 mb-2">{currentCard.ipa}</p>
                            )}
                            {currentCard.context && (
                                <p className="text-sm text-zinc-500 mt-4 p-3 bg-black/40 border border-zinc-800">
                                    {currentCard.context}
                                </p>
                            )}
                        </div>
                    )}
                </div>

                {/* Grade Buttons - Only show when flipped */}
                {isFlipped && (
                    <div className="grid grid-cols-4 gap-2 mt-4">
                        <Button
                            onClick={() => handleGrade('again')}
                            variant="outline"
                            className="border-terminal-red text-terminal-red hover:bg-terminal-red/10"
                        >
                            <X className="mr-1 h-4 w-4" />
                            Again
                        </Button>
                        <Button
                            onClick={() => handleGrade('hard')}
                            variant="outline"
                            className="border-orange-500 text-orange-500 hover:bg-orange-500/10"
                        >
                            Hard
                        </Button>
                        <Button
                            onClick={() => handleGrade('good')}
                            variant="outline"
                            className="border-terminal-green text-terminal-green hover:bg-terminal-green/10"
                        >
                            Good
                        </Button>
                        <Button
                            onClick={() => handleGrade('easy')}
                            variant="outline"
                            className="border-terminal-cyan text-terminal-cyan hover:bg-terminal-cyan/10"
                        >
                            <Zap className="mr-1 h-4 w-4" />
                            Easy
                        </Button>
                    </div>
                )}

                {/* Session Stats */}
                <div className="flex justify-between mt-4 pt-4 border-t border-zinc-800">
                    <div className="flex gap-4">
                        <span className="text-xs text-terminal-green">
                            ✓ {sessionStats.correct}
                        </span>
                        <span className="text-xs text-terminal-red">
                            ✗ {sessionStats.incorrect}
                        </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-zinc-500">
                        <Clock className="h-3 w-3" />
                        <span>~{Math.ceil((sessionCards.length - currentIndex) * 0.5)} min left</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

// Summary widget for dashboard
export function SRSSummary() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        dueToday: 0,
        newCards: 0,
        reviewCards: 0,
        masteredTotal: 0,
        learningTotal: 0,
        averageRetention: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadStats() {
            if (!user) {
                setLoading(false);
                return;
            }

            try {
                const [reviewCards, newCards] = await Promise.all([
                    getCardsForReview(user.uid, 100),
                    getNewCards(undefined, 100, user.uid)
                ]);

                // Calculate stats from cards
                const masteredCards = reviewCards.filter(c => c.state === 'review' && c.interval >= 21);
                const learningCards = reviewCards.filter(c => c.state === 'learning' || c.state === 'relearning');
                
                // Calculate retention from recent reviews
                const cardsWithReps = reviewCards.filter(c => c.repetitions > 0);
                const totalReps = cardsWithReps.reduce((sum, c) => sum + c.repetitions, 0);
                const totalLapses = cardsWithReps.reduce((sum, c) => sum + c.lapses, 0);
                const retention = totalReps > 0 ? Math.round(((totalReps - totalLapses) / totalReps) * 100) : 0;

                setStats({
                    dueToday: reviewCards.length,
                    newCards: newCards.length,
                    reviewCards: reviewCards.length,
                    masteredTotal: masteredCards.length,
                    learningTotal: learningCards.length,
                    averageRetention: retention || 85,
                });
            } catch (error) {
                console.error('Error loading SRS stats:', error);
            } finally {
                setLoading(false);
            }
        }

        loadStats();
    }, [user]);

    if (loading) {
        return (
            <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
                <CardHeader className="border-b border-zinc-800 pb-3">
                    <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                        <Brain className="h-5 w-5" />
                        SRS_STATUS
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                    <Skeleton className="h-16 w-full mb-4" />
                    <div className="grid grid-cols-2 gap-3">
                        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-16" />)}
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800 pb-3">
                <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    SRS_STATUS
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
                {/* Due Today */}
                <div className="flex items-center justify-between p-3 bg-terminal-cyan/5 border border-terminal-cyan/30 mb-4">
                    <div>
                        <p className="text-2xl font-bold text-terminal-cyan">{stats.dueToday}</p>
                        <p className="text-xs text-zinc-500">Cards due today</p>
                    </div>
                    <Button size="sm" className="font-mono text-xs">
                        START {">>"}
                    </Button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-black/40 border border-zinc-800 text-center">
                        <p className="text-lg font-bold text-blue-400">{stats.newCards}</p>
                        <p className="text-xs text-zinc-500">New</p>
                    </div>
                    <div className="p-3 bg-black/40 border border-zinc-800 text-center">
                        <p className="text-lg font-bold text-orange-400">{stats.reviewCards}</p>
                        <p className="text-xs text-zinc-500">Review</p>
                    </div>
                    <div className="p-3 bg-black/40 border border-zinc-800 text-center">
                        <p className="text-lg font-bold text-terminal-green">{stats.masteredTotal}</p>
                        <p className="text-xs text-zinc-500">Mastered</p>
                    </div>
                    <div className="p-3 bg-black/40 border border-zinc-800 text-center">
                        <p className="text-lg font-bold text-white">{stats.averageRetention}%</p>
                        <p className="text-xs text-zinc-500">Retention</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
