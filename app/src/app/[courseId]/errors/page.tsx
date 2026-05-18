'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/firebase/auth";
import { useCourseContext } from "@/lib/course-context";
import { getErrorBankEntries, updateErrorBankEntry, type ErrorBankEntry } from "@/lib/firebase/progress";
import {
    AlertCircle,
    RotateCcw,
    Check,
    X,
    Clock,
    Zap,
    BookOpen,
    MessageSquare,
    Volume2,
    Filter,
} from 'lucide-react';
import { toast } from 'sonner';

type ViewMode = 'all' | 'review';
type ErrorType = 'all' | 'vocabulary' | 'grammar' | 'pronunciation' | 'drill';

export default function ErrorsPage() {
    const { user } = useAuth();
    const { courseId, course } = useCourseContext();
    const [loading, setLoading] = useState(true);
    const [entries, setEntries] = useState<ErrorBankEntry[]>([]);
    const [reviewEntries, setReviewEntries] = useState<ErrorBankEntry[]>([]);
    const [viewMode, setViewMode] = useState<ViewMode>('all');
    const [filterType, setFilterType] = useState<ErrorType>('all');
    const [reviewIndex, setReviewIndex] = useState(0);
    const [showAnswer, setShowAnswer] = useState(false);

    const loadEntries = useCallback(async () => {
        if (!user) return;

        try {
            setLoading(true);
            const [allEntries, dueEntries] = await Promise.all([
                getErrorBankEntries(user.uid, false),
                getErrorBankEntries(user.uid, true),
            ]);
            setEntries(allEntries);
            setReviewEntries(dueEntries);
        } catch (error) {
            console.error('Error loading error bank:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        loadEntries();
    }, [loadEntries]);

    const startReview = () => {
        if (reviewEntries.length === 0) {
            toast.info('No errors due for review!');
            return;
        }
        setViewMode('review');
        setReviewIndex(0);
        setShowAnswer(false);
    };

    const rateEntry = async (rating: 1 | 2 | 3 | 4) => {
        const entry = reviewEntries[reviewIndex];
        if (!entry?.id) return;

        try {
            await updateErrorBankEntry(entry.id, rating);

            if (reviewIndex + 1 >= reviewEntries.length) {
                toast.success('Review complete!');
                setViewMode('all');
                loadEntries();
            } else {
                setReviewIndex(prev => prev + 1);
                setShowAnswer(false);
            }
        } catch (error) {
            console.error('Error updating entry:', error);
            toast.error('Failed to save review');
        }
    };

    const filteredEntries = filterType === 'all' 
        ? entries 
        : entries.filter(e => e.errorType === filterType);

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'vocabulary': return <BookOpen className="w-4 h-4" />;
            case 'grammar': return <MessageSquare className="w-4 h-4" />;
            case 'pronunciation': return <Volume2 className="w-4 h-4" />;
            case 'drill': return <Zap className="w-4 h-4" />;
            default: return <AlertCircle className="w-4 h-4" />;
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'vocabulary': return 'bg-[#00f3ff]/20 text-[#00f3ff]';
            case 'grammar': return 'bg-purple-500/20 text-purple-400';
            case 'pronunciation': return 'bg-yellow-500/20 text-yellow-400';
            case 'drill': return 'bg-[#00ff41]/20 text-[#00ff41]';
            default: return 'bg-zinc-500/20 text-zinc-400';
        }
    };

    if (loading) {
        return (
            <div className="space-y-8 font-mono">
                <Skeleton className="h-8 w-48 bg-zinc-800" />
                <div className="grid gap-4">
                    {[...Array(5)].map((_, i) => (
                        <Skeleton key={i} className="h-24 bg-zinc-800" />
                    ))}
                </div>
            </div>
        );
    }

    // Review Mode
    if (viewMode === 'review' && reviewEntries.length > 0) {
        const currentEntry = reviewEntries[reviewIndex];

        return (
            <div className="space-y-6 font-mono max-w-2xl mx-auto">
                {/* Progress */}
                <div className="flex justify-between items-center">
                    <Button variant="ghost" onClick={() => setViewMode('all')} className="text-zinc-500">
                        <X className="w-4 h-4 mr-2" /> Exit Review
                    </Button>
                    <span className="text-zinc-400">{reviewIndex + 1} / {reviewEntries.length}</span>
                </div>

                {/* Card */}
                <Card className="border-zinc-800 bg-zinc-900/30 min-h-[350px]">
                    <CardContent className="py-12">
                        <div className="text-center mb-6">
                            <Badge className={getTypeColor(currentEntry.errorType)}>
                                {getTypeIcon(currentEntry.errorType)}
                                <span className="ml-2 capitalize">{currentEntry.errorType}</span>
                            </Badge>
                        </div>

                        <h2 className="text-3xl font-bold text-white text-center mb-4">
                            {currentEntry.word}
                        </h2>

                        {showAnswer ? (
                            <div className="text-center border-t border-zinc-800 pt-6 mt-6">
                                <p className="text-zinc-400 italic">"{currentEntry.context}"</p>
                                <p className="text-zinc-500 text-sm mt-4">
                                    From: {currentEntry.sourceLesson}
                                </p>
                                <p className="text-zinc-600 text-xs mt-2">
                                    Reviewed {currentEntry.reviewCount} times
                                </p>
                            </div>
                        ) : (
                            <div className="text-center mt-8">
                                <Button onClick={() => setShowAnswer(true)} className="bg-zinc-800 text-white hover:bg-zinc-700">
                                    Show Context
                                </Button>
                            </div>
                        )}
                    </CardContent>

                    {showAnswer && (
                        <div className="border-t border-zinc-800 p-4">
                            <p className="text-center text-zinc-500 text-sm mb-4">How confident are you now?</p>
                            <div className="grid grid-cols-4 gap-2">
                                <Button onClick={() => rateEntry(1)} variant="outline" className="border-[#ff0033] text-[#ff0033] hover:bg-[#ff0033]/20 flex flex-col py-3 h-auto">
                                    <X className="w-4 h-4" />
                                    <span className="text-xs">Again</span>
                                </Button>
                                <Button onClick={() => rateEntry(2)} variant="outline" className="border-yellow-400 text-yellow-400 hover:bg-yellow-400/20 flex flex-col py-3 h-auto">
                                    <Clock className="w-4 h-4" />
                                    <span className="text-xs">Hard</span>
                                </Button>
                                <Button onClick={() => rateEntry(3)} variant="outline" className="border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/20 flex flex-col py-3 h-auto">
                                    <Check className="w-4 h-4" />
                                    <span className="text-xs">Good</span>
                                </Button>
                                <Button onClick={() => rateEntry(4)} variant="outline" className="border-[#00f3ff] text-[#00f3ff] hover:bg-[#00f3ff]/20 flex flex-col py-3 h-auto">
                                    <Zap className="w-4 h-4" />
                                    <span className="text-xs">Easy</span>
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        );
    }

    // All Errors View
    return (
        <div className="space-y-8 font-mono">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#ff0033] flex items-center gap-2">
                        <AlertCircle className="w-6 h-6" />
                        ERROR BANK
                    </h1>
                    <p className="text-zinc-500 text-sm mt-1">
                        Track and review your recurring mistakes - {course?.flag} {course?.name}
                    </p>
                </div>

                <Button
                    onClick={startReview}
                    disabled={reviewEntries.length === 0}
                    className="bg-[#ff0033] text-white hover:bg-[#ff0033]/80"
                >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Review Due ({reviewEntries.length})
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="pt-4 pb-4 text-center">
                        <p className="text-2xl font-bold text-white">{entries.length}</p>
                        <p className="text-xs text-zinc-500">Total Errors</p>
                    </CardContent>
                </Card>
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="pt-4 pb-4 text-center">
                        <p className="text-2xl font-bold text-[#ff0033]">{reviewEntries.length}</p>
                        <p className="text-xs text-zinc-500">Due for Review</p>
                    </CardContent>
                </Card>
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="pt-4 pb-4 text-center">
                        <p className="text-2xl font-bold text-[#00f3ff]">{entries.filter(e => e.errorType === 'vocabulary').length}</p>
                        <p className="text-xs text-zinc-500">Vocabulary</p>
                    </CardContent>
                </Card>
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="pt-4 pb-4 text-center">
                        <p className="text-2xl font-bold text-purple-400">{entries.filter(e => e.errorType === 'grammar').length}</p>
                        <p className="text-xs text-zinc-500">Grammar</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filter */}
            <div className="flex gap-2 flex-wrap">
                <Button
                    variant={filterType === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilterType('all')}
                    className={filterType === 'all' ? 'bg-zinc-700' : 'border-zinc-700'}
                >
                    All
                </Button>
                {(['vocabulary', 'grammar', 'pronunciation', 'drill'] as const).map(type => (
                    <Button
                        key={type}
                        variant={filterType === type ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilterType(type)}
                        className={filterType === type ? 'bg-zinc-700' : 'border-zinc-700'}
                    >
                        {getTypeIcon(type)}
                        <span className="ml-1 capitalize">{type}</span>
                    </Button>
                ))}
            </div>

            {/* Entries List */}
            {filteredEntries.length === 0 ? (
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="py-12 text-center">
                        <AlertCircle className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-white mb-2">No Errors Yet</h3>
                        <p className="text-zinc-500">
                            Great job! Complete drills and quizzes to track your mistakes here.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    {filteredEntries.map(entry => (
                        <Card key={entry.id} className="border-zinc-800 bg-zinc-900/30 hover:border-zinc-700 transition-colors">
                            <CardContent className="py-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Badge className={getTypeColor(entry.errorType)}>
                                                {getTypeIcon(entry.errorType)}
                                                <span className="ml-1 capitalize">{entry.errorType}</span>
                                            </Badge>
                                            <span className="text-zinc-600 text-xs">
                                                Reviewed {entry.reviewCount}x
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-bold text-white">{entry.word}</h3>
                                        <p className="text-zinc-500 text-sm mt-1 italic">"{entry.context}"</p>
                                    </div>
                                    <div className="text-right text-xs text-zinc-600">
                                        <p>Next review:</p>
                                        <p className="text-zinc-400">
                                            {new Date(entry.nextReview).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
