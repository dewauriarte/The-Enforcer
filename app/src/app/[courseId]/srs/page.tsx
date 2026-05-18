'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/firebase/auth";
import { useCourseContext } from "@/lib/course-context";
import { getCardsForReview, getNewCards } from "@/lib/firebase/content";
import { updateSRSCard } from "@/lib/firebase/progress";
import type { SRSCard } from "@/types";
import {
    Brain,
    RotateCcw,
    Check,
    X,
    ChevronRight,
    Zap,
    Clock,
    Trophy,
    Loader2,
} from 'lucide-react';
import { toast } from 'sonner';

type SessionState = 'idle' | 'reviewing' | 'complete';

export default function SRSPage() {
    const { user } = useAuth();
    const { courseId, course } = useCourseContext();
    const [loading, setLoading] = useState(true);
    const [sessionState, setSessionState] = useState<SessionState>('idle');
    const [cards, setCards] = useState<SRSCard[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showAnswer, setShowAnswer] = useState(false);
    const [reviewedCount, setReviewedCount] = useState(0);
    const [correctCount, setCorrectCount] = useState(0);
    const [dueCards, setDueCards] = useState(0);
    const [newCards, setNewCards] = useState(0);

    // Load card counts
    const loadCardCounts = useCallback(async () => {
        if (!user) return;

        try {
            const [dueCardsData, newCardsData] = await Promise.all([
                getCardsForReview(user.uid, 100),
                getNewCards(undefined, 100, user.uid),
            ]);
            setDueCards(dueCardsData.length);
            setNewCards(newCardsData.length);
        } catch (error) {
            console.error('Error loading card counts:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        loadCardCounts();
    }, [loadCardCounts]);

    // Start a review session
    const startSession = async (type: 'review' | 'new') => {
        if (!user) return;

        setLoading(true);
        try {
            let sessionCards: SRSCard[] = [];

            if (type === 'review') {
                sessionCards = await getCardsForReview(user.uid, 20);
            } else {
                sessionCards = await getNewCards(undefined, 10, user.uid);
            }

            if (sessionCards.length === 0) {
                toast.info(type === 'review' ? 'No cards due for review!' : 'No new cards available!');
                setLoading(false);
                return;
            }

            setCards(sessionCards);
            setCurrentIndex(0);
            setShowAnswer(false);
            setReviewedCount(0);
            setCorrectCount(0);
            setSessionState('reviewing');
        } catch (error) {
            console.error('Error starting session:', error);
            toast.error('Failed to load cards');
        } finally {
            setLoading(false);
        }
    };

    // Handle rating a card
    const rateCard = async (rating: 1 | 2 | 3 | 4) => {
        if (!user || !cards[currentIndex]) return;

        const card = cards[currentIndex];

        try {
            await updateSRSCard(card.id, rating, user.uid);

            setReviewedCount(prev => prev + 1);
            if (rating >= 3) {
                setCorrectCount(prev => prev + 1);
            }

            // Move to next card or complete
            if (currentIndex + 1 >= cards.length) {
                setSessionState('complete');
            } else {
                setCurrentIndex(prev => prev + 1);
                setShowAnswer(false);
            }
        } catch (error) {
            console.error('Error rating card:', error);
            toast.error('Failed to save review');
        }
    };

    // End session and go back to idle
    const endSession = () => {
        setSessionState('idle');
        setCards([]);
        setCurrentIndex(0);
        setShowAnswer(false);
        loadCardCounts();
    };

    const currentCard = cards[currentIndex];

    // Render idle state
    if (sessionState === 'idle') {
        return (
            <div className="space-y-8 font-mono">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-[#00f3ff] flex items-center gap-2">
                        <Brain className="w-6 h-6" />
                        SRS TRAINING
                    </h1>
                    <p className="text-zinc-500 text-sm mt-1">
                        Spaced Repetition System - {course?.flag} {course?.name}
                    </p>
                </div>

                {loading ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        <Skeleton className="h-48 bg-zinc-800" />
                        <Skeleton className="h-48 bg-zinc-800" />
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Review Cards */}
                        <Card className="border-zinc-800 bg-zinc-900/30 hover:border-[#00f3ff]/50 transition-colors">
                            <CardHeader>
                                <CardTitle className="text-white flex items-center justify-between">
                                    <span className="flex items-center gap-2">
                                        <RotateCcw className="w-5 h-5 text-[#00f3ff]" />
                                        REVIEW
                                    </span>
                                    <Badge className="bg-[#00f3ff]/20 text-[#00f3ff]">
                                        {dueCards} due
                                    </Badge>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-zinc-400 text-sm">
                                    Review cards that are due. These are cards you've seen before and need to reinforce.
                                </p>
                                <Button
                                    onClick={() => startSession('review')}
                                    disabled={dueCards === 0}
                                    className="w-full bg-[#00f3ff] text-black hover:bg-[#00f3ff]/80"
                                >
                                    {dueCards > 0 ? 'Start Review Session' : 'No Cards Due'}
                                </Button>
                            </CardContent>
                        </Card>

                        {/* New Cards */}
                        <Card className="border-zinc-800 bg-zinc-900/30 hover:border-[#00ff41]/50 transition-colors">
                            <CardHeader>
                                <CardTitle className="text-white flex items-center justify-between">
                                    <span className="flex items-center gap-2">
                                        <Zap className="w-5 h-5 text-[#00ff41]" />
                                        NEW CARDS
                                    </span>
                                    <Badge className="bg-[#00ff41]/20 text-[#00ff41]">
                                        {newCards} available
                                    </Badge>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-zinc-400 text-sm">
                                    Learn new vocabulary and phrases. New cards will be added to your review queue.
                                </p>
                                <Button
                                    onClick={() => startSession('new')}
                                    disabled={newCards === 0}
                                    variant="outline"
                                    className="w-full border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/20"
                                >
                                    {newCards > 0 ? 'Learn New Cards' : 'No New Cards'}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Stats Summary */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardHeader>
                        <CardTitle className="text-white text-lg">How SRS Works</CardTitle>
                    </CardHeader>
                    <CardContent className="text-zinc-400 text-sm space-y-2">
                        <p>Spaced Repetition uses the FSRS algorithm to optimize your learning:</p>
                        <ul className="list-disc list-inside space-y-1 ml-2">
                            <li><strong className="text-[#ff0033]">Again (1)</strong> - Forgot completely, see again soon</li>
                            <li><strong className="text-yellow-400">Hard (2)</strong> - Remembered with difficulty</li>
                            <li><strong className="text-[#00ff41]">Good (3)</strong> - Remembered correctly</li>
                            <li><strong className="text-[#00f3ff]">Easy (4)</strong> - Too easy, increase interval</li>
                        </ul>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Render complete state
    if (sessionState === 'complete') {
        const accuracy = reviewedCount > 0 ? Math.round((correctCount / reviewedCount) * 100) : 0;

        return (
            <div className="space-y-8 font-mono max-w-2xl mx-auto">
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="py-12 text-center">
                        <Trophy className="w-16 h-16 text-[#00f3ff] mx-auto mb-6" />
                        <h2 className="text-2xl font-bold text-white mb-2">SESSION COMPLETE!</h2>
                        <p className="text-zinc-400 mb-8">Great work, Recruit!</p>

                        <div className="grid grid-cols-3 gap-4 mb-8">
                            <div className="p-4 bg-black/40 rounded-lg">
                                <p className="text-3xl font-bold text-white">{reviewedCount}</p>
                                <p className="text-xs text-zinc-500">Cards Reviewed</p>
                            </div>
                            <div className="p-4 bg-black/40 rounded-lg">
                                <p className="text-3xl font-bold text-[#00ff41]">{correctCount}</p>
                                <p className="text-xs text-zinc-500">Correct</p>
                            </div>
                            <div className="p-4 bg-black/40 rounded-lg">
                                <p className="text-3xl font-bold text-[#00f3ff]">{accuracy}%</p>
                                <p className="text-xs text-zinc-500">Accuracy</p>
                            </div>
                        </div>

                        <Button onClick={endSession} className="bg-[#00f3ff] text-black hover:bg-[#00f3ff]/80">
                            Back to SRS Home
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Render reviewing state
    return (
        <div className="space-y-6 font-mono max-w-2xl mx-auto">
            {/* Progress Bar */}
            <div className="space-y-2">
                <div className="flex justify-between text-sm text-zinc-400">
                    <span>Progress</span>
                    <span>{currentIndex + 1} / {cards.length}</span>
                </div>
                <Progress value={((currentIndex + 1) / cards.length) * 100} className="h-2" />
            </div>

            {/* Card */}
            {currentCard && (
                <Card className="border-zinc-800 bg-zinc-900/30 min-h-[400px] flex flex-col">
                    <CardContent className="flex-1 flex flex-col justify-center py-12">
                        {/* Front of card */}
                        <div className="text-center mb-8">
                            <Badge className="mb-4 bg-zinc-800 text-zinc-400">
                                {currentCard.category || 'Vocabulary'}
                            </Badge>
                            <h2 className="text-3xl font-bold text-white mb-2">
                                {currentCard.front}
                            </h2>
                            {currentCard.pronunciation && (
                                <p className="text-zinc-500 text-lg">{currentCard.pronunciation}</p>
                            )}
                        </div>

                        {/* Back of card (shown when revealed) */}
                        {showAnswer ? (
                            <div className="text-center border-t border-zinc-800 pt-8 mt-4">
                                <p className="text-2xl text-[#00f3ff] mb-2">{currentCard.back}</p>
                                {currentCard.example && (
                                    <p className="text-zinc-400 italic mt-4">"{currentCard.example}"</p>
                                )}
                                {currentCard.notes && (
                                    <p className="text-zinc-500 text-sm mt-4">{currentCard.notes}</p>
                                )}
                            </div>
                        ) : (
                            <div className="text-center">
                                <Button
                                    onClick={() => setShowAnswer(true)}
                                    className="bg-zinc-800 text-white hover:bg-zinc-700"
                                    size="lg"
                                >
                                    Show Answer
                                </Button>
                            </div>
                        )}
                    </CardContent>

                    {/* Rating Buttons */}
                    {showAnswer && (
                        <div className="border-t border-zinc-800 p-4">
                            <p className="text-center text-zinc-500 text-sm mb-4">How well did you know this?</p>
                            <div className="grid grid-cols-4 gap-2">
                                <Button
                                    onClick={() => rateCard(1)}
                                    variant="outline"
                                    className="border-[#ff0033] text-[#ff0033] hover:bg-[#ff0033]/20 flex flex-col py-4 h-auto"
                                >
                                    <X className="w-5 h-5 mb-1" />
                                    <span className="text-xs">Again</span>
                                </Button>
                                <Button
                                    onClick={() => rateCard(2)}
                                    variant="outline"
                                    className="border-yellow-400 text-yellow-400 hover:bg-yellow-400/20 flex flex-col py-4 h-auto"
                                >
                                    <Clock className="w-5 h-5 mb-1" />
                                    <span className="text-xs">Hard</span>
                                </Button>
                                <Button
                                    onClick={() => rateCard(3)}
                                    variant="outline"
                                    className="border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/20 flex flex-col py-4 h-auto"
                                >
                                    <Check className="w-5 h-5 mb-1" />
                                    <span className="text-xs">Good</span>
                                </Button>
                                <Button
                                    onClick={() => rateCard(4)}
                                    variant="outline"
                                    className="border-[#00f3ff] text-[#00f3ff] hover:bg-[#00f3ff]/20 flex flex-col py-4 h-auto"
                                >
                                    <Zap className="w-5 h-5 mb-1" />
                                    <span className="text-xs">Easy</span>
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>
            )}

            {/* End Session Button */}
            <div className="text-center">
                <Button variant="ghost" onClick={endSession} className="text-zinc-500">
                    End Session Early
                </Button>
            </div>
        </div>
    );
}
