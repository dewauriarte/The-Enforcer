// ============================================
// COURSE PERFORM PAGE
// Quiz, Speaking, and Writing tasks for PERFORM mode
// ============================================

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/firebase/auth";
import { buildClientAIContext } from '@/lib/ai/client-context';
import { useCourseContext } from '@/lib/course-context';
import {
    getQuizById,
    getQuizzesByLesson,
    getQuizzesByChapter,
    getAllPublishedQuizzes,
    getPerformTasksByLesson,
    getPerformTasksByChapter,
    getPublishedPerformTasks,
} from "@/lib/firebase/content";
import {
    recordQuizAttempt,
    updateLessonModeStatus,
    addPoints,
    addToErrorBank,
} from "@/lib/firebase/progress";
import { recordPerformAttempt } from '@/lib/firebase/perform';
import { SpeakingTask, WritingTask } from "@/components/perform";
import type { SpeakingResult } from "@/components/perform/speaking-task";
import type { WritingResult } from "@/components/perform/writing-task";
import type { Quiz, QuizQuestion, QuestionType, PerformTask, CEFRLevel } from "@/types";
import {
    Target,
    ArrowLeft,
    ArrowRight,
    CheckCircle,
    XCircle,
    Clock,
    RotateCcw,
    Trophy,
    AlertTriangle,
    Play,
    Timer,
    Loader2,
    Medal,
    Flame,
    Mic,
    PenLine,
    FileQuestion,
} from 'lucide-react';

// ============================================
// TYPES
// ============================================

interface QuizState {
    quiz: Quiz | null;
    currentQuestionIndex: number;
    answers: Map<string, UserAnswer>;
    startTime: number;
    questionStartTime: number;
    isComplete: boolean;
    timeRemaining: number | null; // null if no time limit
}

interface UserAnswer {
    questionId: string;
    userAnswer: string | string[];
    isCorrect: boolean;
    timeSpent: number; // ms
    points: number;
}

interface QuizResults {
    totalScore: number;
    maxScore: number;
    percentage: number;
    correctCount: number;
    totalQuestions: number;
    totalTime: number;
    passed: boolean;
    streakBonus: number;
    speedBonus: number;
}

// ============================================
// QUESTION COMPONENTS
// ============================================

interface QuestionProps {
    question: QuizQuestion;
    onAnswer: (answer: string | string[], isCorrect: boolean, points: number) => void;
    showFeedback: boolean;
    userAnswer?: string | string[];
    isCorrect?: boolean;
    timeLimit?: number;
}

// Multiple Choice Question
function MultipleChoiceQuestion({ question, onAnswer, showFeedback, userAnswer, isCorrect }: QuestionProps) {
    const [selected, setSelected] = useState<number | null>(null);

    const handleSelect = (index: number) => {
        if (showFeedback) return;
        setSelected(index);
        const answer = question.options?.[index] || '';
        const correct = Array.isArray(question.correctAnswer)
            ? question.correctAnswer.includes(answer)
            : answer.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim();
        onAnswer(answer, correct, correct ? question.points : 0);
    };

    return (
        <div className="space-y-4">
            <div className="text-lg text-white mb-6">{question.question}</div>

            {question.questionImageUrl && (
                <img
                    src={question.questionImageUrl}
                    alt="Question"
                    className="max-w-md mx-auto mb-4 rounded border border-zinc-700"
                />
            )}

            <div className="grid gap-3">
                {question.options?.map((option, index) => {
                    const isSelected = selected === index || userAnswer === option;
                    const correctAnswer = Array.isArray(question.correctAnswer)
                        ? question.correctAnswer[0]
                        : question.correctAnswer;
                    const isCorrectOption = option.toLowerCase().trim() === correctAnswer.toLowerCase().trim();

                    let borderColor = 'border-zinc-700 hover:border-[#ff0033]';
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
                        borderColor = 'border-[#ff0033]';
                        bgColor = 'bg-[#ff0033]/10';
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

// Multiple Select Question (checkbox style)
function MultipleSelectQuestion({ question, onAnswer, showFeedback, userAnswer, isCorrect }: QuestionProps) {
    const [selected, setSelected] = useState<Set<string>>(new Set());

    const toggleOption = (option: string) => {
        if (showFeedback) return;
        const newSelected = new Set(selected);
        if (newSelected.has(option)) {
            newSelected.delete(option);
        } else {
            newSelected.add(option);
        }
        setSelected(newSelected);
    };

    const handleSubmit = () => {
        if (showFeedback) return;
        const answers = Array.from(selected);
        const correctAnswers = Array.isArray(question.correctAnswer)
            ? question.correctAnswer
            : [question.correctAnswer];

        // Check if all selected are correct and all correct are selected
        const allCorrectSelected = correctAnswers.every(a =>
            answers.some(s => s.toLowerCase().trim() === a.toLowerCase().trim())
        );
        const noWrongSelected = answers.every(a =>
            correctAnswers.some(c => c.toLowerCase().trim() === a.toLowerCase().trim())
        );

        const correct = allCorrectSelected && noWrongSelected;
        onAnswer(answers, correct, correct ? question.points : 0);
    };

    return (
        <div className="space-y-4">
            <div className="text-lg text-white mb-2">{question.question}</div>
            <p className="text-sm text-zinc-500 mb-4">Select all that apply</p>

            <div className="grid gap-3">
                {question.options?.map((option, index) => {
                    const isSelected = selected.has(option) ||
                        (Array.isArray(userAnswer) && userAnswer.includes(option));
                    const correctAnswers = Array.isArray(question.correctAnswer)
                        ? question.correctAnswer
                        : [question.correctAnswer];
                    const isCorrectOption = correctAnswers.some(c =>
                        c.toLowerCase().trim() === option.toLowerCase().trim()
                    );

                    let borderColor = 'border-zinc-700 hover:border-[#ff0033]';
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
                        borderColor = 'border-[#ff0033]';
                        bgColor = 'bg-[#ff0033]/10';
                    }

                    return (
                        <button
                            key={index}
                            onClick={() => toggleOption(option)}
                            disabled={showFeedback}
                            className={`p-4 text-left border ${borderColor} ${bgColor} transition-all disabled:cursor-not-allowed flex items-center gap-3`}
                        >
                            <div className={`w-5 h-5 border ${isSelected ? 'bg-[#ff0033] border-[#ff0033]' : 'border-zinc-600'} flex items-center justify-center`}>
                                {isSelected && <CheckCircle className="w-3 h-3 text-white" />}
                            </div>
                            <span className="text-white">{option}</span>
                        </button>
                    );
                })}
            </div>

            {!showFeedback && (
                <Button
                    onClick={handleSubmit}
                    disabled={selected.size === 0}
                    className="mt-4 bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033] hover:bg-[#ff0033]/30 rounded-none w-full"
                >
                    Submit Answer
                </Button>
            )}
        </div>
    );
}

// True/False Question
function TrueFalseQuestion({ question, onAnswer, showFeedback, userAnswer, isCorrect }: QuestionProps) {
    const [selected, setSelected] = useState<string | null>(null);

    const handleSelect = (value: string) => {
        if (showFeedback) return;
        setSelected(value);
        const correct = value.toLowerCase() === question.correctAnswer.toString().toLowerCase();
        onAnswer(value, correct, correct ? question.points : 0);
    };

    const options = ['True', 'False'];

    return (
        <div className="space-y-4">
            <div className="text-lg text-white mb-6">{question.question}</div>

            <div className="flex gap-4 justify-center">
                {options.map((option) => {
                    const isSelected = selected === option || userAnswer === option;
                    const isCorrectOption = option.toLowerCase() === question.correctAnswer.toString().toLowerCase();

                    let borderColor = 'border-zinc-700 hover:border-[#ff0033]';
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
                        borderColor = 'border-[#ff0033]';
                        bgColor = 'bg-[#ff0033]/10';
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

            {showFeedback && question.explanation && (
                <div className="p-4 border border-zinc-700 bg-zinc-900/50 mt-4">
                    <p className="text-zinc-400 text-sm">{question.explanation}</p>
                </div>
            )}
        </div>
    );
}

// Fill in the Blank Question
function FillBlankQuestion({ question, onAnswer, showFeedback, userAnswer, isCorrect }: QuestionProps) {
    const [input, setInput] = useState('');

    const handleSubmit = () => {
        if (showFeedback || !input.trim()) return;
        const correct = input.toLowerCase().trim() === question.correctAnswer.toString().toLowerCase().trim();
        onAnswer(input, correct, correct ? question.points : 0);
    };

    return (
        <div className="space-y-4">
            <div className="text-lg text-white mb-6">{question.question}</div>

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
                        className="bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033] hover:bg-[#ff0033]/30 rounded-none"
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
                                Correct answer: <span className="text-[#00ff41]">{question.correctAnswer}</span>
                            </p>
                        </div>
                    )}
                    {question.explanation && (
                        <p className="text-zinc-400 text-sm mt-2">{question.explanation}</p>
                    )}
                </div>
            )}
        </div>
    );
}

// Short Answer Question
function ShortAnswerQuestion({ question, onAnswer, showFeedback, userAnswer, isCorrect }: QuestionProps) {
    const [input, setInput] = useState('');

    const handleSubmit = () => {
        if (showFeedback || !input.trim()) return;
        // For short answer, we do a simple comparison but could be enhanced
        const correct = input.toLowerCase().trim() === question.correctAnswer.toString().toLowerCase().trim();
        onAnswer(input, correct, correct ? question.points : 0);
    };

    return (
        <div className="space-y-4">
            <div className="text-lg text-white mb-6">{question.question}</div>

            {!showFeedback && (
                <div className="space-y-4">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type your answer..."
                        className="bg-zinc-900 border-zinc-700 text-white min-h-[100px]"
                        autoFocus
                    />
                    <Button
                        onClick={handleSubmit}
                        disabled={!input.trim()}
                        className="bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033] hover:bg-[#ff0033]/30 rounded-none w-full"
                    >
                        Submit Answer
                    </Button>
                </div>
            )}

            {showFeedback && (
                <div className={`p-4 border ${isCorrect ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                    <div className="space-y-2">
                        <p className="text-zinc-400">Your answer:</p>
                        <p className={isCorrect ? 'text-[#00ff41]' : 'text-white'}>{userAnswer}</p>
                        {!isCorrect && (
                            <>
                                <p className="text-zinc-400 mt-2">Expected answer:</p>
                                <p className="text-[#00ff41]">{question.correctAnswer}</p>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

// Generic Question (fallback)
function GenericQuestion({ question, onAnswer, showFeedback, userAnswer, isCorrect }: QuestionProps) {
    // If it has options, render as multiple choice
    if (question.options && question.options.length > 0) {
        return (
            <MultipleChoiceQuestion
                question={question}
                onAnswer={onAnswer}
                showFeedback={showFeedback}
                userAnswer={userAnswer}
                isCorrect={isCorrect}
            />
        );
    }

    // Otherwise render as fill blank
    return (
        <FillBlankQuestion
            question={question}
            onAnswer={onAnswer}
            showFeedback={showFeedback}
            userAnswer={userAnswer}
            isCorrect={isCorrect}
        />
    );
}

// ============================================
// TIMER COMPONENT
// ============================================

function QuizTimer({ timeRemaining, totalTime }: { timeRemaining: number; totalTime: number }) {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    const percentage = (timeRemaining / totalTime) * 100;

    let colorClass = 'text-[#00ff41]';
    if (percentage < 25) colorClass = 'text-[#ff0033]';
    else if (percentage < 50) colorClass = 'text-[#ffa500]';

    return (
        <div className={`flex items-center gap-2 ${colorClass}`}>
            <Timer className="w-5 h-5" />
            <span className="font-mono text-xl font-bold">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
        </div>
    );
}

// ============================================
// MAIN PERFORM PAGE COMPONENT
// ============================================

type PerformMode = 'quizzes' | 'speaking' | 'writing';

export default function CoursePerformPage() {
    const { user, appUser } = useAuth();
    const { courseId } = useCourseContext();
    const router = useRouter();
    const searchParams = useSearchParams();

    // URL params
    const quizIdParam = searchParams.get('quizId');
    const lessonIdParam = searchParams.get('lessonId');
    const chapterIdParam = searchParams.get('chapterId');
    const modeParam = searchParams.get('mode') as PerformMode | null;
    const adaptiveParam = searchParams.get('adaptive');

    // Active tab state
    const [activeTab, setActiveTab] = useState<PerformMode>(modeParam || 'quizzes');

    // Perform Tasks state (speaking/writing)
    const [performTasks, setPerformTasks] = useState<PerformTask[]>([]);
    const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
    const [taskResults, setTaskResults] = useState<(SpeakingResult | WritingResult)[]>([]);
    const [allTasksComplete, setAllTasksComplete] = useState(false);

    // Quiz State
    const [loading, setLoading] = useState(true);
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
    const [quizState, setQuizState] = useState<QuizState>({
        quiz: null,
        currentQuestionIndex: 0,
        answers: new Map(),
        startTime: 0,
        questionStartTime: 0,
        isComplete: false,
        timeRemaining: null,
    });
    const [showFeedback, setShowFeedback] = useState(false);
    const [results, setResults] = useState<QuizResults | null>(null);
    const [allQuizzesComplete, setAllQuizzesComplete] = useState(false);
    const [streak, setStreak] = useState(0);

    // Timer ref
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // User level (could come from user profile)
    const userLevel: CEFRLevel = 'B1'; // TODO: Get from user profile

    // Load content based on active tab
    useEffect(() => {
        const loadContent = async () => {
            if (!user) return;

            try {
                setLoading(true);
                
                if (activeTab === 'quizzes') {
                    // Load quizzes
                    let loadedQuizzes: Quiz[] = [];

                    if (adaptiveParam === '1') {
                        const token = await user.getIdToken();
                        const res = await fetch('/api/ai/generate-adaptive-quiz', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({
                                volumeId: undefined,
                                chapterId: chapterIdParam || undefined,
                                lessonId: lessonIdParam || undefined,
                                questionCount: 10,
                                aiContext: buildClientAIContext({
                                    appUser,
                                    courseId,
                                    screenType: 'adaptive_quiz',
                                }),
                            }),
                        });
                        const data = await res.json().catch(() => ({}));
                        if (res.ok && data?.quiz) {
                            loadedQuizzes = [data.quiz as Quiz];
                        }
                    }

                    if (loadedQuizzes.length === 0) {
                        if (quizIdParam) {
                            const quiz = await getQuizById(quizIdParam);
                            if (quiz) loadedQuizzes = [quiz];
                        } else if (lessonIdParam) {
                            loadedQuizzes = await getQuizzesByLesson(lessonIdParam);
                        } else if (chapterIdParam) {
                            loadedQuizzes = await getQuizzesByChapter(chapterIdParam);
                        } else {
                            loadedQuizzes = await getAllPublishedQuizzes(5, courseId);
                        }
                    }

                    setQuizzes(loadedQuizzes);
                    if (loadedQuizzes.length > 0) {
                        initializeQuiz(loadedQuizzes[0]);
                    }
                } else {
                    // Load perform tasks (speaking or writing)
                    let loadedTasks: PerformTask[] = [];

                    if (lessonIdParam) {
                        loadedTasks = await getPerformTasksByLesson(lessonIdParam);
                    } else if (chapterIdParam) {
                        loadedTasks = await getPerformTasksByChapter(chapterIdParam);
                    } else {
                        loadedTasks = await getPublishedPerformTasks(activeTab, 5, courseId);
                    }

                    // Filter by type
                    loadedTasks = loadedTasks.filter(t => t.type === activeTab);
                    setPerformTasks(loadedTasks);
                    setCurrentTaskIndex(0);
                    setTaskResults([]);
                    setAllTasksComplete(false);
                }
            } catch (error) {
                console.error('Error loading content:', error);
            } finally {
                setLoading(false);
            }
        };

        loadContent();

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [user, appUser, courseId, quizIdParam, lessonIdParam, chapterIdParam, activeTab, adaptiveParam]);

    // Timer effect
    useEffect(() => {
        if (quizState.timeRemaining !== null && quizState.timeRemaining > 0 && !quizState.isComplete) {
            timerRef.current = setInterval(() => {
                setQuizState(prev => {
                    if (prev.timeRemaining !== null && prev.timeRemaining <= 1) {
                        // Time's up - auto-complete
                        clearInterval(timerRef.current!);
                        return { ...prev, timeRemaining: 0, isComplete: true };
                    }
                    return {
                        ...prev,
                        timeRemaining: prev.timeRemaining !== null ? prev.timeRemaining - 1 : null
                    };
                });
            }, 1000);

            return () => {
                if (timerRef.current) {
                    clearInterval(timerRef.current);
                }
            };
        }
    }, [quizState.timeRemaining, quizState.isComplete]);

    // Handle time up
    useEffect(() => {
        if (quizState.timeRemaining === 0 && !results) {
            finishQuiz();
        }
    }, [quizState.timeRemaining]);

    const initializeQuiz = (quiz: Quiz) => {
        // Shuffle questions if needed
        let questions = [...quiz.questions];
        if (quiz.shuffleQuestions) {
            questions = questions.sort(() => Math.random() - 0.5);
        }

        const quizWithShuffled = { ...quiz, questions };

        setQuizState({
            quiz: quizWithShuffled,
            currentQuestionIndex: 0,
            answers: new Map(),
            startTime: Date.now(),
            questionStartTime: Date.now(),
            isComplete: false,
            timeRemaining: quiz.timeLimit ? quiz.timeLimit * 60 : null, // Convert minutes to seconds
        });
        setShowFeedback(false);
        setResults(null);
        setStreak(0);
    };

    const handleAnswer = useCallback((answer: string | string[], isCorrect: boolean, points: number) => {
        if (showFeedback || !quizState.quiz) return;

        const question = quizState.quiz.questions[quizState.currentQuestionIndex];
        const timeSpent = Date.now() - quizState.questionStartTime;

        // Calculate bonuses
        let finalPoints = points;
        let newStreak = streak;

        if (isCorrect) {
            newStreak = streak + 1;
            setStreak(newStreak);

            // Streak bonus
            if (quizState.quiz.streakBonusEnabled && newStreak >= 3) {
                finalPoints += Math.floor(points * 0.1 * (newStreak - 2)); // 10% per streak above 2
            }

            // Speed bonus
            const questionTimeLimit = question.timeLimit || quizState.quiz.defaultQuestionTime || 30;
            if (quizState.quiz.speedBonusEnabled && timeSpent < questionTimeLimit * 500) {
                // Answered in less than half the time
                finalPoints += Math.floor(points * 0.2);
            }
        } else {
            setStreak(0);
        }

        const newAnswers = new Map(quizState.answers);
        newAnswers.set(question.id, {
            questionId: question.id,
            userAnswer: answer,
            isCorrect,
            timeSpent,
            points: finalPoints,
        });

        setQuizState(prev => ({
            ...prev,
            answers: newAnswers,
        }));

        setShowFeedback(true);
    }, [showFeedback, quizState, streak]);

    const handleNext = async () => {
        if (!quizState.quiz) return;

        const isLastQuestion = quizState.currentQuestionIndex >= quizState.quiz.questions.length - 1;

        if (isLastQuestion) {
            finishQuiz();
        } else {
            // Move to next question
            setQuizState(prev => ({
                ...prev,
                currentQuestionIndex: prev.currentQuestionIndex + 1,
                questionStartTime: Date.now(),
            }));
            setShowFeedback(false);
        }
    };

    const finishQuiz = async () => {
        if (!quizState.quiz) return;

        // Calculate results
        const answers = Array.from(quizState.answers.values());
        const correctCount = answers.filter(a => a.isCorrect).length;
        const totalQuestions = quizState.quiz.questions.length;
        const totalScore = answers.reduce((sum, a) => sum + a.points, 0);
        const maxScore = quizState.quiz.questions.reduce((sum, q) => sum + q.points, 0);
        const percentage = (totalScore / maxScore) * 100;
        const totalTime = Date.now() - quizState.startTime;

        // Calculate bonuses breakdown
        const baseScore = answers.filter(a => a.isCorrect).reduce((sum, a) => sum + (quizState.quiz?.questions.find(q => q.id === a.questionId)?.points || 0), 0);
        const bonusScore = totalScore - baseScore;

        const quizResults: QuizResults = {
            totalScore,
            maxScore,
            percentage,
            correctCount,
            totalQuestions,
            totalTime,
            passed: percentage >= (quizState.quiz.passingScore || 60),
            streakBonus: bonusScore, // Simplified - includes all bonuses
            speedBonus: 0,
        };

        setResults(quizResults);
        setQuizState(prev => ({ ...prev, isComplete: true }));

        // Clear timer
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }

        // Record attempt
        if (user) {
            try {
                await recordQuizAttempt(
                    user.uid,
                    quizState.quiz.id,
                    percentage,
                    answers.map(a => ({
                        questionId: a.questionId,
                        answer: a.userAnswer,
                        correct: a.isCorrect,
                    })),
                    Math.round(totalTime / 1000)
                );

                // Award points
                if (quizResults.passed) {
                    await addPoints(user.uid, totalScore);
                }
            } catch (error) {
                console.error('Error recording attempt:', error);
            }
        }
    };

    const handleNextQuiz = async () => {
        if (currentQuizIndex < quizzes.length - 1) {
            setCurrentQuizIndex(prev => prev + 1);
            initializeQuiz(quizzes[currentQuizIndex + 1]);
        } else {
            // All quizzes complete
            setAllQuizzesComplete(true);

            // Update lesson mode status if from a lesson
            if (user && lessonIdParam && results?.passed) {
                try {
                    const quiz = quizzes[0];
                    if (quiz?.lessonId && quiz?.volumeId && quiz?.chapterId) {
                        await updateLessonModeStatus(
                            user.uid,
                            quiz.volumeId,
                            quiz.chapterId,
                            quiz.lessonId,
                            'perform',
                            true,
                            results.percentage
                        );
                    }
                } catch (error) {
                    console.error('Error updating lesson status:', error);
                }
            }
        }
    };

    const handleRetry = () => {
        if (quizState.quiz) {
            initializeQuiz(quizState.quiz);
        }
    };

    const handleBack = () => {
        if (lessonIdParam) {
            router.push(`/${courseId}/lesson/${lessonIdParam}?mode=perform`);
        } else {
            router.push(`/${courseId}/curriculum`);
        }
    };

    // Handle speaking/writing task completion
    const handleTaskComplete = async (result: SpeakingResult | WritingResult) => {
        setTaskResults(prev => [...prev, result]);
        
        // Award points if passed
        if (user && result.passed && result.evaluation) {
            try {
                const points = Math.round(result.evaluation.assessment.overallScore / 10);
                await addPoints(user.uid, points);
            } catch (error) {
                console.error('Error adding points:', error);
            }
        }

        if (user && result.evaluation) {
            try {
                const task = performTasks.find((t) => t.id === result.taskId);
                if (task) {
                    const userResponse = 'transcript' in result ? result.transcript : result.text;
                    await recordPerformAttempt(user.uid, {
                        taskId: task.id,
                        taskType: task.type,
                        prompt: task.prompt,
                        userResponse,
                        transcription: task.type === 'speaking' ? userResponse : undefined,
                        wordCount: result.wordCount,
                        timeSpent: result.timeSpent,
                        evaluation: result.evaluation,
                    });

                    const sourceLesson = `perform:${task.id}`;
                    const errors = result.evaluation.errors || [];
                    await Promise.allSettled(
                        errors.map((err) => {
                            const bad = String(err.bad || '').trim();
                            const good = String(err.good || '').trim();
                            const category = String(err.category || '').toLowerCase();
                            const errorType =
                                category === 'collocation' || category === 'other'
                                    ? 'vocabulary'
                                    : category === 'spelling' || category === 'punctuation'
                                        ? 'grammar'
                                        : 'grammar';

                            return addToErrorBank(user.uid, {
                                word: bad,
                                context: `${good}${err.reason ? ` — ${err.reason}` : ''}`.trim(),
                                errorType,
                                sourceLesson,
                            });
                        })
                    );
                }
            } catch (error) {
                console.error('Error recording perform attempt:', error);
            }
        }

        // Move to next task or complete
        if (currentTaskIndex < performTasks.length - 1) {
            setCurrentTaskIndex(prev => prev + 1);
        } else {
            setAllTasksComplete(true);
            
            // Update lesson status if from a lesson
            if (user && lessonIdParam && result.passed) {
                try {
                    const task = performTasks[0];
                    if (task?.lessonId && task?.volumeId && task?.chapterId) {
                        await updateLessonModeStatus(
                            user.uid,
                            task.volumeId,
                            task.chapterId,
                            task.lessonId,
                            'perform',
                            true,
                            result.evaluation?.assessment.overallScore || 0
                        );
                    }
                } catch (error) {
                    console.error('Error updating lesson status:', error);
                }
            }
        }
    };

    // Render question based on type
    const renderQuestion = () => {
        if (!quizState.quiz) return null;

        const question = quizState.quiz.questions[quizState.currentQuestionIndex];
        const answer = quizState.answers.get(question.id);

        const props: QuestionProps = {
            question,
            onAnswer: handleAnswer,
            showFeedback,
            userAnswer: answer?.userAnswer,
            isCorrect: answer?.isCorrect,
            timeLimit: question.timeLimit || quizState.quiz.defaultQuestionTime,
        };

        switch (question.type) {
            case 'multiple_choice':
                return <MultipleChoiceQuestion {...props} />;
            case 'multiple_select':
                return <MultipleSelectQuestion {...props} />;
            case 'true_false':
                return <TrueFalseQuestion {...props} />;
            case 'fill_blank':
                return <FillBlankQuestion {...props} />;
            case 'short_answer':
                return <ShortAnswerQuestion {...props} />;
            default:
                return <GenericQuestion {...props} />;
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#ff0033] mx-auto mb-4" />
                    <p className="text-[#ff0033] font-mono">{">"} LOADING CONTENT...</p>
                </div>
            </div>
        );
    }

    // ========== SPEAKING/WRITING TASK RENDERS ==========
    
    // Render Speaking Tasks
    const renderSpeakingContent = () => {
        const speakingTasks = performTasks.filter(t => t.type === 'speaking');
        
        if (speakingTasks.length === 0) {
            return (
                <div className="text-center py-12">
                    <Mic className="w-16 h-16 mx-auto mb-4 text-zinc-600" />
                    <h2 className="text-xl font-bold text-zinc-400 mb-2">NO SPEAKING TASKS</h2>
                    <p className="text-zinc-500">
                        {lessonIdParam
                            ? 'No speaking tasks have been created for this lesson yet.'
                            : 'Select a lesson with speaking tasks to practice.'}
                    </p>
                </div>
            );
        }

        if (allTasksComplete && activeTab === 'speaking') {
            const passedCount = taskResults.filter(r => r.passed).length;
            return (
                <Card className="border-[#00ff41] bg-[#00ff41]/5">
                    <CardContent className="py-12 text-center">
                        <Trophy className="w-20 h-20 mx-auto mb-6 text-[#00ff41]" />
                        <h1 className="text-3xl font-bold text-[#00ff41] tracking-wider mb-4">
                            SPEAKING COMPLETE!
                        </h1>
                        <p className="text-zinc-400 mb-8">
                            You completed {speakingTasks.length} speaking task{speakingTasks.length > 1 ? 's' : ''}.
                            <br />
                            Passed: {passedCount}/{speakingTasks.length}
                        </p>
                        <Button
                            onClick={handleBack}
                            className="bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41] hover:bg-[#00ff41]/30 rounded-none"
                        >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            {'Continue'}
                        </Button>
                    </CardContent>
                </Card>
            );
        }

        const currentTask = speakingTasks[currentTaskIndex];
        if (!currentTask) return null;

        return (
            <div className="space-y-4">
                <div className="text-xs text-zinc-500 mb-4">
                    Task {currentTaskIndex + 1} of {speakingTasks.length}
                </div>
                <SpeakingTask
                    task={currentTask}
                    userLevel={userLevel}
                    aiContext={buildClientAIContext({
                        appUser,
                        courseId,
                        screenType: 'perform',
                    })}
                    onComplete={handleTaskComplete}
                    onBack={handleBack}
                />
            </div>
        );
    };

    // Render Writing Tasks
    const renderWritingContent = () => {
        const writingTasks = performTasks.filter(t => t.type === 'writing');
        
        if (writingTasks.length === 0) {
            return (
                <div className="text-center py-12">
                    <PenLine className="w-16 h-16 mx-auto mb-4 text-zinc-600" />
                    <h2 className="text-xl font-bold text-zinc-400 mb-2">NO WRITING TASKS</h2>
                    <p className="text-zinc-500">
                        {lessonIdParam
                            ? 'No writing tasks have been created for this lesson yet.'
                            : 'Select a lesson with writing tasks to practice.'}
                    </p>
                </div>
            );
        }

        if (allTasksComplete && activeTab === 'writing') {
            const passedCount = taskResults.filter(r => r.passed).length;
            return (
                <Card className="border-[#00ff41] bg-[#00ff41]/5">
                    <CardContent className="py-12 text-center">
                        <Trophy className="w-20 h-20 mx-auto mb-6 text-[#00ff41]" />
                        <h1 className="text-3xl font-bold text-[#00ff41] tracking-wider mb-4">
                            WRITING COMPLETE!
                        </h1>
                        <p className="text-zinc-400 mb-8">
                            You completed {writingTasks.length} writing task{writingTasks.length > 1 ? 's' : ''}.
                            <br />
                            Passed: {passedCount}/{writingTasks.length}
                        </p>
                        <Button
                            onClick={handleBack}
                            className="bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41] hover:bg-[#00ff41]/30 rounded-none"
                        >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            {'Continue'}
                        </Button>
                    </CardContent>
                </Card>
            );
        }

        const currentTask = writingTasks[currentTaskIndex];
        if (!currentTask) return null;

        return (
            <div className="space-y-4">
                <div className="text-xs text-zinc-500 mb-4">
                    Task {currentTaskIndex + 1} of {writingTasks.length}
                </div>
                <WritingTask
                    task={currentTask}
                    userLevel={userLevel}
                    aiContext={buildClientAIContext({
                        appUser,
                        courseId,
                        screenType: 'perform',
                    })}
                    onComplete={handleTaskComplete}
                    onBack={handleBack}
                />
            </div>
        );
    };

    // Render Quiz Content (existing logic)
    const renderQuizContent = () => {
        // No quizzes available
        if (quizzes.length === 0) {
            return (
                <div className="text-center py-12">
                    <FileQuestion className="w-16 h-16 mx-auto mb-4 text-zinc-600" />
                    <h2 className="text-xl font-bold text-zinc-400 mb-2">NO QUIZZES AVAILABLE</h2>
                    <p className="text-zinc-500">
                        {lessonIdParam
                            ? 'No quizzes have been created for this lesson yet.'
                            : 'Select a lesson with quizzes to test yourself.'}
                    </p>
                </div>
            );
        }

        // All quizzes complete
        if (allQuizzesComplete) {
            return (
                <Card className="border-[#00ff41] bg-[#00ff41]/5">
                    <CardContent className="py-12 text-center">
                        <Trophy className="w-20 h-20 mx-auto mb-6 text-[#00ff41]" />
                        <h1 className="text-3xl font-bold text-[#00ff41] tracking-wider mb-4">
                            QUIZZES COMPLETE!
                        </h1>
                        <p className="text-zinc-400 mb-8">
                            You have completed all {quizzes.length} quiz{quizzes.length > 1 ? 'zes' : ''}.
                        </p>
                        <Button
                            onClick={handleBack}
                            className="bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41] hover:bg-[#00ff41]/30 rounded-none"
                        >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            {'Continue'}
                        </Button>
                    </CardContent>
                </Card>
            );
        }

        // Results screen
        if (quizState.isComplete && results) {
            return renderQuizResults();
        }

        // Active quiz
        return renderActiveQuiz();
    };

    // Quiz Results (extracted from existing code)
    const renderQuizResults = () => {
        if (!results) return null;
        
        return (
            <Card className={`border-${results.passed ? '[#00ff41]' : '[#ff0033]'} bg-${results.passed ? '[#00ff41]' : '[#ff0033]'}/5`}>
                <CardHeader>
                    <CardTitle className={`text-${results.passed ? '[#00ff41]' : '[#ff0033]'} text-center text-2xl flex items-center justify-center gap-3`}>
                        {results.passed ? (
                            <>
                                <Medal className="w-8 h-8" />
                                QUIZ PASSED!
                            </>
                        ) : (
                            <>
                                <XCircle className="w-8 h-8" />
                                QUIZ FAILED
                            </>
                        )}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Score */}
                    <div className="text-center">
                        <p className={`text-6xl font-bold ${results.passed ? 'text-[#00ff41]' : 'text-[#ff0033]'}`}>
                            {Math.round(results.percentage)}%
                        </p>
                        <p className="text-zinc-500 mt-2">
                            {results.totalScore} / {results.maxScore} points
                        </p>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="p-4 border border-zinc-800 bg-black/40 text-center">
                            <p className="text-3xl font-bold text-white">{results.correctCount}/{results.totalQuestions}</p>
                            <p className="text-xs text-zinc-500">CORRECT</p>
                        </div>
                        <div className="p-4 border border-zinc-800 bg-black/40 text-center">
                            <p className="text-3xl font-bold text-white">
                                {Math.round(results.totalTime / 1000)}s
                            </p>
                            <p className="text-xs text-zinc-500">TOTAL TIME</p>
                        </div>
                        <div className="p-4 border border-zinc-800 bg-black/40 text-center">
                            <p className="text-3xl font-bold text-[#ffa500]">
                                +{results.streakBonus}
                            </p>
                            <p className="text-xs text-zinc-500">BONUS PTS</p>
                        </div>
                        <div className="p-4 border border-zinc-800 bg-black/40 text-center">
                            <p className="text-3xl font-bold text-white">
                                {quizState.quiz?.passingScore || 60}%
                            </p>
                            <p className="text-xs text-zinc-500">PASSING</p>
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div>
                        <div className="flex justify-between text-xs text-zinc-500 mb-2">
                            <span>0%</span>
                            <span>{quizState.quiz?.passingScore || 60}% (Pass)</span>
                            <span>100%</span>
                        </div>
                        <div className="h-4 bg-zinc-800 relative">
                            <div
                                className={`h-full ${results.passed ? 'bg-[#00ff41]' : 'bg-[#ff0033]'}`}
                                style={{ width: `${results.percentage}%` }}
                            />
                            <div
                                className="absolute top-0 h-full w-0.5 bg-white"
                                style={{ left: `${quizState.quiz?.passingScore || 60}%` }}
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-4 justify-center pt-4">
                        {!results.passed && (
                            <Button
                                onClick={handleRetry}
                                className="bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033] hover:bg-[#ff0033]/30 rounded-none"
                            >
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Retry Quiz
                            </Button>
                        )}
                        <Button
                            onClick={handleNextQuiz}
                            className={`${results.passed
                                ? 'bg-[#00ff41]/20 text-[#00ff41] border-[#00ff41] hover:bg-[#00ff41]/30'
                                : 'bg-zinc-800 text-white border-zinc-700 hover:bg-zinc-700'
                                } border rounded-none`}
                        >
                            {currentQuizIndex < quizzes.length - 1 ? (
                                <>
                                    Next Quiz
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
        );
    };

    // Active Quiz (extracted from existing code)
    const renderActiveQuiz = () => {
        return (
            <div className="space-y-6">
                {/* Progress */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs text-zinc-500">
                        <span>Question {quizState.currentQuestionIndex + 1} of {quizState.quiz?.questions.length}</span>
                        <span>
                            {quizState.quiz?.questions[quizState.currentQuestionIndex]?.points || 0} pts
                        </span>
                    </div>
                    <Progress
                        value={((quizState.currentQuestionIndex + (showFeedback ? 1 : 0)) / (quizState.quiz?.questions.length || 1)) * 100}
                        className="h-2 bg-zinc-800"
                    />
                </div>

                {/* Quiz Title */}
                <div className="text-center">
                    <h2 className="text-white font-bold text-lg">{quizState.quiz?.title}</h2>
                    {quizState.quiz?.description && (
                        <p className="text-zinc-500 text-sm mt-1">{quizState.quiz.description}</p>
                    )}
                </div>

                {/* Question */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="py-8">
                        {renderQuestion()}
                    </CardContent>
                </Card>

                {/* Next Button */}
                {showFeedback && (
                    <div className="flex justify-end">
                        <Button
                            onClick={handleNext}
                            className="bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033] hover:bg-[#ff0033]/30 rounded-none px-8"
                        >
                            {quizState.currentQuestionIndex >= (quizState.quiz?.questions.length || 0) - 1 ? (
                                <>
                                    Finish Quiz
                                    <CheckCircle className="w-4 h-4 ml-2" />
                                </>
                            ) : (
                                <>
                                    Next Question
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </>
                            )}
                        </Button>
                    </div>
                )}

                {/* Points indicator */}
                {showFeedback && (
                    <div className="text-center text-sm">
                        {quizState.answers.get(quizState.quiz?.questions[quizState.currentQuestionIndex].id || '')?.isCorrect ? (
                            <span className="text-[#00ff41]">
                                +{quizState.answers.get(quizState.quiz?.questions[quizState.currentQuestionIndex].id || '')?.points} points
                                {streak >= 3 && <span className="ml-2 text-[#ffa500]">(Streak x{streak}!)</span>}
                            </span>
                        ) : (
                            <span className="text-[#ff0033]">+0 points</span>
                        )}
                    </div>
                )}
            </div>
        );
    };

    // ========== MAIN RENDER ==========
    return (
        <div className="space-y-6 font-mono max-w-4xl mx-auto pb-16">
            {/* Header */}
            <div className="flex items-center gap-4 border-b border-zinc-800 pb-4">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleBack}
                    className="text-zinc-500 hover:text-[#ff0033]"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Exit
                </Button>
                <div className="flex-1">
                    <h1 className="text-[#ff0033] font-bold tracking-wider">
                        PERFORM MODE
                    </h1>
                    <p className="text-xs text-zinc-500">
                        {activeTab === 'quizzes' && `Quiz ${currentQuizIndex + 1} of ${quizzes.length}`}
                        {activeTab === 'speaking' && `Speaking Task ${currentTaskIndex + 1} of ${performTasks.filter(t => t.type === 'speaking').length}`}
                        {activeTab === 'writing' && `Writing Task ${currentTaskIndex + 1} of ${performTasks.filter(t => t.type === 'writing').length}`}
                    </p>
                </div>

                {/* Timer (for quizzes) */}
                {activeTab === 'quizzes' && quizState.timeRemaining !== null && quizState.quiz?.timeLimit && (
                    <QuizTimer
                        timeRemaining={quizState.timeRemaining}
                        totalTime={quizState.quiz.timeLimit * 60}
                    />
                )}

                {/* Streak indicator (for quizzes) */}
                {activeTab === 'quizzes' && streak >= 2 && (
                    <div className="flex items-center gap-1 text-[#ffa500]">
                        <Flame className="w-5 h-5" />
                        <span className="font-bold">{streak}</span>
                    </div>
                )}
            </div>

            {/* Task Type Tabs */}
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as PerformMode)} className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-zinc-900 border border-zinc-800 rounded-none">
                    <TabsTrigger 
                        value="quizzes" 
                        className="data-[state=active]:bg-[#ff0033]/20 data-[state=active]:text-[#ff0033] rounded-none"
                    >
                        <FileQuestion className="w-4 h-4 mr-2" />
                        Quizzes
                    </TabsTrigger>
                    <TabsTrigger 
                        value="speaking" 
                        className="data-[state=active]:bg-[#ff0033]/20 data-[state=active]:text-[#ff0033] rounded-none"
                    >
                        <Mic className="w-4 h-4 mr-2" />
                        Speaking
                    </TabsTrigger>
                    <TabsTrigger 
                        value="writing" 
                        className="data-[state=active]:bg-[#ff0033]/20 data-[state=active]:text-[#ff0033] rounded-none"
                    >
                        <PenLine className="w-4 h-4 mr-2" />
                        Writing
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="quizzes" className="mt-6">
                    {renderQuizContent()}
                </TabsContent>

                <TabsContent value="speaking" className="mt-6">
                    {renderSpeakingContent()}
                </TabsContent>

                <TabsContent value="writing" className="mt-6">
                    {renderWritingContent()}
                </TabsContent>
            </Tabs>
        </div>
    );
}
