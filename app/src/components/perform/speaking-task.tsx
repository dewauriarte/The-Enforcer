// ============================================
// SPEAKING TASK COMPONENT
// Audio recording + transcription + AI evaluation
// ============================================

'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import type { AIRequestContext, PerformTask, CEFRLevel, PerformEvaluation } from '@/types';
import { useAuth } from '@/lib/firebase/auth';
import {
    Mic,
    MicOff,
    Square,
    Play,
    Pause,
    RotateCcw,
    Send,
    Timer,
    Loader2,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Volume2,
    Edit3,
    Target,
    Flame,
    Award,
} from 'lucide-react';

// ============================================
// TYPES
// ============================================

interface SpeakingTaskProps {
    task: PerformTask;
    userLevel: CEFRLevel;
    aiContext?: AIRequestContext;
    onComplete: (result: SpeakingResult) => void;
    onBack?: () => void;
}

export interface SpeakingResult {
    taskId: string;
    transcript: string;
    audioBlob?: Blob;
    timeSpent: number;
    wordCount: number;
    evaluation: PerformEvaluation | null;
    passed: boolean;
}

type RecordingState = 'idle' | 'recording' | 'paused' | 'stopped';

// ============================================
// AUDIO VISUALIZER COMPONENT
// ============================================

function AudioVisualizer({ analyser, isActive }: { analyser: AnalyserNode | null; isActive: boolean }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationRef = useRef<number | undefined>(undefined);

    useEffect(() => {
        if (!analyser || !isActive || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
            animationRef.current = requestAnimationFrame(draw);
            analyser.getByteFrequencyData(dataArray);

            ctx.fillStyle = 'rgb(24, 24, 27)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const barWidth = (canvas.width / bufferLength) * 2.5;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                const barHeight = (dataArray[i] / 255) * canvas.height;
                
                // Gradient from red to green based on amplitude
                const intensity = dataArray[i] / 255;
                const r = Math.floor(255 * (1 - intensity * 0.5));
                const g = Math.floor(255 * intensity * 0.3);
                ctx.fillStyle = `rgb(${r}, ${g}, 51)`;
                
                ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
                x += barWidth + 1;
            }
        };

        draw();

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [analyser, isActive]);

    return (
        <canvas
            ref={canvasRef}
            width={300}
            height={60}
            className="w-full h-[60px] border border-zinc-700 bg-zinc-900"
        />
    );
}

// ============================================
// TIMER COMPONENT
// ============================================

function TaskTimer({ 
    timeRemaining, 
    totalTime, 
    isWarning 
}: { 
    timeRemaining: number; 
    totalTime: number; 
    isWarning: boolean;
}) {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    const percentage = (timeRemaining / totalTime) * 100;

    return (
        <div className={`flex items-center gap-2 ${isWarning ? 'text-[#ff0033] animate-pulse' : 'text-[#00ff41]'}`}>
            <Timer className="w-5 h-5" />
            <span className="font-mono text-xl font-bold">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <div className="w-24 h-2 bg-zinc-800">
                <div 
                    className={`h-full transition-all ${isWarning ? 'bg-[#ff0033]' : 'bg-[#00ff41]'}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

// ============================================
// EVALUATION DISPLAY COMPONENT
// ============================================

function EvaluationDisplay({ evaluation }: { evaluation: PerformEvaluation }) {
    const { assessment, errors, strengths, areasForImprovement, drillCommand, verdict, progressNote, correctedVersion } = evaluation;

    const scoreColor = assessment.overallScore >= 70 ? 'text-[#00ff41]' : assessment.overallScore >= 50 ? 'text-[#ffa500]' : 'text-[#ff0033]';

    return (
        <div className="space-y-6">
            {/* Overall Score */}
            <div className="text-center">
                <p className={`text-6xl font-bold ${scoreColor}`}>
                    {assessment.overallScore}%
                </p>
                <p className="text-zinc-500 mt-2">
                    CEFR: {assessment.estimatedCEFR} | ILR: {assessment.estimatedILR}
                </p>
            </div>

            {/* Verdict */}
            <div className={`p-4 border ${assessment.overallScore >= 70 ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                <p className="text-white font-bold">{verdict}</p>
            </div>

            {/* Score Breakdown */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                    { label: 'Fluency', score: assessment.fluencyScore },
                    { label: 'Accuracy', score: assessment.accuracyScore },
                    { label: 'Vocabulary', score: assessment.lexicalScore },
                    { label: 'Coherence', score: assessment.coherenceScore },
                    { label: 'Task', score: assessment.taskCompletionScore },
                ].map(({ label, score }) => (
                    <div key={label} className="p-3 border border-zinc-800 bg-black/40 text-center">
                        <p className="text-2xl font-bold text-white">{score}/10</p>
                        <p className="text-xs text-zinc-500">{label.toUpperCase()}</p>
                    </div>
                ))}
            </div>

            {/* Latency Feedback */}
            <div className="flex items-center gap-2">
                <span className="text-zinc-500 text-sm">Response Speed:</span>
                <span className={`text-sm font-bold ${
                    assessment.latencyFeedback === 'EXCELLENT' ? 'text-[#00ff41]' :
                    assessment.latencyFeedback === 'ACCEPTABLE' ? 'text-[#ffa500]' :
                    'text-[#ff0033]'
                }`}>
                    {assessment.latencyFeedback}
                </span>
            </div>

            {/* Strengths */}
            {strengths.length > 0 && (
                <div>
                    <h4 className="text-[#00ff41] font-bold mb-2 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        STRENGTHS
                    </h4>
                    <ul className="space-y-1">
                        {strengths.map((s, i) => (
                            <li key={i} className="text-zinc-300 text-sm pl-4 border-l-2 border-[#00ff41]">
                                {s}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Errors */}
            {errors.length > 0 && (
                <div>
                    <h4 className="text-[#ff0033] font-bold mb-2 flex items-center gap-2">
                        <XCircle className="w-4 h-4" />
                        ERRORS IDENTIFIED ({errors.length})
                    </h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                        {errors.map((error, i) => (
                            <div key={i} className="p-3 border border-zinc-800 bg-zinc-900/50">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs px-2 py-0.5 bg-[#ff0033]/20 text-[#ff0033] uppercase">
                                        {error.category}
                                    </span>
                                    <span className="text-xs text-zinc-500">
                                        Severity: {error.severity}/5
                                    </span>
                                </div>
                                <p className="text-[#ff0033] line-through text-sm">{error.bad}</p>
                                <p className="text-[#00ff41] text-sm">{error.good}</p>
                                <p className="text-zinc-400 text-xs mt-1">{error.reason}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Areas for Improvement */}
            {areasForImprovement.length > 0 && (
                <div>
                    <h4 className="text-[#ffa500] font-bold mb-2 flex items-center gap-2">
                        <Target className="w-4 h-4" />
                        FOCUS AREAS
                    </h4>
                    <ul className="space-y-1">
                        {areasForImprovement.map((area, i) => (
                            <li key={i} className="text-zinc-300 text-sm pl-4 border-l-2 border-[#ffa500]">
                                {area}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Drill Command */}
            {drillCommand && (
                <div className="p-4 border border-[#ff0033] bg-[#ff0033]/5">
                    <h4 className="text-[#ff0033] font-bold mb-2 flex items-center gap-2">
                        <Flame className="w-4 h-4" />
                        DRILL ASSIGNMENT
                    </h4>
                    <p className="text-white font-mono">{drillCommand.instruction}</p>
                    <p className="text-zinc-400 text-sm mt-2">
                        Pattern: <span className="text-[#ff0033]">{drillCommand.pattern}</span>
                    </p>
                    <p className="text-zinc-400 text-sm">
                        Repetitions: <span className="text-[#ff0033]">{drillCommand.repetitions}x</span>
                    </p>
                </div>
            )}

            {/* Corrected Version */}
            {correctedVersion && (
                <div>
                    <h4 className="text-zinc-400 font-bold mb-2 flex items-center gap-2">
                        <Edit3 className="w-4 h-4" />
                        CORRECTED VERSION
                    </h4>
                    <div className="p-4 border border-zinc-700 bg-zinc-900/50">
                        <p className="text-[#00ff41] italic">{correctedVersion}</p>
                    </div>
                </div>
            )}

            {/* Progress Note */}
            <div className="p-4 border border-zinc-700 bg-zinc-900/30">
                <h4 className="text-zinc-400 font-bold mb-2 flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    PATH TO NEXT LEVEL
                </h4>
                <p className="text-zinc-300 text-sm">{progressNote}</p>
            </div>
        </div>
    );
}

// ============================================
// MAIN SPEAKING TASK COMPONENT
// ============================================

export function SpeakingTask({ task, userLevel, aiContext, onComplete, onBack }: SpeakingTaskProps) {
    const { user } = useAuth();
    // Recording state
    const [recordingState, setRecordingState] = useState<RecordingState>('idle');
    const [transcript, setTranscript] = useState('');
    const [isEditingTranscript, setIsEditingTranscript] = useState(false);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    
    // Timer state
    const [timeRemaining, setTimeRemaining] = useState(task.timeLimit);
    const [timeSpent, setTimeSpent] = useState(0);
    const [hasStarted, setHasStarted] = useState(false);
    
    // Evaluation state
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [evaluation, setEvaluation] = useState<PerformEvaluation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [repeatTargetText, setRepeatTargetText] = useState('');
    const [repeatRemaining, setRepeatRemaining] = useState(0);
    const [repeatAttemptText, setRepeatAttemptText] = useState('');
    const [isCheckingRepeat, setIsCheckingRepeat] = useState(false);
    const [repeatLastCheck, setRepeatLastCheck] = useState<PerformEvaluation | null>(null);
    const [repeatChecksPassed, setRepeatChecksPassed] = useState(0);
    const [isRepeatDictating, setIsRepeatDictating] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);

    // Refs
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const recognitionRef = useRef<any>(null);
    const repeatRecognitionRef = useRef<any>(null);
    const transcriptRef = useRef('');
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    // Word count
    const wordCount = transcript.trim() ? transcript.trim().split(/\s+/).length : 0;

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (audioContextRef.current) audioContextRef.current.close();
            if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
            if (recognitionRef.current) recognitionRef.current.stop();
            if (repeatRecognitionRef.current) repeatRecognitionRef.current.stop();
        };
    }, []);

    useEffect(() => {
        transcriptRef.current = transcript;
    }, [transcript]);

    useEffect(() => {
        if (!evaluation) return;
        const targetText = String(evaluation.repeat?.targetText || evaluation.correctedVersion || '').trim();
        const reps = Math.max(1, Math.min(20, Number(evaluation.repeat?.repetitions ?? evaluation.drillCommand?.repetitions ?? 5)));
        setRepeatTargetText(targetText);
        setRepeatRemaining(reps);
        setRepeatAttemptText('');
        setRepeatLastCheck(null);
        setRepeatChecksPassed(0);
        setIsRepeatDictating(false);
    }, [evaluation]);

    // Timer effect
    useEffect(() => {
        if (hasStarted && recordingState === 'recording' && timeRemaining > 0) {
            timerRef.current = setInterval(() => {
                setTimeRemaining(prev => {
                    if (prev <= 1) {
                        // Time's up - stop recording
                        stopRecording();
                        return 0;
                    }
                    return prev - 1;
                });
                setTimeSpent(prev => prev + 1);
            }, 1000);

            return () => {
                if (timerRef.current) clearInterval(timerRef.current);
            };
        }
    }, [hasStarted, recordingState, timeRemaining]);

    // Initialize speech recognition (if available)
    const initSpeechRecognition = useCallback(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'en-US'; // TODO: Make configurable based on course language

            recognition.onresult = (event: any) => {
                let finalTranscript = '';
                let interimTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript + ' ';
                    } else {
                        interimTranscript += transcript;
                    }
                }

                setTranscript(prev => {
                    const base = prev.endsWith(' ') ? prev : prev + ' ';
                    return (base + finalTranscript).trim() + (interimTranscript ? ' ' + interimTranscript : '');
                });
            };

            recognition.onerror = (event: any) => {
                console.error('Speech recognition error:', event.error);
                if (event.error !== 'no-speech') {
                    setError('Speech recognition error. You can type your response instead.');
                }
            };

            recognitionRef.current = recognition;
            return recognition;
        }
        return null;
    }, []);

    const blobToBase64 = (blob: Blob): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = String(reader.result || '');
                const base64 = result.includes(',') ? result.split(',')[1] || '' : result;
                resolve(base64);
            };
            reader.onerror = () => reject(new Error('Failed to read audio'));
            reader.readAsDataURL(blob);
        });
    };

    const transcribeAudio = async (blob: Blob) => {
        setIsTranscribing(true);
        setError(null);
        try {
            if (!user) {
                throw new Error('User not authenticated');
            }

            const token = await user.getIdToken();
            const audioBase64 = await blobToBase64(blob);
            const transcriptionLanguage = String(aiContext?.targetLanguage || 'en').trim().toLowerCase() || 'en';
            const response = await fetch('/api/ai/transcribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    audioBase64,
                    mimeType: blob.type || 'audio/webm',
                    language: transcriptionLanguage,
                    aiContext: {
                        ...(aiContext || {}),
                        targetLanguage: transcriptionLanguage,
                        screenType: aiContext?.screenType || 'perform',
                    },
                }),
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data?.error || 'Transcription failed');
            }

            const nextTranscript = String(data?.transcript || '').trim();
            if (nextTranscript) {
                setTranscript(nextTranscript);
            } else {
                throw new Error('Transcription failed');
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to transcribe audio.');
        } finally {
            setIsTranscribing(false);
        }
    };

    // Start recording
    const startRecording = async () => {
        try {
            setError(null);
            
            // Request microphone permission
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            // Set up audio context for visualization
            audioContextRef.current = new AudioContext();
            analyserRef.current = audioContextRef.current.createAnalyser();
            const source = audioContextRef.current.createMediaStreamSource(stream);
            source.connect(analyserRef.current);
            analyserRef.current.fftSize = 256;

            // Set up media recorder
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                setAudioBlob(blob);
                setAudioUrl(URL.createObjectURL(blob));
                if (!transcriptRef.current.trim()) {
                    void transcribeAudio(blob);
                }
            };

            // Start recording
            mediaRecorder.start(1000); // Capture in 1-second chunks
            
            // Start speech recognition
            const recognition = initSpeechRecognition();
            if (recognition) {
                recognition.start();
            }

            setRecordingState('recording');
            setHasStarted(true);

        } catch (err) {
            console.error('Error starting recording:', err);
            setError('Could not access microphone. Please check permissions or type your response.');
        }
    };

    // Stop recording
    const stopRecording = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
        
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }

        setRecordingState('stopped');
    }, []);

    // Reset recording
    const resetRecording = () => {
        stopRecording();
        setTranscript('');
        setAudioUrl(null);
        setAudioBlob(null);
        setTimeRemaining(task.timeLimit);
        setTimeSpent(0);
        setHasStarted(false);
        setRecordingState('idle');
        setEvaluation(null);
        setError(null);
        setIsTranscribing(false);
        setRepeatTargetText('');
        setRepeatRemaining(0);
        setRepeatAttemptText('');
        setRepeatLastCheck(null);
        setRepeatChecksPassed(0);
        setIsRepeatDictating(false);
    };

    const createSpeechRecognition = (onUpdate: (text: string) => void) => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) return null;

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        let accumulatedFinal = '';

        recognition.onresult = (event: any) => {
            let interimTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const part = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    accumulatedFinal += part + ' ';
                } else {
                    interimTranscript += part;
                }
            }
            const combined = `${accumulatedFinal} ${interimTranscript}`.replace(/\s+/g, ' ').trim();
            onUpdate(combined);
        };

        recognition.onerror = (event: any) => {
            if (event.error !== 'no-speech') {
                setError('Speech recognition error. You can type your repetition instead.');
            }
        };

        return recognition;
    };

    const startRepeatDictation = () => {
        if (isRepeatDictating) return;
        const recognition = createSpeechRecognition((text) => setRepeatAttemptText(text));
        if (!recognition) {
            setError('Speech recognition is not available. Please type your repetition.');
            return;
        }
        repeatRecognitionRef.current = recognition;
        setIsRepeatDictating(true);
        recognition.start();
    };

    const stopRepeatDictation = () => {
        if (repeatRecognitionRef.current) {
            repeatRecognitionRef.current.stop();
        }
        setIsRepeatDictating(false);
    };

    const checkRepeat = async () => {
        if (!evaluation) return;
        if (!repeatAttemptText.trim()) return;
        if (!repeatTargetText.trim()) {
            setError('Missing corrected target text. Please try again.');
            return;
        }

        setIsCheckingRepeat(true);
        setError(null);
        try {
            if (!user) {
                throw new Error('User not authenticated');
            }

            const token = await user.getIdToken();
            const response = await fetch('/api/ai/evaluate-perform', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    taskType: 'speaking',
                    prompt: `Repeat the corrected version exactly:\n${repeatTargetText}`,
                    userResponse: repeatAttemptText,
                    userLevel,
                    timeSpent: 1,
                    wordCount: repeatAttemptText.trim().split(/\s+/).length,
                    mode: 'repeat_correction',
                    expectedText: repeatTargetText,
                    aiContext,
                }),
            });

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data?.error || 'Repeat check failed');
            }

            const nextEval: PerformEvaluation | undefined = data?.evaluation;
            if (!nextEval) throw new Error('Repeat check failed');

            setRepeatLastCheck(nextEval);
            const passed = !!nextEval.repeatCheck?.passed;
            if (passed) {
                setRepeatChecksPassed((prev) => prev + 1);
                setRepeatRemaining((prev) => Math.max(0, prev - 1));
                setRepeatAttemptText('');
                stopRepeatDictation();
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to check repetition.');
        } finally {
            setIsCheckingRepeat(false);
        }
    };

    // Submit for evaluation
    const submitForEvaluation = async () => {
        if (!transcript.trim()) {
            setError('Please record or type a response before submitting.');
            return;
        }

        setIsEvaluating(true);
        setError(null);

        try {
            if (!user) {
                throw new Error('User not authenticated');
            }

            const token = await user.getIdToken();
            const response = await fetch('/api/ai/evaluate-perform', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    taskType: 'speaking',
                    prompt: task.prompt,
                    userResponse: transcript,
                    userLevel,
                    timeSpent,
                    wordCount,
                    targetWpm: task.targetWpm,
                    rubric: task.rubric,
                    aiContext,
                }),
            });

            if (!response.ok) {
                throw new Error('Evaluation request failed');
            }

            const data = await response.json();
            
            if (data.success && data.evaluation) {
                setEvaluation(data.evaluation);
            } else {
                throw new Error(data.error || 'Evaluation failed');
            }
        } catch (err) {
            console.error('Evaluation error:', err);
            setError('Failed to evaluate response. Please try again.');
        } finally {
            setIsEvaluating(false);
        }
    };

    // Complete and return result
    const handleComplete = () => {
        const result: SpeakingResult = {
            taskId: task.id,
            transcript,
            audioBlob: audioBlob || undefined,
            timeSpent,
            wordCount,
            evaluation,
            passed: evaluation ? evaluation.assessment.overallScore >= 60 : false,
        };
        onComplete(result);
    };

    // Render based on state
    if (evaluation) {
        // Show evaluation results
        const canContinue = repeatRemaining <= 0;
        return (
            <div className="space-y-6 font-mono">
                <Card className={`border-${evaluation.assessment.overallScore >= 60 ? '[#00ff41]' : '[#ff0033]'}`}>
                    <CardHeader>
                        <CardTitle className={`text-${evaluation.assessment.overallScore >= 60 ? '[#00ff41]' : '[#ff0033]'} text-center text-xl`}>
                            SPEAKING EVALUATION COMPLETE
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <EvaluationDisplay evaluation={evaluation} />

                        {repeatTargetText && (
                            <div className="mt-8 p-4 border border-[#ffa500] bg-[#ffa500]/5 space-y-3">
                                <div className="flex items-center justify-between gap-3 flex-wrap">
                                    <h4 className="text-[#ffa500] font-bold">REPETICIÓN OBLIGATORIA</h4>
                                    <div className="text-xs text-zinc-400">
                                        Restantes: <span className="text-[#ffa500] font-bold">{repeatRemaining}</span> · Aprobadas: {repeatChecksPassed}
                                    </div>
                                </div>

                                <div className="p-3 border border-zinc-700 bg-zinc-900/50">
                                    <p className="text-zinc-400 text-xs mb-2">Texto correcto a repetir:</p>
                                    <p className="text-[#00ff41]">{repeatTargetText}</p>
                                </div>

                                <div className="flex items-center gap-2 flex-wrap">
                                    <Button
                                        variant="outline"
                                        onClick={isRepeatDictating ? stopRepeatDictation : startRepeatDictation}
                                        disabled={isCheckingRepeat || repeatRemaining <= 0}
                                        className="rounded-none"
                                    >
                                        {isRepeatDictating ? (
                                            <>
                                                <MicOff className="w-4 h-4 mr-2" />
                                                Stop Dictation
                                            </>
                                        ) : (
                                            <>
                                                <Mic className="w-4 h-4 mr-2" />
                                                Dictate
                                            </>
                                        )}
                                    </Button>
                                    <Button
                                        onClick={checkRepeat}
                                        disabled={isCheckingRepeat || !repeatAttemptText.trim() || repeatRemaining <= 0}
                                        className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:opacity-80 rounded-none"
                                    >
                                        {isCheckingRepeat ? (
                                            <>
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                Checking...
                                            </>
                                        ) : (
                                            <>
                                                <Send className="w-4 h-4 mr-2" />
                                                Enviar repetición
                                            </>
                                        )}
                                    </Button>
                                </div>

                                <Textarea
                                    value={repeatAttemptText}
                                    onChange={(e) => setRepeatAttemptText(e.target.value)}
                                    placeholder="Habla con Dictate o escribe aquí exactamente la versión corregida..."
                                    className="min-h-[120px] font-mono text-sm rounded-none"
                                    disabled={repeatRemaining <= 0}
                                />

                                {repeatLastCheck?.repeatCheck && (
                                    <div className={`p-3 border ${repeatLastCheck.repeatCheck.passed ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#ff0033] bg-[#ff0033]/10'}`}>
                                        <div className="flex items-center justify-between gap-3 flex-wrap">
                                            <p className="text-white font-bold">
                                                {repeatLastCheck.repeatCheck.passed ? '✓ Aprobado' : '✗ No aprobado'}
                                            </p>
                                            <p className="text-xs text-zinc-300">
                                                Similaridad: <span className="font-bold">{repeatLastCheck.repeatCheck.similarity}</span>/100
                                            </p>
                                        </div>
                                        {repeatLastCheck.repeatCheck.notes?.length > 0 && (
                                            <ul className="mt-2 space-y-1">
                                                {repeatLastCheck.repeatCheck.notes.map((n, idx) => (
                                                    <li key={idx} className="text-xs text-zinc-200">{n}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                        
                        <div className="flex gap-4 justify-center mt-8">
                            <Button
                                onClick={resetRecording}
                                className="bg-zinc-800 text-white border border-zinc-700 hover:bg-zinc-700 rounded-none"
                            >
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Try Again
                            </Button>
                            <Button
                                onClick={handleComplete}
                                disabled={!canContinue}
                                className={`${evaluation.assessment.overallScore >= 60 
                                    ? 'bg-[#00ff41]/20 text-[#00ff41] border-[#00ff41]' 
                                    : 'bg-[#ff0033]/20 text-[#ff0033] border-[#ff0033]'
                                } border hover:opacity-80 rounded-none`}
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

    return (
        <div className="space-y-6 font-mono">
            {/* Task Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-[#ff0033] font-bold tracking-wider">
                        SPEAKING TASK
                    </h2>
                    <p className="text-xs text-zinc-500">
                        Level: {task.cefrLevel} | Time: {Math.floor(task.timeLimit / 60)}:{String(task.timeLimit % 60).padStart(2, '0')}
                    </p>
                </div>
                {hasStarted && (
                    <TaskTimer 
                        timeRemaining={timeRemaining} 
                        totalTime={task.timeLimit}
                        isWarning={timeRemaining < 30}
                    />
                )}
            </div>

            {/* Task Prompt */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardContent className="py-6">
                    <h3 className="text-white font-bold mb-4">{task.title}</h3>
                    <p className="text-zinc-300 text-lg mb-4">{task.prompt}</p>
                    {task.instructions && (
                        <p className="text-zinc-500 text-sm italic">{task.instructions}</p>
                    )}
                    {task.targetWpm && (
                        <p className="text-zinc-500 text-xs mt-4">
                            Target pace: ~{task.targetWpm} words per minute
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* Recording Interface */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardContent className="py-6 space-y-4">
                    {/* Audio Visualizer */}
                    {recordingState === 'recording' && (
                        <AudioVisualizer 
                            analyser={analyserRef.current} 
                            isActive={recordingState === 'recording'} 
                        />
                    )}

                    {/* Recording Controls */}
                    <div className="flex justify-center gap-4">
                        {recordingState === 'idle' && (
                            <Button
                                onClick={startRecording}
                                className="bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033] hover:bg-[#ff0033]/30 rounded-none px-8 py-6"
                            >
                                <Mic className="w-6 h-6 mr-2" />
                                Start Recording
                            </Button>
                        )}
                        
                        {recordingState === 'recording' && (
                            <Button
                                onClick={stopRecording}
                                className="bg-[#ff0033] text-white hover:bg-[#ff0033]/80 rounded-none px-8 py-6 animate-pulse"
                            >
                                <Square className="w-6 h-6 mr-2" />
                                Stop Recording
                            </Button>
                        )}

                        {recordingState === 'stopped' && (
                            <>
                                <Button
                                    onClick={resetRecording}
                                    variant="outline"
                                    className="border-zinc-700 text-zinc-400 hover:text-white rounded-none"
                                >
                                    <RotateCcw className="w-4 h-4 mr-2" />
                                    Re-record
                                </Button>
                            </>
                        )}
                    </div>

                    {/* Audio Playback */}
                    {audioUrl && recordingState === 'stopped' && (
                        <div className="flex items-center justify-center gap-4 p-4 border border-zinc-700 bg-black/40">
                            <Volume2 className="w-5 h-5 text-zinc-400" />
                            <audio controls src={audioUrl} className="flex-1" />
                        </div>
                    )}

                    {/* Transcript */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-zinc-400 text-sm">
                                Transcript {wordCount > 0 && `(${wordCount} words)`}
                            </label>
                            <div className="flex items-center gap-2">
                                {isTranscribing && (
                                    <span className="text-xs text-zinc-400 flex items-center gap-2">
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                        Transcribing audio...
                                    </span>
                                )}
                                {recordingState === 'stopped' && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setIsEditingTranscript(!isEditingTranscript)}
                                    className="text-zinc-500 hover:text-white"
                                >
                                    <Edit3 className="w-4 h-4 mr-1" />
                                    {isEditingTranscript ? 'Done' : 'Edit'}
                                </Button>
                                )}
                            </div>
                        </div>
                        
                        {isEditingTranscript || recordingState === 'idle' ? (
                            <Textarea
                                value={transcript}
                                onChange={(e) => setTranscript(e.target.value)}
                                placeholder={recordingState === 'idle' 
                                    ? "Click 'Start Recording' to speak, or type your response here..."
                                    : "Edit your transcript..."}
                                className="bg-zinc-900 border-zinc-700 text-white min-h-[150px]"
                            />
                        ) : (
                            <div className="p-4 border border-zinc-700 bg-black/40 min-h-[150px] max-h-[300px] overflow-y-auto">
                                {transcript ? (
                                    <p className="text-white whitespace-pre-wrap">{transcript}</p>
                                ) : (
                                    <p className="text-zinc-500 italic">
                                        {recordingState === 'recording' 
                                            ? 'Listening...' 
                                            : 'No transcript recorded'}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="flex items-center gap-2 p-3 border border-[#ff0033] bg-[#ff0033]/10">
                            <AlertTriangle className="w-5 h-5 text-[#ff0033]" />
                            <p className="text-[#ff0033] text-sm">{error}</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Submit Button */}
            {(recordingState === 'stopped' || (recordingState === 'idle' && transcript.trim())) && (
                <div className="flex gap-4 justify-end">
                    {onBack && (
                        <Button
                            onClick={onBack}
                            variant="outline"
                            className="border-zinc-700 text-zinc-400 hover:text-white rounded-none"
                        >
                            Back
                        </Button>
                    )}
                    <Button
                        onClick={submitForEvaluation}
                        disabled={isEvaluating || !transcript.trim()}
                        className="bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033] hover:bg-[#ff0033]/30 rounded-none px-8"
                    >
                        {isEvaluating ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Evaluating...
                            </>
                        ) : (
                            <>
                                <Send className="w-4 h-4 mr-2" />
                                Submit for Evaluation
                            </>
                        )}
                    </Button>
                </div>
            )}

            {/* Time's Up Notice */}
            {timeRemaining === 0 && !evaluation && (
                <div className="text-center p-4 border border-[#ffa500] bg-[#ffa500]/10">
                    <p className="text-[#ffa500] font-bold">TIME&apos;S UP!</p>
                    <p className="text-zinc-400 text-sm mt-1">
                        Edit your transcript if needed, then submit for evaluation.
                    </p>
                </div>
            )}
        </div>
    );
}
