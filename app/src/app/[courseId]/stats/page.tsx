'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/firebase/auth";
import { useCourseContext } from "@/lib/course-context";
import { getUserStats, getTotalInputHours, getUserProgress, getUserQuizAttempts, getUserDrillAttempts } from "@/lib/firebase/progress";
import type { UserStats, UserProgress } from "@/types";
import {
    BarChart3,
    TrendingUp,
    Clock,
    Flame,
    Target,
    Trophy,
    BookOpen,
    Zap,
} from 'lucide-react';

export default function StatsPage() {
    const { user } = useAuth();
    const { courseId, course } = useCourseContext();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<UserStats | null>(null);
    const [inputHours, setInputHours] = useState({ listening: 0, reading: 0, total: 0 });
    const [progress, setProgress] = useState<UserProgress[]>([]);
    const [quizCount, setQuizCount] = useState(0);
    const [drillCount, setDrillCount] = useState(0);

    useEffect(() => {
        const loadStats = async () => {
            if (!user) return;

            try {
                setLoading(true);
                const [userStats, totalInput, userProgress, quizAttempts, drillAttempts] = await Promise.all([
                    getUserStats(user.uid),
                    getTotalInputHours(user.uid),
                    getUserProgress(user.uid),
                    getUserQuizAttempts(user.uid),
                    getUserDrillAttempts(user.uid),
                ]);

                setStats(userStats);
                setInputHours(totalInput);
                setProgress(userProgress);
                setQuizCount(quizAttempts.length);
                setDrillCount(drillAttempts.length);
            } catch (error) {
                console.error('Error loading stats:', error);
            } finally {
                setLoading(false);
            }
        };

        loadStats();
    }, [user]);

    const getLevelProgress = () => {
        const points = stats?.totalPoints || 0;
        const levels = [
            { name: 'Bronze', min: 0, max: 1000 },
            { name: 'Silver', min: 1000, max: 5000 },
            { name: 'Gold', min: 5000, max: 15000 },
            { name: 'Platinum', min: 15000, max: 50000 },
            { name: 'Diamond', min: 50000, max: 100000 },
        ];

        const currentLevel = levels.find(l => points >= l.min && points < l.max) || levels[levels.length - 1];
        const progress = ((points - currentLevel.min) / (currentLevel.max - currentLevel.min)) * 100;

        return { level: currentLevel.name, progress: Math.min(progress, 100), nextLevel: currentLevel.max };
    };

    const levelInfo = getLevelProgress();

    if (loading) {
        return (
            <div className="space-y-8 font-mono">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-48 bg-zinc-800" />
                    <Skeleton className="h-4 w-64 bg-zinc-800" />
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {[...Array(4)].map((_, i) => (
                        <Skeleton key={i} className="h-32 bg-zinc-800" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 font-mono">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-[#00f3ff] flex items-center gap-2">
                    <BarChart3 className="w-6 h-6" />
                    OPERATOR STATISTICS
                </h1>
                <p className="text-zinc-500 text-sm mt-1">
                    {course?.flag} {course?.name} - Your training progress and performance metrics
                </p>
            </div>

            {/* Level Progress */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader className="pb-2">
                    <CardTitle className="text-white flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-[#00f3ff]" />
                        RANK PROGRESS
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <div>
                                <Badge className="bg-[#00f3ff]/20 text-[#00f3ff] border-[#00f3ff]/30">
                                    {levelInfo.level.toUpperCase()}
                                </Badge>
                                <p className="text-2xl font-bold text-white mt-2">{stats?.totalPoints || 0} XP</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-zinc-500">Next rank at</p>
                                <p className="text-lg font-bold text-zinc-300">{levelInfo.nextLevel} XP</p>
                            </div>
                        </div>
                        <Progress value={levelInfo.progress} className="h-2" />
                    </div>
                </CardContent>
            </Card>

            {/* Quick Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* Streak */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-[#ff0033]/20 rounded-lg">
                                <Flame className={`w-6 h-6 ${stats?.currentStreak ? 'text-[#ff0033]' : 'text-zinc-600'}`} />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">{stats?.currentStreak || 0}</p>
                                <p className="text-xs text-zinc-500 uppercase">Day Streak</p>
                            </div>
                        </div>
                        <p className="text-xs text-zinc-600 mt-3">
                            Best: {stats?.longestStreak || 0} days
                        </p>
                    </CardContent>
                </Card>

                {/* Input Time */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-[#00f3ff]/20 rounded-lg">
                                <Clock className="w-6 h-6 text-[#00f3ff]" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">{inputHours.total}h</p>
                                <p className="text-xs text-zinc-500 uppercase">Input Time</p>
                            </div>
                        </div>
                        <div className="flex gap-4 mt-3 text-xs text-zinc-600">
                            <span>Listening: {inputHours.listening}h</span>
                            <span>Reading: {inputHours.reading}h</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Lessons Completed */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-[#00ff41]/20 rounded-lg">
                                <BookOpen className="w-6 h-6 text-[#00ff41]" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">{progress.length}</p>
                                <p className="text-xs text-zinc-500 uppercase">Lessons Done</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Weekly XP */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-yellow-500/20 rounded-lg">
                                <TrendingUp className="w-6 h-6 text-yellow-400" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">{stats?.weeklyPoints || 0}</p>
                                <p className="text-xs text-zinc-500 uppercase">Weekly XP</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Activity Stats */}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Practice Stats */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2 text-lg">
                            <Zap className="w-5 h-5 text-yellow-400" />
                            TRAINING ACTIVITY
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex justify-between items-center py-3 border-b border-zinc-800">
                            <span className="text-zinc-400">Drills Completed</span>
                            <span className="text-white font-bold">{drillCount}</span>
                        </div>
                        <div className="flex justify-between items-center py-3 border-b border-zinc-800">
                            <span className="text-zinc-400">Quizzes Taken</span>
                            <span className="text-white font-bold">{quizCount}</span>
                        </div>
                        <div className="flex justify-between items-center py-3 border-b border-zinc-800">
                            <span className="text-zinc-400">Chunks Mastered</span>
                            <span className="text-white font-bold">{stats?.totalChunks || 0}</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Goals */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2 text-lg">
                            <Target className="w-5 h-5 text-[#00f3ff]" />
                            WEEKLY GOALS
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-zinc-400">Input Time</span>
                                <span className="text-white">{inputHours.total}h / 10h</span>
                            </div>
                            <Progress value={Math.min((inputHours.total / 10) * 100, 100)} className="h-2" />
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-zinc-400">Daily Streak</span>
                                <span className="text-white">{stats?.currentStreak || 0} / 7 days</span>
                            </div>
                            <Progress value={Math.min(((stats?.currentStreak || 0) / 7) * 100, 100)} className="h-2" />
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-zinc-400">Weekly XP</span>
                                <span className="text-white">{stats?.weeklyPoints || 0} / 500 XP</span>
                            </div>
                            <Progress value={Math.min(((stats?.weeklyPoints || 0) / 500) * 100, 100)} className="h-2" />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
