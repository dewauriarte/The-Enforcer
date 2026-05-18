'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/firebase/auth';
import { getUserStats, getTotalInputHours } from '@/lib/firebase/progress';
import { getTodaySessionStats } from '@/lib/firebase/sessions';
import { UserStats } from '@/types';
import {
    Flame,
    Target,
    Clock,
    Zap,
    Trophy,
    TrendingUp,
    Calendar,
    Star,
} from 'lucide-react';

interface UserMetrics {
    currentStreak: number;
    longestStreak: number;
    totalXP: number;
    weeklyXP: number;
    totalInputHours: number;
    totalSpeakingMinutes: number;
    wpm: number;
    errorRate: number;
    latency: number;
    chunksMemorized: number;
    lessonsCompleted: number;
    drillsCompleted: number;
    lastActiveDate: Date | null;
}

// XP thresholds for levels
const xpLevels = [
    { level: 'RECRUIT_I', min: 0, max: 500, color: 'text-zinc-400' },
    { level: 'RECRUIT_II', min: 500, max: 1500, color: 'text-green-400' },
    { level: 'RECRUIT_III', min: 1500, max: 3000, color: 'text-blue-400' },
    { level: 'SOLDIER_I', min: 3000, max: 5000, color: 'text-purple-400' },
    { level: 'SOLDIER_II', min: 5000, max: 8000, color: 'text-terminal-cyan' },
    { level: 'SERGEANT', min: 8000, max: 12000, color: 'text-yellow-400' },
    { level: 'COMMANDER', min: 12000, max: Infinity, color: 'text-terminal-red' },
];

function getCurrentLevel(xp: number) {
    return xpLevels.find((l) => xp >= l.min && xp < l.max) || xpLevels[0];
}

function getNextLevel(xp: number) {
    const currentIdx = xpLevels.findIndex((l) => xp >= l.min && xp < l.max);
    return xpLevels[currentIdx + 1] || xpLevels[xpLevels.length - 1];
}

export function StreakTracker() {
    const { user, appUser } = useAuth();
    const [metrics, setMetrics] = useState<UserMetrics | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadMetrics() {
            if (!user) {
                setLoading(false);
                return;
            }

            try {
                // Fetch real data from Firebase
                const [stats, inputHours, sessionStats] = await Promise.all([
                    getUserStats(user.uid),
                    getTotalInputHours(user.uid),
                    getTodaySessionStats(user.uid)
                ]);

                setMetrics({
                    currentStreak: stats?.currentStreak || 0,
                    longestStreak: stats?.longestStreak || 0,
                    totalXP: stats?.totalPoints || appUser?.totalXP || 0,
                    weeklyXP: stats?.weeklyPoints || 0,
                    totalInputHours: inputHours.total || 0,
                    totalSpeakingMinutes: sessionStats.performMinutes || 0,
                    wpm: 0, // Will be calculated from sessions
                    errorRate: 0,
                    latency: 0,
                    chunksMemorized: stats?.totalChunks || 0,
                    lessonsCompleted: 0,
                    drillsCompleted: 0,
                    lastActiveDate: stats?.lastActiveDate || null,
                });
            } catch (error) {
                console.error('Error loading metrics:', error);
                // Set defaults on error
                setMetrics({
                    currentStreak: 0,
                    longestStreak: 0,
                    totalXP: 0,
                    weeklyXP: 0,
                    totalInputHours: 0,
                    totalSpeakingMinutes: 0,
                    wpm: 0,
                    errorRate: 0,
                    latency: 0,
                    chunksMemorized: 0,
                    lessonsCompleted: 0,
                    drillsCompleted: 0,
                    lastActiveDate: null,
                });
            } finally {
                setLoading(false);
            }
        }

        loadMetrics();
    }, [user, appUser]);

    if (loading) {
        return (
            <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
                <CardHeader className="border-b border-zinc-800 pb-3">
                    <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                        <Flame className="h-5 w-5 text-orange-500" />
                        PERFORMANCE_TRACKER
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <div className="grid grid-cols-2 gap-3">
                        <Skeleton className="h-20" />
                        <Skeleton className="h-20" />
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!metrics) {
        return null;
    }

    const currentLevel = getCurrentLevel(metrics.totalXP);
    const nextLevel = getNextLevel(metrics.totalXP);
    const xpProgress = nextLevel.min > currentLevel.min 
        ? ((metrics.totalXP - currentLevel.min) / (nextLevel.min - currentLevel.min)) * 100 
        : 100;

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800 pb-3">
                <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                    <Flame className="h-5 w-5 text-orange-500" />
                    PERFORMANCE_TRACKER
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-6">
                {/* Streak Display */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <div className="w-16 h-16 rounded-full border-2 border-orange-500 flex items-center justify-center bg-orange-500/10">
                                <span className="text-2xl font-bold text-orange-500">
                                    {metrics.currentStreak}
                                </span>
                            </div>
                            <Flame className="absolute -top-1 -right-1 h-6 w-6 text-orange-500" />
                        </div>
                        <div>
                            <p className="text-white font-bold">CURRENT STREAK</p>
                            <p className="text-xs text-zinc-500">
                                Longest: {metrics.longestStreak} days
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <Badge className={`${currentLevel.color} bg-transparent border`}>
                            {currentLevel.level}
                        </Badge>
                    </div>
                </div>

                {/* XP Progress */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                        <span className="text-zinc-500">XP: {metrics.totalXP.toLocaleString()}</span>
                        <span className="text-zinc-500">Next: {nextLevel.min.toLocaleString()}</span>
                    </div>
                    <Progress value={xpProgress} className="h-2" />
                    <p className="text-xs text-center text-zinc-600">
                        {nextLevel.min - metrics.totalXP} XP to {nextLevel.level}
                    </p>
                </div>

                {/* Weekly Stats */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-black/40 border border-zinc-800">
                        <div className="flex items-center gap-2 mb-1">
                            <Zap className="h-4 w-4 text-yellow-400" />
                            <span className="text-xs text-zinc-500">WEEKLY XP</span>
                        </div>
                        <p className="text-xl font-bold text-white">+{metrics.weeklyXP}</p>
                    </div>
                    <div className="p-3 bg-black/40 border border-zinc-800">
                        <div className="flex items-center gap-2 mb-1">
                            <Calendar className="h-4 w-4 text-terminal-cyan" />
                            <span className="text-xs text-zinc-500">LESSONS</span>
                        </div>
                        <p className="text-xl font-bold text-white">{metrics.lessonsCompleted}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export function MetricsDashboard() {
    const { user, appUser } = useAuth();
    const [metrics, setMetrics] = useState<UserMetrics | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadMetrics() {
            if (!user) {
                setLoading(false);
                return;
            }

            try {
                const [stats, inputHours] = await Promise.all([
                    getUserStats(user.uid),
                    getTotalInputHours(user.uid)
                ]);

                setMetrics({
                    currentStreak: stats?.currentStreak || 0,
                    longestStreak: stats?.longestStreak || 0,
                    totalXP: stats?.totalPoints || 0,
                    weeklyXP: stats?.weeklyPoints || 0,
                    totalInputHours: inputHours.total,
                    totalSpeakingMinutes: 0,
                    wpm: 85, // Default, would be calculated from sessions
                    errorRate: 18,
                    latency: 4.2,
                    chunksMemorized: stats?.totalChunks || 0,
                    lessonsCompleted: 0,
                    drillsCompleted: 0,
                    lastActiveDate: stats?.lastActiveDate || null,
                });
            } catch (error) {
                console.error('Error loading metrics:', error);
                setMetrics({
                    currentStreak: 0,
                    longestStreak: 0,
                    totalXP: 0,
                    weeklyXP: 0,
                    totalInputHours: 0,
                    totalSpeakingMinutes: 0,
                    wpm: 0,
                    errorRate: 0,
                    latency: 0,
                    chunksMemorized: 0,
                    lessonsCompleted: 0,
                    drillsCompleted: 0,
                    lastActiveDate: null,
                });
            } finally {
                setLoading(false);
            }
        }

        loadMetrics();
    }, [user, appUser]);

    // Target metrics based on CEFR level
    const targets = {
        wpm: { A1: 60, A2: 80, B1: 100, B2: 120, C1: 140, C2: 150 },
        errorRate: { A1: 25, A2: 20, B1: 15, B2: 10, C1: 5, C2: 3 },
        latency: { A1: 8, A2: 6, B1: 5, B2: 3, C1: 2, C2: 1 },
        inputHours: { B2: 500, C1: 1000 },
    };

    const getStatusColor = (value: number, target: number, inverse: boolean = false) => {
        const ratio = inverse ? target / value : value / target;
        if (ratio >= 1) return 'text-terminal-green';
        if (ratio >= 0.7) return 'text-yellow-400';
        return 'text-terminal-red';
    };

    if (loading) {
        return (
            <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
                <CardHeader className="border-b border-zinc-800 pb-3">
                    <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        METRICS_DASHBOARD
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24" />)}
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!metrics) return null;

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800 pb-3">
                <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    METRICS_DASHBOARD
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* WPM */}
                    <div className="p-4 bg-black/40 border border-zinc-800 text-center">
                        <Target className="h-5 w-5 mx-auto mb-2 text-zinc-500" />
                        <p className={`text-2xl font-bold ${getStatusColor(metrics.wpm, targets.wpm.B1)}`}>
                            {metrics.wpm}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">WPM</p>
                        <p className="text-xs text-zinc-600">Target: {targets.wpm.B1}</p>
                    </div>

                    {/* Error Rate */}
                    <div className="p-4 bg-black/40 border border-zinc-800 text-center">
                        <Star className="h-5 w-5 mx-auto mb-2 text-zinc-500" />
                        <p className={`text-2xl font-bold ${getStatusColor(metrics.errorRate, targets.errorRate.B1, true)}`}>
                            {metrics.errorRate}%
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">ERROR RATE</p>
                        <p className="text-xs text-zinc-600">Target: &lt;{targets.errorRate.B1}%</p>
                    </div>

                    {/* Latency */}
                    <div className="p-4 bg-black/40 border border-zinc-800 text-center">
                        <Clock className="h-5 w-5 mx-auto mb-2 text-zinc-500" />
                        <p className={`text-2xl font-bold ${getStatusColor(metrics.latency, targets.latency.B1, true)}`}>
                            {metrics.latency}s
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">LATENCY</p>
                        <p className="text-xs text-zinc-600">Target: &lt;{targets.latency.B1}s</p>
                    </div>

                    {/* Input Hours */}
                    <div className="p-4 bg-black/40 border border-zinc-800 text-center">
                        <Clock className="h-5 w-5 mx-auto mb-2 text-zinc-500" />
                        <p className="text-2xl font-bold text-terminal-cyan">
                            {metrics.totalInputHours}h
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">INPUT HOURS</p>
                        <p className="text-xs text-zinc-600">Goal: 500h for B2</p>
                    </div>
                </div>

                {/* Additional Stats */}
                <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="p-3 bg-black/20 border border-zinc-800 text-center">
                        <p className="text-lg font-bold text-white">{metrics.totalSpeakingMinutes}</p>
                        <p className="text-xs text-zinc-500">Speaking (min)</p>
                    </div>
                    <div className="p-3 bg-black/20 border border-zinc-800 text-center">
                        <p className="text-lg font-bold text-white">{metrics.chunksMemorized}</p>
                        <p className="text-xs text-zinc-500">Chunks</p>
                    </div>
                    <div className="p-3 bg-black/20 border border-zinc-800 text-center">
                        <p className="text-lg font-bold text-white">{metrics.drillsCompleted}</p>
                        <p className="text-xs text-zinc-500">Drills</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export function AchievementsList() {
    const { user, appUser } = useAuth();
    const [achievements, setAchievements] = useState<Array<{
        id: string;
        title: string;
        description: string;
        icon: string;
        unlocked: boolean;
        category: string;
        requirement: number;
    }>>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadAchievements() {
            if (!user) {
                setLoading(false);
                return;
            }

            try {
                // Get user stats for checking achievements
                const stats = await getUserStats(user.uid);
                
                // Define achievements with real requirements
                const allAchievements = [
                    // Streak achievements
                    { id: 'streak-7', title: 'Week Warrior', description: '7-day streak', icon: '🔥', category: 'streak', requirement: 7 },
                    { id: 'streak-30', title: 'Monthly Master', description: '30-day streak', icon: '🏃', category: 'streak', requirement: 30 },
                    { id: 'streak-100', title: 'Century Legend', description: '100-day streak', icon: '💯', category: 'streak', requirement: 100 },
                    { id: 'streak-365', title: 'Year of Discipline', description: '365-day streak', icon: '🏆', category: 'streak', requirement: 365 },
                    
                    // Chunks achievements
                    { id: 'chunks-50', title: 'Chunk Starter', description: 'Memorize 50 chunks', icon: '🧠', category: 'chunks', requirement: 50 },
                    { id: 'chunks-100', title: 'Chunk Master', description: 'Memorize 100 chunks', icon: '💪', category: 'chunks', requirement: 100 },
                    { id: 'chunks-200', title: 'Chunk Champion', description: 'Memorize 200 chunks', icon: '👑', category: 'chunks', requirement: 200 },
                    { id: 'chunks-500', title: 'Chunk Legend', description: 'Memorize 500 chunks', icon: '⭐', category: 'chunks', requirement: 500 },
                    
                    // Volume achievements
                    { id: 'volume-1', title: 'Volume I Complete', description: 'Finish Volume I', icon: '📕', category: 'volume', requirement: 1 },
                    { id: 'volume-2', title: 'Volume II Complete', description: 'Finish Volume II', icon: '📗', category: 'volume', requirement: 2 },
                    { id: 'volume-3', title: 'Volume III Complete', description: 'Finish Volume III', icon: '📘', category: 'volume', requirement: 3 },
                    
                    // Input hours achievements
                    { id: 'input-50', title: 'Input Starter', description: '50 hours of input', icon: '🎧', category: 'input', requirement: 50 },
                    { id: 'input-200', title: 'Input Warrior', description: '200 hours of input', icon: '🎵', category: 'input', requirement: 200 },
                    { id: 'input-500', title: 'Input Master', description: '500 hours of input', icon: '🎼', category: 'input', requirement: 500 },
                    { id: 'input-1000', title: '1000 Hours Club', description: '1000 hours of input', icon: '🏅', category: 'input', requirement: 1000 },
                    
                    // Points achievements
                    { id: 'points-1000', title: 'Silver Status', description: 'Earn 1000 XP', icon: '🥈', category: 'points', requirement: 1000 },
                    { id: 'points-5000', title: 'Gold Status', description: 'Earn 5000 XP', icon: '🥇', category: 'points', requirement: 5000 },
                ];

                // Check which achievements are unlocked
                const enrichedAchievements = allAchievements.map(achievement => {
                    let unlocked = false;
                    
                    if (achievement.category === 'streak') {
                        unlocked = (stats?.longestStreak || appUser?.streak?.longest || 0) >= achievement.requirement;
                    } else if (achievement.category === 'chunks') {
                        unlocked = (stats?.totalChunks || 0) >= achievement.requirement;
                    } else if (achievement.category === 'volume') {
                        unlocked = (appUser?.currentVolume || 1) > achievement.requirement;
                    } else if (achievement.category === 'input') {
                        unlocked = (appUser?.totalInputHours || 0) >= achievement.requirement;
                    } else if (achievement.category === 'points') {
                        unlocked = (stats?.totalPoints || appUser?.totalXP || 0) >= achievement.requirement;
                    }
                    
                    return { ...achievement, unlocked };
                });

                setAchievements(enrichedAchievements);
            } catch (error) {
                console.error('Error loading achievements:', error);
                // Fallback to default achievements
                setAchievements([
                    { id: '1', title: 'First Blood', description: 'Complete your first lesson', icon: '🎯', unlocked: true, category: 'general', requirement: 1 },
                    { id: '2', title: 'Week Warrior', description: '7-day streak', icon: '🔥', unlocked: false, category: 'streak', requirement: 7 },
                    { id: '3', title: 'Chunk Master', description: 'Memorize 100 chunks', icon: '🧠', unlocked: false, category: 'chunks', requirement: 100 },
                ]);
            } finally {
                setLoading(false);
            }
        }

        loadAchievements();
    }, [user, appUser]);

    const unlockedCount = achievements.filter((a) => a.unlocked).length;

    if (loading) {
        return (
            <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
                <CardHeader className="border-b border-zinc-800 pb-3">
                    <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-yellow-400" />
                        ACHIEVEMENTS
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-20" />)}
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800 pb-3">
                <div className="flex justify-between items-center">
                    <CardTitle className="text-terminal-cyan text-lg tracking-wider flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-yellow-400" />
                        ACHIEVEMENTS
                    </CardTitle>
                    <span className="text-xs text-zinc-500">
                        {unlockedCount}/{achievements.length} UNLOCKED
                    </span>
                </div>
            </CardHeader>
            <CardContent className="p-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {achievements.map((achievement) => (
                        <div
                            key={achievement.id}
                            className={`p-3 border text-center transition-all ${
                                achievement.unlocked
                                    ? 'bg-terminal-cyan/5 border-terminal-cyan/50'
                                    : 'bg-zinc-900/50 border-zinc-800 opacity-50'
                            }`}
                        >
                            <span className="text-2xl">{achievement.icon}</span>
                            <p className={`text-xs font-bold mt-1 ${achievement.unlocked ? 'text-white' : 'text-zinc-500'}`}>
                                {achievement.title}
                            </p>
                            <p className="text-xs text-zinc-600 mt-1">{achievement.description}</p>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
