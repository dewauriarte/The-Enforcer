'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Pencil, Trophy, Clock, CheckCircle2, X, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/firebase/auth';
import { useCourseContext } from '@/lib/course-context';
import { addToErrorBank } from '@/lib/firebase/progress';
import { getMinigameItems, recordMinigameAttempt } from '@/lib/firebase/minigames';

interface FillGapExercise {
    id: string;
    sentence: string;
    correctAnswer: string;
    hints?: string[];
    category: 'grammar' | 'vocabulary' | 'preposition' | 'verb';
}

// Database of fill-in-the-blank exercises
const FILL_GAP_DATABASE: FillGapExercise[] = [
    // Grammar - Present Perfect
    { id: '1', sentence: "I _____ never _____ to Paris.", correctAnswer: "have / been", category: 'grammar' },
    { id: '2', sentence: "She _____ just _____ her homework.", correctAnswer: "has / finished", category: 'grammar' },
    { id: '3', sentence: "They _____ _____ here since 2010.", correctAnswer: "have / lived", category: 'grammar' },

    // Prepositions
    { id: '4', sentence: "I'm waiting _____ the bus.", correctAnswer: "for", category: 'preposition' },
    { id: '5', sentence: "She's good _____ mathematics.", correctAnswer: "at", category: 'preposition' },
    { id: '6', sentence: "It depends _____ the weather.", correctAnswer: "on", category: 'preposition' },
    { id: '7', sentence: "I'll arrive _____ 3 o'clock.", correctAnswer: "at", category: 'preposition' },
    { id: '8', sentence: "We've lived here _____ 5 years.", correctAnswer: "for", category: 'preposition' },

    // Modal verbs
    { id: '9', sentence: "You _____ wear a seatbelt. It's the law.", correctAnswer: "must", category: 'verb' },
    { id: '10', sentence: "She _____ speak three languages.", correctAnswer: "can", category: 'verb' },
    { id: '11', sentence: "You _____ eat so much sugar.", correctAnswer: "shouldn't", category: 'verb' },

    // Vocab
    { id: '12', sentence: "I'm _____ forward to the party.", correctAnswer: "looking", category: 'vocabulary' },
    { id: '13', sentence: "Can you _____ me a favor?", correctAnswer: "do", category: 'vocabulary' },
    { id: '14', sentence: "Let's _____ advantage of the sale.", correctAnswer: "take", category: 'vocabulary' },
    { id: '15', sentence: "I _____ a mistake in my homework.", correctAnswer: "made", category: 'vocabulary' },

    // Conditionals
    { id: '16', sentence: "If I _____ rich, I'd buy a yacht.", correctAnswer: "were", category: 'grammar' },
    { id: '17', sentence: "If it _____, we'll stay home.", correctAnswer: "rains", category: 'grammar' },
    { id: '18', sentence: "I _____ have called if I'd had time.", correctAnswer: "would", category: 'grammar' },

    // Articles
    { id: '19', sentence: "I need _____ umbrella.", correctAnswer: "an", category: 'grammar' },
    { id: '20', sentence: "She's _____ engineer.", correctAnswer: "an", category: 'grammar' },
];

interface FillGapProps {
    cefrLevel?: string;
    onComplete?: (score: number, time: number) => void;
    roundCount?: number;
    timeLimit?: number; // seconds
}

export function FillGapMinigame({
    cefrLevel = 'A2',
    onComplete,
    roundCount = 10,
    timeLimit = 90
}: FillGapProps) {
    const { user } = useAuth();
    const { courseId } = useCourseContext();
    const [gameState, setGameState] = useState<'ready' | 'playing' | 'finished'>('ready');
    const [currentRound, setCurrentRound] = useState(0);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(timeLimit);
    const [startTime, setStartTime] = useState<number | null>(null);
    const [currentExercise, setCurrentExercise] = useState<FillGapExercise | null>(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
    const [gameExercises, setGameExercises] = useState<FillGapExercise[]>([]);
    const [attempts, setAttempts] = useState(0);
    const [correctRounds, setCorrectRounds] = useState(0);
    const [wrongItems, setWrongItems] = useState<Array<{
        exerciseId: string;
        userAnswer: string;
        correctAnswer: string;
        sentence: string;
        category: FillGapExercise['category'];
    }>>([]);

    // Initialize game exercises
    useEffect(() => {
        async function loadExercises() {
            try {
                const loaded = await getMinigameItems<FillGapExercise>('fill_gap', courseId, roundCount);
                const base = loaded.length > 0 ? loaded : FILL_GAP_DATABASE;
                const shuffled = [...base].sort(() => Math.random() - 0.5).slice(0, roundCount);
                setGameExercises(shuffled);
            } catch {
                const shuffled = [...FILL_GAP_DATABASE].sort(() => Math.random() - 0.5).slice(0, roundCount);
                setGameExercises(shuffled);
            }
        }
        loadExercises();
    }, [courseId, roundCount]);

    // Timer
    useEffect(() => {
        if (gameState === 'playing' && timeLeft > 0) {
            const timer = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        endGame();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [gameState, timeLeft]);

    const startGame = useCallback(() => {
        setGameState('playing');
        setCurrentRound(0);
        setScore(0);
        setTimeLeft(timeLimit);
        setStartTime(Date.now());
        setCorrectRounds(0);
        setWrongItems([]);
        setCurrentExercise(gameExercises[0] || null);
        setUserAnswer('');
        setFeedback(null);
        setAttempts(0);
    }, [gameExercises, timeLimit]);

    const loadNextExercise = useCallback(() => {
        if (currentRound >= gameExercises.length) {
            endGame();
            return;
        }

        setCurrentExercise(gameExercises[currentRound]);
        setUserAnswer('');
        setFeedback(null);
        setAttempts(0);
    }, [currentRound, gameExercises]);

    const endGame = useCallback(() => {
        setGameState('finished');
        const elapsed = startTime ? (Date.now() - startTime) / 1000 : 0;
        onComplete?.(score, elapsed);
        if (user) {
            void recordMinigameAttempt(user.uid, {
                courseId,
                game: 'fill_gap',
                score,
                elapsedSeconds: elapsed,
                totalRounds: roundCount,
                correctRounds,
                wrongItems,
            });
        }
    }, [correctRounds, courseId, onComplete, roundCount, score, startTime, user, wrongItems]);

    const normalizeAnswer = (answer: string): string => {
        return answer.toLowerCase().trim().replace(/\s+/g, ' ');
    };

    const checkAnswer = useCallback(() => {
        if (!currentExercise || !userAnswer.trim()) return;

        const normalized = normalizeAnswer(userAnswer);
        const correct = normalizeAnswer(currentExercise.correctAnswer);

        const isCorrect = normalized === correct;
        setFeedback(isCorrect ? 'correct' : 'incorrect');
        setAttempts(prev => prev + 1);

        if (isCorrect) {
            // Bonus points for first try
            const points = attempts === 0 ? 15 : 10;
            setScore(prev => prev + points);
            setCorrectRounds((prev) => prev + 1);

            setTimeout(() => {
                setCurrentRound(prev => prev + 1);
                loadNextExercise();
            }, 1200);
        } else {
            const userAnswerTrimmed = userAnswer.trim();
            const correctAnswer = currentExercise.correctAnswer;
            setWrongItems((prev) => [
                ...prev,
                {
                    exerciseId: currentExercise.id,
                    userAnswer: userAnswerTrimmed,
                    correctAnswer,
                    sentence: currentExercise.sentence,
                    category: currentExercise.category,
                },
            ]);
            if (user && userAnswerTrimmed) {
                const errorType = currentExercise.category === 'vocabulary' ? 'vocabulary' : 'grammar';
                void addToErrorBank(user.uid, {
                    word: userAnswerTrimmed,
                    context: `Correct: ${correctAnswer}`,
                    errorType,
                    sourceLesson: 'minigame:fill_gap',
                });
            }
            // Allow retry after 1 second
            setTimeout(() => {
                setFeedback(null);
            }, 1000);
        }
    }, [currentExercise, user, userAnswer, attempts, loadNextExercise]);

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && userAnswer.trim()) {
            checkAnswer();
        }
    };

    const progress = (currentRound / roundCount) * 100;

    if (gameState === 'ready') {
        return (
            <Card className="border-terminal-cyan/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-mono text-sm">
                        <Pencil className="h-5 w-5 text-terminal-cyan" />
                        FILL THE GAP - Completa las Frases
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2 text-sm">
                        <p><strong>Objetivo:</strong> Completar frases lo más rápido y correctamente posible</p>
                        <p><strong>Cómo jugar:</strong></p>
                        <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                            <li>Lee la frase incompleta</li>
                            <li>Escribe la palabra o palabras que faltan</li>
                            <li>Presiona Enter o haz clic en Comprobar</li>
                            <li>+15 puntos por respuesta correcta al primer intento</li>
                            <li>+10 puntos en reintentos</li>
                        </ul>
                        <div className="flex items-center gap-2 mt-4">
                            <Clock className="h-4 w-4 text-terminal-cyan" />
                            <span className="font-mono text-xs">{roundCount} preguntas · {timeLimit} segundos</span>
                        </div>
                    </div>
                    <Button
                        onClick={startGame}
                        className="w-full"
                        disabled={gameExercises.length === 0}
                    >
                        <Zap className="mr-2 h-4 w-4" />
                        INICIAR MINIGAME
                    </Button>
                </CardContent>
            </Card>
        );
    }

    if (gameState === 'playing' && currentExercise) {
        return (
            <Card className="border-terminal-cyan/30">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 font-mono text-sm">
                            <Pencil className="h-5 w-5 text-terminal-cyan" />
                            Pregunta {currentRound + 1}/{roundCount}
                        </CardTitle>
                        <div className="flex items-center gap-4">
                            <Badge variant="outline" className="font-mono text-xs border-terminal-cyan text-terminal-cyan">
                                <Trophy className="mr-1 h-3 w-3" />
                                {score}
                            </Badge>
                            <Badge variant="outline" className="font-mono text-xs border-yellow-400 text-yellow-400">
                                <Clock className="mr-1 h-3 w-3" />
                                {timeLeft}s
                            </Badge>
                        </div>
                    </div>
                    <Progress value={progress} className="h-1" />
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Sentence with gap */}
                    <div className="p-6 bg-terminal-cyan/10 rounded-lg border border-terminal-cyan/30">
                        <p className="font-mono text-xl text-center leading-relaxed">
                            {currentExercise.sentence.replace('_____', '___________')}
                        </p>
                        <p className="text-center text-xs text-muted-foreground mt-2 uppercase">
                            {currentExercise.category}
                        </p>
                    </div>

                    {/* Input */}
                    <div className="space-y-2">
                        <label className="font-mono text-xs text-muted-foreground">
                            Tu respuesta {attempts > 0 && `(Intento ${attempts + 1})`}
                        </label>
                        <div className="flex gap-2">
                            <Input
                                value={userAnswer}
                                onChange={(e) => setUserAnswer(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Escribe aquí..."
                                className="font-mono text-lg"
                                disabled={feedback === 'correct'}
                                autoFocus
                            />
                            <Button
                                onClick={checkAnswer}
                                disabled={!userAnswer.trim() || feedback === 'correct'}
                                className="px-6"
                            >
                                Comprobar
                            </Button>
                        </div>
                    </div>

                    {/* Feedback */}
                    {feedback && (
                        <div className={cn(
                            "flex items-center justify-center gap-2 p-4 rounded-lg font-mono text-sm",
                            feedback === 'correct' && "bg-terminal-green/20 text-terminal-green",
                            feedback === 'incorrect' && "bg-terminal-red/20 text-terminal-red"
                        )}>
                            {feedback === 'correct' ? (
                                <>
                                    <CheckCircle2 className="h-5 w-5" />
                                    <span>¡Correcto! ({currentExercise.correctAnswer})</span>
                                    {attempts === 0 && <span className="ml-2 text-xs">+15 BONUS</span>}
                                </>
                            ) : (
                                <>
                                    <X className="h-5 w-5" />
                                    <span>Inténtalo de nuevo</span>
                                </>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        );
    }

    if (gameState === 'finished') {
        const accuracy = roundCount > 0 ? Math.round((score / (roundCount * 15)) * 100) : 0;
        const avgTime = startTime ? ((Date.now() - startTime) / 1000 / roundCount).toFixed(1) : '0';

        return (
            <Card className="border-terminal-green/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-mono text-sm text-terminal-green">
                        <Trophy className="h-5 w-5" />
                        ¡MINIGAME COMPLETADO!
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-4 bg-terminal-green/10 rounded-lg">
                            <p className="text-3xl font-bold font-mono text-terminal-green">{score}</p>
                            <p className="text-xs text-muted-foreground font-mono">Puntos Totales</p>
                        </div>
                        <div className="text-center p-4 bg-terminal-cyan/10 rounded-lg">
                            <p className="text-3xl font-bold font-mono text-terminal-cyan">{accuracy}%</p>
                            <p className="text-xs text-muted-foreground font-mono">Eficiencia</p>
                        </div>
                    </div>
                    <div className="text-center p-3 bg-muted rounded-lg">
                        <p className="font-mono text-sm">
                            Promedio: <span className="text-yellow-400 font-bold">{avgTime}s</span> por pregunta
                        </p>
                    </div>
                    <Button
                        onClick={startGame}
                        className="w-full"
                    >
                        <Zap className="mr-2 h-4 w-4" />
                        JUGAR DE NUEVO
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return null;
}
