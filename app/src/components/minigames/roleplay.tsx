'use client';

import { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { MessageCircle, Send, Loader2, Bot, User, CheckCircle2, AlertCircle, Sparkles, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/firebase/auth';
import { addToErrorBank } from '@/lib/firebase/progress';
import { useCourseContext } from '@/lib/course-context';
import { buildClientAIContext } from '@/lib/ai/client-context';
import { recordMinigameAttempt, getMinigameItems } from '@/lib/firebase/minigames';

interface Message {
    id: string;
    role: 'user' | 'ai';
    content: string;
    feedback?: {
        errors: string[];
        corrections: string[];
        score: number;
    };
}

interface RoleplayScenario {
    id: string;
    title: string;
    description: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    aiPersona: string;
    initialPrompt: string;
    targetPhrases?: string[];
    cefrLevel?: string;
    topic?: string;
}

// Fallback scenarios when Firebase has no data
const FALLBACK_SCENARIOS: RoleplayScenario[] = [
    {
        id: 'coffee-shop',
        title: 'Ordering at a Coffee Shop',
        description: 'Practice ordering drinks and food at a café',
        difficulty: 'beginner',
        aiPersona: 'friendly barista',
        initialPrompt: "Good morning! Welcome to Star Bucks. What can I get for you today?",
        targetPhrases: ["I'd like", "Can I have", "Could I get"]
    },
    {
        id: 'hotel-checkin',
        title: 'Hotel Check-in',
        description: 'Check into a hotel and ask about facilities',
        difficulty: 'intermediate',
        aiPersona: 'professional hotel receptionist',
        initialPrompt: "Good evening! Welcome to the Grand Hotel. Do you have a reservation with us?",
        targetPhrases: ["I have a reservation", "under the name", "Could you tell me"]
    },
    {
        id: 'job-interview',
        title: 'Job Interview',
        description: 'Answer questions in a professional job interview',
        difficulty: 'advanced',
        aiPersona: 'corporate hiring manager',
        initialPrompt: "Hello, thank you for coming in today. Tell me a bit about yourself and why you're interested in this position.",
        targetPhrases: ["I'm passionate about", "In my previous role", "I believe I would be"]
    },
    {
        id: 'doctor-appointment',
        title: "Doctor's Appointment",
        description: 'Describe symptoms and understand medical advice',
        difficulty: 'intermediate',
        aiPersona: 'caring doctor',
        initialPrompt: "Hello! What brings you in today? What symptoms are you experiencing?",
        targetPhrases: ["I've been feeling", "It hurts when", "How long will"]
    },
    {
        id: 'shopping',
        title: 'Shopping for Clothes',
        description: 'Ask for sizes, colors, and try things on',
        difficulty: 'beginner',
        aiPersona: 'helpful shop assistant',
        initialPrompt: "Hi there! Are you looking for anything specific today?",
        targetPhrases: ["Do you have this in", "Can I try", "How much is"]
    },
];

// Map CEFR levels to difficulty
function cefrToDifficulty(cefr?: string): 'beginner' | 'intermediate' | 'advanced' {
    if (!cefr) return 'intermediate';
    const level = cefr.toUpperCase();
    if (level === 'A1' || level === 'A2') return 'beginner';
    if (level === 'B1' || level === 'B2') return 'intermediate';
    return 'advanced'; // C1, C2
}

interface RoleplayProps {
    onComplete?: (score: number, turnCount: number) => void;
}

export function RoleplayMinigame({ onComplete }: RoleplayProps) {
    const { user, appUser } = useAuth();
    const { courseId } = useCourseContext();
    const [gameState, setGameState] = useState<'select' | 'playing' | 'finished'>('select');
    const [selectedScenario, setSelectedScenario] = useState<RoleplayScenario | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [turnCount, setTurnCount] = useState(0);
    const [totalScore, setTotalScore] = useState(0);
    const [startTime, setStartTime] = useState<number | null>(null);
    
    // Firebase scenarios state
    const [scenarios, setScenarios] = useState<RoleplayScenario[]>(FALLBACK_SCENARIOS);
    const [isLoadingScenarios, setIsLoadingScenarios] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    // Load scenarios from Firebase on mount
    useEffect(() => {
        async function loadScenarios() {
            setIsLoadingScenarios(true);
            setLoadError(null);
            try {
                interface FirebaseRoleplayItem {
                    id: string;
                    title: string;
                    description?: string;
                    aiPersona: string;
                    initialPrompt: string;
                    targetPhrases?: string[];
                    cefrLevel?: string;
                    topic?: string;
                }
                
                const items = await getMinigameItems<FirebaseRoleplayItem>('roleplay', courseId, 20);
                
                if (items.length > 0) {
                    // Transform Firebase items to RoleplayScenario format
                    const firebaseScenarios: RoleplayScenario[] = items.map((item) => ({
                        id: item.id,
                        title: item.title,
                        description: item.description || `Practice ${item.topic || 'conversation'} skills`,
                        difficulty: cefrToDifficulty(item.cefrLevel),
                        aiPersona: item.aiPersona,
                        initialPrompt: item.initialPrompt,
                        targetPhrases: item.targetPhrases || [],
                        cefrLevel: item.cefrLevel,
                        topic: item.topic,
                    }));
                    setScenarios(firebaseScenarios);
                } else {
                    // Use fallback if no Firebase data
                    setScenarios(FALLBACK_SCENARIOS);
                }
            } catch (error) {
                console.error('Failed to load roleplay scenarios:', error);
                setLoadError('Failed to load scenarios. Using defaults.');
                setScenarios(FALLBACK_SCENARIOS);
            } finally {
                setIsLoadingScenarios(false);
            }
        }
        
        loadScenarios();
    }, [courseId]);

    const refreshScenarios = useCallback(async () => {
        setIsLoadingScenarios(true);
        try {
            interface FirebaseRoleplayItem {
                id: string;
                title: string;
                description?: string;
                aiPersona: string;
                initialPrompt: string;
                targetPhrases?: string[];
                cefrLevel?: string;
                topic?: string;
            }
            
            const items = await getMinigameItems<FirebaseRoleplayItem>('roleplay', courseId, 20);
            
            if (items.length > 0) {
                const firebaseScenarios: RoleplayScenario[] = items.map((item) => ({
                    id: item.id,
                    title: item.title,
                    description: item.description || `Practice ${item.topic || 'conversation'} skills`,
                    difficulty: cefrToDifficulty(item.cefrLevel),
                    aiPersona: item.aiPersona,
                    initialPrompt: item.initialPrompt,
                    targetPhrases: item.targetPhrases || [],
                    cefrLevel: item.cefrLevel,
                    topic: item.topic,
                }));
                setScenarios(firebaseScenarios);
                setLoadError(null);
            }
        } catch (error) {
            console.error('Failed to refresh scenarios:', error);
        } finally {
            setIsLoadingScenarios(false);
        }
    }, [courseId]);

    const startRoleplay = useCallback((scenario: RoleplayScenario) => {
        setSelectedScenario(scenario);
        setGameState('playing');
        setTurnCount(0);
        setTotalScore(0);
        setStartTime(Date.now());
        setMessages([
            {
                id: '1',
                role: 'ai',
                content: scenario.initialPrompt,
            }
        ]);
    }, []);

    const analyzeUserMessage = async (userMessage: string): Promise<Message['feedback']> => {
        // Call AI API to analyze the user's English
        try {
            if (!user) {
                throw new Error('Not authenticated');
            }
            const token = await user.getIdToken();
            const response = await fetch('/api/ai/analyze-message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    message: userMessage,
                    scenario: selectedScenario?.id,
                    aiContext: buildClientAIContext({ appUser, courseId, screenType: 'minigame' }),
                }),
            });

            if (!response.ok) {
                throw new Error('Analysis failed');
            }

            const data = await response.json();
            return data.feedback;
        } catch (error) {
            console.error('Failed to analyze message:', error);
            // Return basic feedback if AI fails
            return {
                errors: [],
                corrections: [],
                score: 80,
            };
        }
    };

    const generateAIResponse = async (conversation: Message[]): Promise<string> => {
        // Call AI API to generate response
        try {
            if (!user) {
                throw new Error('Not authenticated');
            }
            const token = await user.getIdToken();
            const response = await fetch('/api/ai/roleplay-response', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    scenario: selectedScenario?.id,
                    conversation: conversation.map(m => ({
                        role: m.role,
                        content: m.content
                    })),
                    persona: selectedScenario?.aiPersona,
                    aiContext: buildClientAIContext({ appUser, courseId, screenType: 'minigame' }),
                }),
            });

            if (!response.ok) {
                throw new Error('AI response failed');
            }

            const data = await response.json();
            return data.response;
        } catch (error) {
            console.error('Failed to generate AI response:', error);
            return "I understand. Could you tell me more?";
        }
    };

    const handleSendMessage = useCallback(async () => {
        if (!userInput.trim() || isProcessing) return;

        const userMessage: Message = {
            id: `user-${Date.now()}`,
            role: 'user',
            content: userInput.trim(),
        };

        setMessages(prev => [...prev, userMessage]);
        setUserInput('');
        setIsProcessing(true);
        setTurnCount(prev => prev + 1);

        // Analyze user's English
        const feedback = await analyzeUserMessage(userMessage.content);
        userMessage.feedback = feedback;
        setTotalScore(prev => prev + (feedback?.score || 0));

        // Update message with feedback
        setMessages(prev => prev.map(m => m.id === userMessage.id ? userMessage : m));

        if (user && feedback?.errors?.length) {
            const errors = feedback.errors || [];
            const corrections = feedback.corrections || [];
            const sourceLesson = selectedScenario ? `roleplay:${selectedScenario.id}` : 'roleplay';
            void Promise.allSettled(
                errors.map((err, idx) => {
                    const correction = String(corrections[idx] || '').trim();
                    const word = String(err || '').trim();
                    if (!word || !correction) return Promise.resolve();
                    return addToErrorBank(user.uid, {
                        word,
                        context: correction,
                        errorType: 'grammar',
                        sourceLesson,
                    });
                })
            );
        }

        // Generate AI response
        const updatedConversation = [...messages, userMessage];
        const aiResponse = await generateAIResponse(updatedConversation);

        const aiMessage: Message = {
            id: `ai-${Date.now()}`,
            role: 'ai',
            content: aiResponse,
        };

        setMessages(prev => [...prev, aiMessage]);
        setIsProcessing(false);
    }, [userInput, isProcessing, messages, selectedScenario, user]);

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && userInput.trim() && !isProcessing) {
            handleSendMessage();
        }
    };

    const endRoleplay = useCallback(() => {
        setGameState('finished');
        const avgScore = turnCount > 0 ? Math.round(totalScore / turnCount) : 0;
        onComplete?.(avgScore, turnCount);
        if (user) {
            const elapsedSeconds = startTime ? (Date.now() - startTime) / 1000 : 0;
            void recordMinigameAttempt(user.uid, {
                courseId,
                game: 'roleplay',
                score: avgScore,
                elapsedSeconds,
                totalRounds: turnCount,
                correctRounds: turnCount,
            });
        }
    }, [courseId, onComplete, startTime, totalScore, turnCount, user]);

    if (gameState === 'select') {
        return (
            <div className="space-y-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between font-mono text-sm">
                            <span className="flex items-center gap-2">
                                <MessageCircle className="h-5 w-5 text-terminal-cyan" />
                                ROLEPLAY IA - Conversaciones Simuladas
                            </span>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={refreshScenarios}
                                disabled={isLoadingScenarios}
                                className="h-8 w-8 p-0"
                            >
                                <RefreshCw className={cn("h-4 w-4", isLoadingScenarios && "animate-spin")} />
                            </Button>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                            Practica conversaciones reales con feedback instantáneo de IA
                        </p>
                        {loadError && (
                            <p className="text-xs text-yellow-500 mb-2">{loadError}</p>
                        )}
                    </CardContent>
                </Card>

                {isLoadingScenarios ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        {[1, 2, 3, 4].map((i) => (
                            <Card key={i}>
                                <CardHeader>
                                    <Skeleton className="h-5 w-3/4" />
                                </CardHeader>
                                <CardContent>
                                    <Skeleton className="h-4 w-full mb-2" />
                                    <Skeleton className="h-4 w-1/2" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {scenarios.map((scenario) => (
                            <Card
                                key={scenario.id}
                                className="cursor-pointer hover:border-terminal-cyan/50 transition-colors"
                                onClick={() => startRoleplay(scenario)}
                            >
                                <CardHeader>
                                    <CardTitle className="font-mono text-sm flex items-center justify-between">
                                        {scenario.title}
                                        <div className="flex gap-1">
                                            {scenario.cefrLevel && (
                                                <Badge variant="secondary" className="text-[10px]">
                                                    {scenario.cefrLevel}
                                                </Badge>
                                            )}
                                            <Badge variant={
                                                scenario.difficulty === 'beginner' ? 'default' :
                                                    scenario.difficulty === 'intermediate' ? 'secondary' :
                                                        'outline'
                                            } className="text-xs">
                                                {scenario.difficulty}
                                            </Badge>
                                        </div>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-xs text-muted-foreground">{scenario.description}</p>
                                    {scenario.targetPhrases && scenario.targetPhrases.length > 0 && (
                                        <div className="mt-3 flex flex-wrap gap-1">
                                            {scenario.targetPhrases.slice(0, 2).map((phrase, i) => (
                                                <Badge key={i} variant="outline" className="text-[10px]">
                                                    {phrase}
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    if (gameState === 'playing' && selectedScenario) {
        const avgScore = turnCount > 0 ? Math.round(totalScore / turnCount) : 100;

        return (
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="font-mono text-sm flex items-center gap-2">
                            <MessageCircle className="h-5 w-5 text-terminal-cyan" />
                            {selectedScenario.title}
                        </CardTitle>
                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className="font-mono text-xs">
                                Turno {turnCount}
                            </Badge>
                            <Badge
                                variant="outline"
                                className={cn(
                                    "font-mono text-xs",
                                    avgScore >= 90 && "border-terminal-green text-terminal-green",
                                    avgScore >= 70 && avgScore < 90 && "border-yellow-400 text-yellow-400",
                                    avgScore < 70 && "border-terminal-red text-terminal-red"
                                )}
                            >
                                {avgScore}% promedio
                            </Badge>
                            <Button variant="ghost" size="sm" onClick={endRoleplay}>
                                Terminar
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Chat Messages */}
                    <ScrollArea className="h-[400px] rounded-lg border p-4">
                        <div className="space-y-4">
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={cn(
                                        "flex gap-3",
                                        message.role === 'user' ? "justify-end" : "justify-start"
                                    )}
                                >
                                    {message.role === 'ai' && (
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 rounded-full bg-terminal-cyan/20 flex items-center justify-center">
                                                <Bot className="h-4 w-4 text-terminal-cyan" />
                                            </div>
                                        </div>
                                    )}
                                    <div className={cn(
                                        "flex flex-col gap-2 max-w-[80%]",
                                        message.role === 'user' && "items-end"
                                    )}>
                                        <div className={cn(
                                            "rounded-lg p-3 font-mono text-sm",
                                            message.role === 'ai'
                                                ? "bg-muted"
                                                : "bg-terminal-cyan/20 text-terminal-cyan"
                                        )}>
                                            {message.content}
                                        </div>
                                        {message.feedback && (
                                            <div className="space-y-1 text-xs">
                                                {message.feedback.errors.length > 0 && (
                                                    <div className="flex items-start gap-1 text-terminal-red">
                                                        <AlertCircle className="h-3 w-3 mt-0.5" />
                                                        <span>{message.feedback.errors.join(', ')}</span>
                                                    </div>
                                                )}
                                                {message.feedback.corrections.length > 0 && (
                                                    <div className="flex items-start gap-1 text-terminal-green">
                                                        <CheckCircle2 className="h-3 w-3 mt-0.5" />
                                                        <span>{message.feedback.corrections.join(', ')}</span>
                                                    </div>
                                                )}
                                                <Badge variant="outline" className="text-[10px]">
                                                    Score: {message.feedback.score}/100
                                                </Badge>
                                            </div>
                                        )}
                                    </div>
                                    {message.role === 'user' && (
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 rounded-full bg-terminal-cyan/20 flex items-center justify-center">
                                                <User className="h-4 w-4 text-terminal-cyan" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                            {isProcessing && (
                                <div className="flex gap-3 justify-start">
                                    <div className="w-8 h-8 rounded-full bg-terminal-cyan/20 flex items-center justify-center">
                                        <Bot className="h-4 w-4 text-terminal-cyan" />
                                    </div>
                                    <div className="rounded-lg p-3 bg-muted">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>

                    {/* Input */}
                    <div className="flex gap-2">
                        <Input
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Escribe tu respuesta..."
                            className="font-mono"
                            disabled={isProcessing}
                        />
                        <Button
                            onClick={handleSendMessage}
                            disabled={!userInput.trim() || isProcessing}
                        >
                            {isProcessing ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <><Send className="h-4 w-4 mr-2" /> Enviar</>
                            )}
                        </Button>
                    </div>

                    {/* Target Phrases */}
                    {selectedScenario.targetPhrases && (
                        <div className="p-3 bg-muted rounded-lg">
                            <p className="text-xs text-muted-foreground mb-2">Intenta usar estas frases:</p>
                            <div className="flex flex-wrap gap-2">
                                {selectedScenario.targetPhrases.map((phrase, i) => (
                                    <Badge key={i} variant="outline" className="font-mono text-xs">
                                        <Sparkles className="mr-1 h-3 w-3" />
                                        {phrase}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        );
    }

    if (gameState === 'finished') {
        const avgScore = turnCount > 0 ? Math.round(totalScore / turnCount) : 0;

        return (
            <Card className="border-terminal-green/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-mono text-sm text-terminal-green">
                        <CheckCircle2 className="h-5 w-5" />
                        ¡CONVERSACIÓN COMPLETADA!
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-4 bg-terminal-cyan/10 rounded-lg">
                            <p className="text-3xl font-bold font-mono text-terminal-cyan">{turnCount}</p>
                            <p className="text-xs text-muted-foreground font-mono">Turnos</p>
                        </div>
                        <div className="text-center p-4 bg-terminal-green/10 rounded-lg">
                            <p className="text-3xl font-bold font-mono text-terminal-green">{avgScore}%</p>
                            <p className="text-xs text-muted-foreground font-mono">Promedio</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Button
                            onClick={() => setGameState('select')}
                            className="w-full"
                            variant="outline"
                        >
                            Elegir Otro Escenario
                        </Button>
                        <Button
                            onClick={() => startRoleplay(selectedScenario!)}
                            className="w-full"
                        >
                            <MessageCircle className="mr-2 h-4 w-4" />
                            Repetir Escenario
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return null;
}
