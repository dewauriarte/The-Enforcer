'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/firebase/auth';
import { getUserStats, getTotalInputHours } from '@/lib/firebase/progress';
import { db } from '@/lib/firebase/config';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import {
    Lock,
    Unlock,
    CheckCircle,
    XCircle,
    Target,
    Clock,
    Brain,
    MessageSquare,
    FileText,
    AlertTriangle,
} from 'lucide-react';
import type { GateRequirements, CEFRLevel } from '@/types';

interface GateStatus {
    requirement: string;
    current: number;
    target: number;
    unit: string;
    passed: boolean;
    icon: React.ReactNode;
}

interface VolumeGateProps {
    volumeNumber: number;
    volumeTitle: string;
    cefrLevel: CEFRLevel;
    requirements: GateRequirements;
    userProgress: {
        testScore: number;
        wpm: number;
        errorRate: number;
        chunksMemorized: number;
        inputHours: number;
        speakingMinutes: number;
        projectCompleted: boolean;
    };
    onTakeTest?: () => void;
}

export function VolumeGate({
    volumeNumber,
    volumeTitle,
    cefrLevel,
    requirements,
    userProgress,
    onTakeTest,
}: VolumeGateProps) {
    const gateStatuses: GateStatus[] = [
        {
            requirement: 'Gate Test Score',
            current: userProgress.testScore,
            target: requirements.minTestScore,
            unit: '%',
            passed: userProgress.testScore >= requirements.minTestScore,
            icon: <Target className="h-4 w-4" />,
        },
        {
            requirement: 'Speaking Speed (WPM)',
            current: userProgress.wpm,
            target: requirements.minWpm,
            unit: ' wpm',
            passed: userProgress.wpm >= requirements.minWpm,
            icon: <MessageSquare className="h-4 w-4" />,
        },
        {
            requirement: 'Error Rate',
            current: userProgress.errorRate,
            target: requirements.maxErrorRate,
            unit: '%',
            passed: userProgress.errorRate <= requirements.maxErrorRate,
            icon: <AlertTriangle className="h-4 w-4" />,
        },
        {
            requirement: 'Chunks Memorized',
            current: userProgress.chunksMemorized,
            target: requirements.minChunksMemorized,
            unit: '',
            passed: userProgress.chunksMemorized >= requirements.minChunksMemorized,
            icon: <Brain className="h-4 w-4" />,
        },
        {
            requirement: 'Input Hours',
            current: userProgress.inputHours,
            target: requirements.minInputHours,
            unit: 'h',
            passed: userProgress.inputHours >= requirements.minInputHours,
            icon: <Clock className="h-4 w-4" />,
        },
        {
            requirement: 'Speaking Practice',
            current: userProgress.speakingMinutes,
            target: requirements.minSpeakingMinutes,
            unit: ' min',
            passed: userProgress.speakingMinutes >= requirements.minSpeakingMinutes,
            icon: <MessageSquare className="h-4 w-4" />,
        },
    ];

    if (requirements.projectRequired) {
        gateStatuses.push({
            requirement: 'Volume Project',
            current: userProgress.projectCompleted ? 1 : 0,
            target: 1,
            unit: '',
            passed: userProgress.projectCompleted,
            icon: <FileText className="h-4 w-4" />,
        });
    }

    const passedCount = gateStatuses.filter((s) => s.passed).length;
    const totalRequirements = gateStatuses.length;
    const allPassed = passedCount === totalRequirements;
    const progressPercent = (passedCount / totalRequirements) * 100;

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono overflow-hidden">
            {/* Header with unlock status */}
            <div
                className={`p-4 ${
                    allPassed
                        ? 'bg-terminal-green/10 border-b border-terminal-green/30'
                        : 'bg-terminal-red/5 border-b border-zinc-800'
                }`}
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {allPassed ? (
                            <Unlock className="h-6 w-6 text-terminal-green" />
                        ) : (
                            <Lock className="h-6 w-6 text-terminal-red" />
                        )}
                        <div>
                            <h3 className="text-lg font-bold text-white">
                                GATE: VOLUME {volumeNumber + 1}
                            </h3>
                            <p className="text-xs text-zinc-500">{volumeTitle}</p>
                        </div>
                    </div>
                    <Badge
                        variant="outline"
                        className={`${
                            allPassed ? 'text-terminal-green border-terminal-green' : 'text-zinc-400'
                        }`}
                    >
                        {cefrLevel}
                    </Badge>
                </div>
            </div>

            <CardContent className="p-4 space-y-4">
                {/* Overall Progress */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                        <span className="text-zinc-500">Gate Progress</span>
                        <span className={allPassed ? 'text-terminal-green' : 'text-zinc-400'}>
                            {passedCount}/{totalRequirements} requirements
                        </span>
                    </div>
                    <Progress value={progressPercent} className="h-2" />
                </div>

                {/* Requirements List */}
                <div className="space-y-2">
                    {gateStatuses.map((status, index) => (
                        <div
                            key={index}
                            className={`flex items-center justify-between p-2 border ${
                                status.passed
                                    ? 'border-terminal-green/30 bg-terminal-green/5'
                                    : 'border-zinc-800 bg-black/20'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                {status.passed ? (
                                    <CheckCircle className="h-4 w-4 text-terminal-green" />
                                ) : (
                                    <XCircle className="h-4 w-4 text-terminal-red" />
                                )}
                                <span className="text-sm text-zinc-400">{status.requirement}</span>
                            </div>
                            <div className="text-right">
                                <span
                                    className={`text-sm font-bold ${
                                        status.passed ? 'text-terminal-green' : 'text-white'
                                    }`}
                                >
                                    {status.current}
                                    {status.unit}
                                </span>
                                <span className="text-xs text-zinc-600">
                                    {' '}/ {status.target}
                                    {status.unit}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Action Button */}
                <div className="pt-2">
                    {allPassed ? (
                        <Button className="w-full bg-terminal-green/20 text-terminal-green border border-terminal-green/50 hover:bg-terminal-green/30">
                            <Unlock className="mr-2 h-4 w-4" />
                            ENTER VOLUME {volumeNumber + 1}
                        </Button>
                    ) : userProgress.testScore === 0 ? (
                        <Button
                            onClick={onTakeTest}
                            className="w-full bg-terminal-cyan/20 text-terminal-cyan border border-terminal-cyan/50 hover:bg-terminal-cyan/30"
                        >
                            <Target className="mr-2 h-4 w-4" />
                            TAKE GATE TEST
                        </Button>
                    ) : (
                        <Button
                            disabled
                            className="w-full bg-zinc-800 text-zinc-500 border border-zinc-700"
                        >
                            <Lock className="mr-2 h-4 w-4" />
                            REQUIREMENTS NOT MET
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

// Summary widget showing all volumes' gate status
export function GatesSummary() {
    const { user, appUser } = useAuth();
    const [loading, setLoading] = useState(true);
    const [volumes, setVolumes] = useState<Array<{
        number: number;
        title: string;
        cefr: CEFRLevel;
        unlocked: boolean;
        current: boolean;
    }>>([]);

    useEffect(() => {
        async function loadGatesStatus() {
            if (!user || !appUser) {
                setLoading(false);
                return;
            }

            try {
                const currentVolume = appUser.currentVolume || 1;

                // Default volume structure with unlock logic
                const volumeData = [
                    { number: 0, title: 'Fundamentos', cefr: 'A0' as CEFRLevel },
                    { number: 1, title: 'Bootcamp A0→A1', cefr: 'A1' as CEFRLevel },
                    { number: 2, title: 'Control A1→A2', cefr: 'A2' as CEFRLevel },
                    { number: 3, title: 'Independencia A2→B1', cefr: 'B1' as CEFRLevel },
                    { number: 4, title: 'Competencia B1→B2', cefr: 'B2' as CEFRLevel },
                    { number: 5, title: 'Universitario C1', cefr: 'C1' as CEFRLevel },
                    { number: 6, title: 'Maestría C2', cefr: 'C2' as CEFRLevel },
                ];

                // Fetch user's progress for gate verification
                const [userStats, inputHours] = await Promise.all([
                    getUserStats(user.uid),
                    getTotalInputHours(user.uid)
                ]);

                const volumesWithStatus = volumeData.map((vol) => ({
                    ...vol,
                    unlocked: vol.number <= currentVolume,
                    current: vol.number === currentVolume,
                }));

                setVolumes(volumesWithStatus);
            } catch (error) {
                console.error('Error loading gate status:', error);
                // Set defaults on error
                setVolumes([
                    { number: 0, title: 'Fundamentos', cefr: 'A0' as CEFRLevel, unlocked: true, current: false },
                    { number: 1, title: 'Bootcamp A0→A1', cefr: 'A1' as CEFRLevel, unlocked: true, current: true },
                    { number: 2, title: 'Control A1→A2', cefr: 'A2' as CEFRLevel, unlocked: false, current: false },
                    { number: 3, title: 'Independencia A2→B1', cefr: 'B1' as CEFRLevel, unlocked: false, current: false },
                    { number: 4, title: 'Competencia B1→B2', cefr: 'B2' as CEFRLevel, unlocked: false, current: false },
                    { number: 5, title: 'Universitario C1', cefr: 'C1' as CEFRLevel, unlocked: false, current: false },
                    { number: 6, title: 'Maestría C2', cefr: 'C2' as CEFRLevel, unlocked: false, current: false },
                ]);
            } finally {
                setLoading(false);
            }
        }

        loadGatesStatus();
    }, [user, appUser]);

    if (loading) {
        return (
            <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
                <CardHeader className="border-b border-zinc-800 pb-3">
                    <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                        <Lock className="h-5 w-5" />
                        VOLUME_GATES
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-2">
                    {[1, 2, 3, 4, 5, 6, 7].map(i => (
                        <Skeleton key={i} className="h-10 w-full" />
                    ))}
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800 pb-3">
                <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                    <Lock className="h-5 w-5" />
                    VOLUME_GATES
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
                <div className="space-y-2">
                    {volumes.map((vol) => (
                        <div
                            key={vol.number}
                            className={`flex items-center justify-between p-2 border ${
                                vol.current
                                    ? 'border-terminal-cyan bg-terminal-cyan/5'
                                    : vol.unlocked
                                    ? 'border-terminal-green/30 bg-terminal-green/5'
                                    : 'border-zinc-800 bg-black/20'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                {vol.unlocked ? (
                                    <Unlock className="h-4 w-4 text-terminal-green" />
                                ) : (
                                    <Lock className="h-4 w-4 text-zinc-600" />
                                )}
                                <span
                                    className={`text-sm ${
                                        vol.current
                                            ? 'text-terminal-cyan font-bold'
                                            : vol.unlocked
                                            ? 'text-white'
                                            : 'text-zinc-500'
                                    }`}
                                >
                                    Vol {vol.number}: {vol.title}
                                </span>
                            </div>
                            <Badge
                                variant="outline"
                                className={`text-xs ${
                                    vol.current
                                        ? 'text-terminal-cyan border-terminal-cyan'
                                        : vol.unlocked
                                        ? 'text-terminal-green border-terminal-green'
                                        : 'text-zinc-600 border-zinc-700'
                                }`}
                            >
                                {vol.cefr}
                            </Badge>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

// Can-Do Checklist Component
export function CanDoChecklist() {
    // Mock data - A1 level can-do statements
    const [checklist, setChecklist] = useState([
        { id: '1', text: 'Introduce myself (name, age, nationality)', checked: true },
        { id: '2', text: 'Ask and answer simple personal questions', checked: true },
        { id: '3', text: 'Describe my daily routine', checked: false },
        { id: '4', text: 'Order food in a restaurant', checked: false },
        { id: '5', text: 'Ask for directions', checked: false },
        { id: '6', text: 'Make a simple phone call', checked: false },
        { id: '7', text: 'Describe people and places', checked: false },
        { id: '8', text: 'Talk about past events (simple past)', checked: false },
    ]);

    const completedCount = checklist.filter((item) => item.checked).length;
    const progress = (completedCount / checklist.length) * 100;

    const toggleItem = (id: string) => {
        setChecklist((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, checked: !item.checked } : item
            )
        );
    };

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800 pb-3">
                <div className="flex justify-between items-center">
                    <CardTitle className="text-terminal-cyan text-lg tracking-wider">
                        CAN-DO CHECKLIST (A1)
                    </CardTitle>
                    <span className="text-xs text-zinc-500">
                        {completedCount}/{checklist.length}
                    </span>
                </div>
                <Progress value={progress} className="h-1 mt-2" />
            </CardHeader>
            <CardContent className="p-4">
                <div className="space-y-2">
                    {checklist.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => toggleItem(item.id)}
                            className={`w-full flex items-center gap-3 p-2 border text-left transition-all ${
                                item.checked
                                    ? 'border-terminal-green/30 bg-terminal-green/5'
                                    : 'border-zinc-800 bg-black/20 hover:border-zinc-700'
                            }`}
                        >
                            <div
                                className={`w-5 h-5 border flex items-center justify-center ${
                                    item.checked
                                        ? 'bg-terminal-green border-terminal-green'
                                        : 'border-zinc-600'
                                }`}
                            >
                                {item.checked && <CheckCircle className="h-3 w-3 text-black" />}
                            </div>
                            <span
                                className={`text-sm ${
                                    item.checked ? 'text-terminal-green' : 'text-zinc-400'
                                }`}
                            >
                                {item.text}
                            </span>
                        </button>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
