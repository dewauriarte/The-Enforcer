// ============================================
// QUIZ BROWSER PAGE
// Browse and start all available quizzes
// ============================================

'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCourseContext } from '@/lib/course-context';
import { useAuth } from '@/lib/firebase/auth';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAllPublishedQuizzes, getPublishedVolumes } from '@/lib/firebase/content';
import type { Quiz, Volume } from '@/types';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import {
    ArrowLeft,
    Target,
    Play,
    Search,
    Clock,
    Star,
    Loader2,
    HelpCircle,
    Trophy,
    Shuffle,
    CheckCircle,
    Percent,
    Timer,
    Wand2,
} from 'lucide-react';

// ============================================
// QUIZ TYPE CONFIG
// ============================================

const quizTypeConfig: Record<string, { label: string; color: string; bgColor: string }> = {
    adaptive: { label: 'Adaptive', color: 'text-purple-400', bgColor: 'bg-purple-500/20 border-purple-500/30' },
    fixed: { label: 'Fixed', color: 'text-blue-400', bgColor: 'bg-blue-500/20 border-blue-500/30' },
    timed: { label: 'Timed', color: 'text-red-400', bgColor: 'bg-red-500/20 border-red-500/30' },
    practice: { label: 'Practice', color: 'text-green-400', bgColor: 'bg-green-500/20 border-green-500/30' },
    final_exam: { label: 'Final Exam', color: 'text-yellow-400', bgColor: 'bg-yellow-500/20 border-yellow-500/30' },
    chapter_test: { label: 'Chapter Test', color: 'text-orange-400', bgColor: 'bg-orange-500/20 border-orange-500/30' },
    lesson_quiz: { label: 'Lesson Quiz', color: 'text-teal-400', bgColor: 'bg-teal-500/20 border-teal-500/30' },
};

// ============================================
// DIFFICULTY STARS
// ============================================

function DifficultyStars({ difficulty }: { difficulty: number }) {
    const stars = Math.min(5, Math.max(1, difficulty));
    return (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
                <Star
                    key={i}
                    className={cn(
                        'w-3 h-3',
                        i <= stars ? 'text-yellow-400 fill-yellow-400' : 'text-zinc-600'
                    )}
                />
            ))}
        </div>
    );
}

// ============================================
// QUIZ CARD
// ============================================

interface QuizCardProps {
    quiz: Quiz;
    courseId: string;
    onStart: () => void;
}

function QuizCard({ quiz, courseId, onStart }: QuizCardProps) {
    const config = quizTypeConfig[quiz.type] || { label: quiz.type, color: 'text-[#ff0033]', bgColor: 'bg-[#ff0033]/20 border-[#ff0033]/30' };
    const difficulty =
        quiz.questions?.length
            ? Math.round(quiz.questions.reduce((sum, q) => sum + (q.difficulty || 3), 0) / quiz.questions.length)
            : undefined;

    return (
        <Card className="border-zinc-800 bg-zinc-900/50 hover:border-[#ff0033]/50 transition-all group">
            <CardContent className="p-4">
                <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center border',
                        'bg-zinc-800 border-zinc-700 group-hover:border-[#ff0033]/50'
                    )}>
                        <Target className="w-5 h-5 text-[#ff0033]" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white truncate group-hover:text-[#ff0033] transition-colors">
                            {quiz.title}
                        </h3>
                        <div className="flex items-center gap-3 mt-1">
                            <span className={cn(
                                'text-xs font-medium px-2 py-0.5 rounded border',
                                config.bgColor, config.color
                            )}>
                                {config.label}
                            </span>
                            {difficulty && (
                                <DifficultyStars difficulty={difficulty as 1 | 2 | 3 | 4 | 5} />
                            )}
                        </div>
                        {quiz.description && (
                            <p className="text-xs text-zinc-500 mt-2 line-clamp-2">
                                {quiz.description}
                            </p>
                        )}
                        <div className="flex items-center gap-4 mt-3 text-xs text-zinc-500">
                            <span className="flex items-center gap-1">
                                <HelpCircle className="w-3 h-3" />
                                {quiz.questions?.length || 0} questions
                            </span>
                            {quiz.timeLimit && (
                                <span className="flex items-center gap-1">
                                    <Timer className="w-3 h-3" />
                                    {quiz.timeLimit} min
                                </span>
                            )}
                            <span className="flex items-center gap-1">
                                <Percent className="w-3 h-3" />
                                {quiz.passingScore || 60}% to pass
                            </span>
                        </div>
                    </div>

                    {/* Start Button */}
                    <Button
                        onClick={onStart}
                        size="sm"
                        className="bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033] hover:bg-[#ff0033]/30 rounded-none flex-shrink-0"
                    >
                        <Play className="w-4 h-4 mr-1" />
                        Start
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

// ============================================
// FILTER PILLS
// ============================================

interface FilterPillProps {
    label: string;
    active: boolean;
    onClick: () => void;
}

function FilterPill({ label, active, onClick }: FilterPillProps) {
    return (
        <button
            onClick={onClick}
            className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                active
                    ? 'bg-[#ff0033]/20 border-[#ff0033] text-[#ff0033]'
                    : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-600'
            )}
        >
            {label}
        </button>
    );
}

// ============================================
// MAIN PAGE
// ============================================

export default function QuizBrowserPage() {
    const { courseId } = useCourseContext();
    const { user } = useAuth();
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [volumes, setVolumes] = useState<Volume[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState<string | null>(null);
    const [selectedDifficulty, setSelectedDifficulty] = useState<number | null>(null);

    // Load quizzes
    useEffect(() => {
        async function loadData() {
            if (!user) return;
            try {
                setLoading(true);
                const [quizzesData, volumesData] = await Promise.all([
                    getAllPublishedQuizzes(100, courseId),
                    getPublishedVolumes(courseId),
                ]);
                setQuizzes(quizzesData);
                setVolumes(volumesData);
            } catch (error) {
                console.error('Error loading quizzes:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [user, courseId]);

    // Get unique quiz types
    const quizTypes = useMemo(() => {
        const types = new Set(quizzes.map(q => q.type));
        return Array.from(types).sort();
    }, [quizzes]);

    // Filter quizzes
    const filteredQuizzes = useMemo(() => {
        return quizzes.filter(quiz => {
            // Search filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                if (!quiz.title.toLowerCase().includes(query) &&
                    !(quiz.description?.toLowerCase().includes(query))) {
                    return false;
                }
            }
            // Type filter
            if (selectedType && quiz.type !== selectedType) {
                return false;
            }
            // Difficulty filter
            if (selectedDifficulty) {
                const avgDifficulty = quiz.questions?.length
                    ? Math.round(quiz.questions.reduce((sum, q) => sum + (q.difficulty || 3), 0) / quiz.questions.length)
                    : undefined;
                if (!avgDifficulty || avgDifficulty !== selectedDifficulty) {
                return false;
                }
            }
            return true;
        });
    }, [quizzes, searchQuery, selectedType, selectedDifficulty]);

    // Start quiz
    const handleStartQuiz = (quizId: string) => {
        router.push(`/${courseId}/perform?quizId=${quizId}`);
    };

    // Start random quiz
    const handleRandomQuiz = () => {
        if (filteredQuizzes.length > 0) {
            const randomIndex = Math.floor(Math.random() * filteredQuizzes.length);
            handleStartQuiz(filteredQuizzes[randomIndex].id);
        }
    };

    const handleAdaptiveQuiz = () => {
        router.push(`/${courseId}/perform?mode=quizzes&adaptive=1`);
    };

    return (
        <div className="space-y-6 font-mono max-w-4xl mx-auto pb-16">
            {/* Header */}
            <div className="flex items-center gap-4 border-b border-zinc-800 pb-4">
                <Link href={`/${courseId}`}>
                    <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-[#ff0033]">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Dashboard
                    </Button>
                </Link>
                <div className="flex-1">
                    <h1 className="text-xl font-bold text-[#ff0033] tracking-wider flex items-center gap-2">
                        <Target className="w-5 h-5" />
                        QUIZ BROWSER
                    </h1>
                    <p className="text-zinc-500 text-xs">
                        {filteredQuizzes.length} quizzes available
                    </p>
                </div>
                <Button
                    onClick={handleAdaptiveQuiz}
                    className="bg-purple-500/20 text-purple-300 border border-purple-500/30 hover:bg-purple-500/30 rounded-none"
                >
                    <Wand2 className="w-4 h-4 mr-2" />
                    Adaptive Quiz
                </Button>
                <Button
                    onClick={handleRandomQuiz}
                    disabled={filteredQuizzes.length === 0}
                    className="bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033] hover:bg-[#ff0033]/30 rounded-none"
                >
                    <Shuffle className="w-4 h-4 mr-2" />
                    Random Quiz
                </Button>
            </div>

            {/* Search & Filters */}
            <div className="space-y-4">
                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <Input
                        placeholder="Search quizzes..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500"
                    />
                </div>

                {/* Type Filters */}
                <div className="flex flex-wrap gap-2">
                    <FilterPill
                        label="All Types"
                        active={selectedType === null}
                        onClick={() => setSelectedType(null)}
                    />
                    {quizTypes.map(type => {
                        const config = quizTypeConfig[type];
                        return (
                            <FilterPill
                                key={type}
                                label={config?.label || type}
                                active={selectedType === type}
                                onClick={() => setSelectedType(selectedType === type ? null : type)}
                            />
                        );
                    })}
                </div>

                {/* Difficulty Filters */}
                <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500">Difficulty:</span>
                    <FilterPill
                        label="All"
                        active={selectedDifficulty === null}
                        onClick={() => setSelectedDifficulty(null)}
                    />
                    {[1, 2, 3, 4, 5].map(diff => (
                        <button
                            key={diff}
                            onClick={() => setSelectedDifficulty(selectedDifficulty === diff ? null : diff)}
                            className={cn(
                                'flex items-center gap-1 px-2 py-1 rounded border transition-all',
                                selectedDifficulty === diff
                                    ? 'bg-yellow-400/20 border-yellow-400 text-yellow-400'
                                    : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-600'
                            )}
                        >
                            {[...Array(diff)].map((_, i) => (
                                <Star key={i} className="w-3 h-3 fill-current" />
                            ))}
                        </button>
                    ))}
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 text-[#ff0033] animate-spin" />
                    <span className="ml-3 text-zinc-400">Loading quizzes...</span>
                </div>
            )}

            {/* Empty State */}
            {!loading && filteredQuizzes.length === 0 && (
                <div className="text-center py-12">
                    <Target className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                    <p className="text-zinc-400">No quizzes found</p>
                    <p className="text-zinc-500 text-sm mt-1">
                        {searchQuery || selectedType || selectedDifficulty
                            ? 'Try adjusting your filters'
                            : 'Check back soon for new quizzes!'}
                    </p>
                    {(searchQuery || selectedType || selectedDifficulty) && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedType(null);
                                setSelectedDifficulty(null);
                            }}
                            className="mt-4 text-[#ff0033]"
                        >
                            Clear Filters
                        </Button>
                    )}
                </div>
            )}

            {/* Quiz Grid */}
            {!loading && filteredQuizzes.length > 0 && (
                <div className="grid gap-4">
                    {filteredQuizzes.map(quiz => (
                        <QuizCard
                            key={quiz.id}
                            quiz={quiz}
                            courseId={courseId}
                            onStart={() => handleStartQuiz(quiz.id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
