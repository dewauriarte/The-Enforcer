'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Volume2, Zap, Trophy, Target, Clock, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/firebase/auth';
import { useCourseContext } from '@/lib/course-context';
import { addToErrorBank } from '@/lib/firebase/progress';
import { getMinigameItems, recordMinigameAttempt } from '@/lib/firebase/minigames';

interface MinimalPair {
    id: string;
    word1: string;
    word2: string;
    sound1: string; // e.g., "/iː/" (long i)
    sound2: string; // e.g., "/ɪ/" (short i)
    audioUrl1?: string;
    audioUrl2?: string;
}

// Common minimal pairs for pronunciation training
const MINIMAL_PAIRS_DATABASE: MinimalPair[] = [
    // Short vs Long vowels
    { id: '1', word1: 'ship', word2: 'sheep', sound1: '/ɪ/', sound2: '/iː/' },
    { id: '2', word1: 'bit', word2: 'beat', sound1: '/ɪ/', sound2: '/iː/' },
    { id: '3', word1: 'sit', word2: 'seat', sound1: '/ɪ/', sound2: '/iː/' },
    { id: '4', word1: 'live', word2: 'leave', sound1: '/ɪ/', sound2: '/iː/' },
    { id: '5', word1: 'fill', word2: 'feel', sound1: '/ɪ/', sound2: '/iː/' },

    // /æ/ vs /ʌ/
    { id: '6', word1: 'bad', word2: 'bud', sound1: '/æ/', sound2: '/ʌ/' },
    { id: '7', word1: 'cap', word2: 'cup', sound1: '/æ/', sound2: '/ʌ/' },
    { id: '8', word1: 'ban', word2: 'bun', sound1: '/æ/', sound2: '/ʌ/' },

    // /θ/ vs /s/
    { id: '9', word1: 'think', word2: 'sink', sound1: '/θ/', sound2: '/s/' },
    { id: '10', word1: 'thank', word2: 'sank', sound1: '/θ/', sound2: '/s/' },
    { id: '11', word1: 'thin', word2: 'sin', sound1: '/θ/', sound2: '/s/' },

    // /ð/ vs /d/
    { id: '12', word1: 'they', word2: 'day', sound1: '/ð/', sound2: '/d/' },
    { id: '13', word1: 'then', word2: 'den', sound1: '/ð/', sound2: '/d/' },

    // /v/ vs /w/
    { id: '14', word1: 'vine', word2: 'wine', sound1: '/v/', sound2: '/w/' },
    { id: '15', word1: 'vet', word2: 'wet', sound1: '/v/', sound2: '/w/' },

    // /r/ vs /l/
    { id: '16', word1: 'right', word2: 'light', sound1: '/r/', sound2: '/l/' },
    { id: '17', word1: 'rock', word2: 'lock', sound1: '/r/', sound2: '/l/' },
    { id: '18', word1: 'read', word2: 'lead', sound1: '/r/', sound2: '/l/' },

    // /p/ vs /b/
    { id: '19', word1: 'pen', word2: 'ben', sound1: '/p/', sound2: '/b/' },
    { id: '20', word1: 'pat', word2: 'bat', sound1: '/p/', sound2: '/b/' },
];

interface SpeedPairsProps {
    cefrLevel?: string;
    onComplete?: (score: number, time: number) => void;
    roundCount?: number;
}

export function SpeedPairsMinigame({
    cefrLevel = 'A1',
    onComplete,
    roundCount = 10
}: SpeedPairsProps) {
    const { user } = useAuth();
    const { courseId } = useCourseContext();
    const [gameState, setGameState] = useState<'ready' | 'playing' | 'finished'>('ready');
    const [currentRound, setCurrentRound] = useState(0);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60); // 60 seconds total
    const [startTime, setStartTime] = useState<number | null>(null);
    const [currentPair, setCurrentPair] = useState<MinimalPair | null>(null);
    const [targetWord, setTargetWord] = useState<'word1' | 'word2' | null>(null);
    const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
    const [gamePairs, setGamePairs] = useState<MinimalPair[]>([]);
    const [wrongItems, setWrongItems] = useState<Array<{
        pairId: string;
        chosen: string;
        correct: string;
        targetSound: string;
    }>>([]);

    // Initialize game pairs
    useEffect(() => {
        async function loadPairs() {
            try {
                const loaded = await getMinigameItems<MinimalPair>('speed_pairs', courseId, roundCount);
                const base = loaded.length > 0 ? loaded : MINIMAL_PAIRS_DATABASE;
                const shuffled = [...base].sort(() => Math.random() - 0.5).slice(0, roundCount);
                setGamePairs(shuffled);
            } catch {
                const shuffled = [...MINIMAL_PAIRS_DATABASE].sort(() => Math.random() - 0.5).slice(0, roundCount);
                setGamePairs(shuffled);
            }
        }
        loadPairs();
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
        setTimeLeft(60);
        setStartTime(Date.now());
        setWrongItems([]);
        const firstPair = gamePairs[0];
        if (firstPair) {
            const whichWord = Math.random() > 0.5 ? 'word1' : 'word2';
            setCurrentPair(firstPair);
            setTargetWord(whichWord);
            setFeedback(null);
        }
    }, [gamePairs]);

    const loadNextPair = useCallback(() => {
        if (currentRound >= gamePairs.length) {
            endGame();
            return;
        }

        const pair = gamePairs[currentRound];
        const whichWord = Math.random() > 0.5 ? 'word1' : 'word2';

        setCurrentPair(pair);
        setTargetWord(whichWord);
        setFeedback(null);
    }, [currentRound, gamePairs]);

    const endGame = useCallback(() => {
        setGameState('finished');
        const elapsed = startTime ? (Date.now() - startTime) / 1000 : 0;
        onComplete?.(score, elapsed);
        if (user) {
            const correctRounds = Math.max(0, Math.min(roundCount, Math.floor(score / 10)));
            void recordMinigameAttempt(user.uid, {
                courseId,
                game: 'speed_pairs',
                score,
                elapsedSeconds: elapsed,
                totalRounds: roundCount,
                correctRounds,
                wrongItems,
            });
        }
    }, [courseId, onComplete, roundCount, score, startTime, user, wrongItems]);

    const handleChoice = useCallback((choice: 'word1' | 'word2') => {
        if (!currentPair || !targetWord) return;

        const isCorrect = choice === targetWord;
        setFeedback(isCorrect ? 'correct' : 'incorrect');

        if (isCorrect) {
            setScore(prev => prev + 10);
        } else {
            const correctWord = String(currentPair[targetWord] || '');
            const chosenWord = String(currentPair[choice] || '');
            const targetSound = targetWord === 'word1' ? currentPair.sound1 : currentPair.sound2;

            setWrongItems((prev) => [
                ...prev,
                { pairId: currentPair.id, chosen: chosenWord, correct: correctWord, targetSound },
            ]);

            if (user && chosenWord && correctWord) {
                void addToErrorBank(user.uid, {
                    word: chosenWord,
                    context: `Correct: ${correctWord} (${targetSound})`,
                    errorType: 'pronunciation',
                    sourceLesson: 'minigame:speed_pairs',
                });
            }
        }

        setTimeout(() => {
            setCurrentRound(prev => prev + 1);
            loadNextPair();
        }, 800);
    }, [currentPair, targetWord, loadNextPair, user]);

    const progress = (currentRound / roundCount) * 100;

    if (gameState === 'ready') {
        return (
            <Card className="border-yellow-400/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-mono text-sm">
                        <Zap className="h-5 w-5 text-yellow-400" />
                        SPEED PAIRS - Discriminación Auditiva
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2 text-sm">
                        <p><strong>Objetivo:</strong> Identificar palabras con sonidos similares lo más rápido posible</p>
                        <p><strong>Cómo jugar:</strong></p>
                        <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                            <li>Escucha/lee el sonido objetivo</li>
                            <li>Selecciona la palabra correcta entre dos opciones</li>
                            <li>Tienes 60 segundos para {roundCount} pares</li>
                            <li>+10 puntos por respuesta correcta</li>
                        </ul>
                        <div className="flex items-center gap-2 mt-4">
                            <Target className="h-4 w-4 text-terminal-cyan" />
                            <span className="font-mono text-xs">{roundCount} pares · 60 segundos</span>
                        </div>
                    </div>
                    <Button
                        onClick={startGame}
                        className="w-full bg-yellow-400 hover:bg-yellow-500 text-black"
                        disabled={gamePairs.length === 0}
                    >
                        <Zap className="mr-2 h-4 w-4" />
                        INICIAR MINIGAME
                    </Button>
                </CardContent>
            </Card>
        );
    }

    if (gameState === 'playing' && currentPair && targetWord) {
        const displayWord = currentPair[targetWord];
        const displaySound = targetWord === 'word1' ? currentPair.sound1 : currentPair.sound2;

        return (
            <Card className="border-yellow-400/30">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 font-mono text-sm">
                            <Zap className="h-5 w-5 text-yellow-400" />
                            Ronda {currentRound + 1}/{roundCount}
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
                    {/* Target */}
                    <div className="text-center space-y-2 p-6 bg-yellow-400/10 rounded-lg border border-yellow-400/30">
                        <p className="font-mono text-xs text-muted-foreground">Encuentra esta palabra:</p>
                        <p className="font-mono text-4xl font-bold text-yellow-400">{displaySound}</p>
                        <p className="font-mono text-xl">{displayWord}</p>
                    </div>

                    {/* Choices */}
                    <div className="grid grid-cols-2 gap-4">
                        <Button
                            size="lg"
                            variant="outline"
                            className={cn(
                                "h-24 font-mono text-lg transition-all",
                                feedback === 'correct' && targetWord === 'word1' && "bg-terminal-green/20 border-terminal-green",
                                feedback === 'incorrect' && "opacity-50 cursor-not-allowed"
                            )}
                            onClick={() => handleChoice('word1')}
                            disabled={feedback !== null}
                        >
                            <div className="flex flex-col items-center gap-2">
                                <span className="text-2xl">{currentPair.word1}</span>
                                <span className="text-xs text-muted-foreground">{currentPair.sound1}</span>
                            </div>
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className={cn(
                                "h-24 font-mono text-lg transition-all",
                                feedback === 'correct' && targetWord === 'word2' && "bg-terminal-green/20 border-terminal-green",
                                feedback === 'incorrect' && "opacity-50 cursor-not-allowed"
                            )}
                            onClick={() => handleChoice('word2')}
                            disabled={feedback !== null}
                        >
                            <div className="flex flex-col items-center gap-2">
                                <span className="text-2xl">{currentPair.word2}</span>
                                <span className="text-xs text-muted-foreground">{currentPair.sound2}</span>
                            </div>
                        </Button>
                    </div>

                    {/* Feedback */}
                    {feedback && (
                        <div className={cn(
                            "text-center p-4 rounded-lg font-mono",
                            feedback === 'correct' && "bg-terminal-green/20 text-terminal-green",
                            feedback === 'incorrect' && "bg-terminal-red/20 text-terminal-red"
                        )}>
                            {feedback === 'correct' ? '✓ ¡Correcto!' : '✗ Incorrecto'}
                        </div>
                    )}
                </CardContent>
            </Card>
        );
    }

    if (gameState === 'finished') {
        const accuracy = roundCount > 0 ? Math.round((score / (roundCount * 10)) * 100) : 0;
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
                            <p className="text-xs text-muted-foreground font-mono">Precisión</p>
                        </div>
                    </div>
                    <div className="text-center p-3 bg-muted rounded-lg">
                        <p className="font-mono text-sm">
                            Promedio: <span className="text-yellow-400 font-bold">{avgTime}s</span> por par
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
