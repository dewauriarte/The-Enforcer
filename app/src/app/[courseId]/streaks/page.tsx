'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/firebase/auth";
import { getUserStats, getUserAchievements, getAchievements } from "@/lib/firebase/progress";
import { useCourseContext } from "@/lib/course-context";
import type { UserStats, Achievement, UserAchievement } from "@/types";
import {
    Flame,
    Trophy,
    Calendar,
    Target,
    Award,
    Star,
    Zap,
    BookOpen,
    Clock,
    Medal,
    Lock,
    CheckCircle2,
} from 'lucide-react';

// Generate last 365 days for streak calendar
function generateCalendarDays(): Date[] {
    const days: Date[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 364; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        days.push(date);
    }
    return days;
}

// Group days by week for calendar display
function groupByWeeks(days: Date[]): Date[][] {
    const weeks: Date[][] = [];
    let currentWeek: Date[] = [];
    
    // Fill in empty days at the start to align with Sunday
    const firstDayOfWeek = days[0].getDay();
    for (let i = 0; i < firstDayOfWeek; i++) {
        currentWeek.push(new Date(0)); // placeholder
    }
    
    for (const day of days) {
        currentWeek.push(day);
        if (currentWeek.length === 7) {
            weeks.push(currentWeek);
            currentWeek = [];
        }
    }
    
    // Add remaining days
    if (currentWeek.length > 0) {
        weeks.push(currentWeek);
    }
    
    return weeks;
}

// Mock activity data - in real app this would come from Firebase
function generateMockActivity(currentStreak: number): Map<string, number> {
    const activity = new Map<string, number>();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Generate activity based on current streak (recent days active)
    for (let i = 0; i < currentStreak; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const key = date.toISOString().split('T')[0];
        activity.set(key, Math.floor(Math.random() * 4) + 1); // 1-4 activity level
    }
    
    // Add some random historical activity
    for (let i = currentStreak; i < 180; i++) {
        if (Math.random() > 0.4) { // 60% chance of activity
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const key = date.toISOString().split('T')[0];
            activity.set(key, Math.floor(Math.random() * 4) + 1);
        }
    }
    
    return activity;
}

// Achievement icon mapping
const achievementIcons: Record<string, React.ReactNode> = {
    streak: <Flame className="w-5 h-5" />,
    volume: <BookOpen className="w-5 h-5" />,
    speaking: <Zap className="w-5 h-5" />,
    chunks: <Target className="w-5 h-5" />,
    input: <Clock className="w-5 h-5" />,
};

export default function StreaksPage() {
    const { user } = useAuth();
    const { courseId, course } = useCourseContext();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<UserStats | null>(null);
    const [achievements, setAchievements] = useState<Achievement[]>([]);
    const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
    const [activity, setActivity] = useState<Map<string, number>>(new Map());

    const calendarDays = useMemo(() => generateCalendarDays(), []);
    const weeks = useMemo(() => groupByWeeks(calendarDays), [calendarDays]);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    useEffect(() => {
        const loadData = async () => {
            if (!user) return;

            try {
                setLoading(true);
                const [userStats, allAchievements, unlockedAchievements] = await Promise.all([
                    getUserStats(user.uid),
                    getAchievements(),
                    getUserAchievements(user.uid),
                ]);

                setStats(userStats);
                setAchievements(allAchievements);
                setUserAchievements(unlockedAchievements);
                
                // Generate mock activity based on streak
                const mockActivity = generateMockActivity(userStats?.currentStreak || 0);
                setActivity(mockActivity);
            } catch (error) {
                console.error('Error loading streak data:', error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [user]);

    const getActivityLevel = (date: Date): number => {
        if (date.getTime() === 0) return -1; // placeholder
        const key = date.toISOString().split('T')[0];
        return activity.get(key) || 0;
    };

    const getActivityColor = (level: number): string => {
        if (level === -1) return 'bg-transparent';
        if (level === 0) return 'bg-zinc-800/50';
        if (level === 1) return 'bg-[#00ff41]/20';
        if (level === 2) return 'bg-[#00ff41]/40';
        if (level === 3) return 'bg-[#00ff41]/60';
        return 'bg-[#00ff41]/80';
    };

    const isUnlocked = (achievementId: string): boolean => {
        return userAchievements.some(ua => ua.achievementId === achievementId);
    };

    const getUnlockDate = (achievementId: string): Date | null => {
        const ua = userAchievements.find(ua => ua.achievementId === achievementId);
        return ua?.unlockedAt || null;
    };

    // Calculate total active days
    const totalActiveDays = activity.size;

    if (loading) {
        return (
            <div className="space-y-8 font-mono">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-48 bg-zinc-800" />
                    <Skeleton className="h-4 w-64 bg-zinc-800" />
                </div>
                <div className="grid gap-4 md:grid-cols-4">
                    {[...Array(4)].map((_, i) => (
                        <Skeleton key={i} className="h-28 bg-zinc-800" />
                    ))}
                </div>
                <Skeleton className="h-64 bg-zinc-800" />
            </div>
        );
    }

    return (
        <div className="space-y-8 font-mono">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-[#00f3ff] flex items-center gap-2">
                    <Flame className="w-6 h-6" />
                    STREAK COMMAND
                </h1>
                <p className="text-zinc-500 text-sm mt-1">
                    {course?.flag} {course?.name} - Consistency is the key to mastery
                </p>
            </div>

            {/* Streak Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* Current Streak */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-lg ${stats?.currentStreak ? 'bg-[#ff0033]/20' : 'bg-zinc-800'}`}>
                                <Flame className={`w-6 h-6 ${stats?.currentStreak ? 'text-[#ff0033]' : 'text-zinc-600'}`} />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">{stats?.currentStreak || 0}</p>
                                <p className="text-xs text-zinc-500 uppercase">Current Streak</p>
                            </div>
                        </div>
                        {stats?.currentStreak && stats.currentStreak > 0 && (
                            <p className="text-xs text-[#00ff41] mt-3">
                                Keep it going, soldier!
                            </p>
                        )}
                    </CardContent>
                </Card>

                {/* Longest Streak */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-yellow-500/20 rounded-lg">
                                <Trophy className="w-6 h-6 text-yellow-400" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">{stats?.longestStreak || 0}</p>
                                <p className="text-xs text-zinc-500 uppercase">Longest Streak</p>
                            </div>
                        </div>
                        {stats?.longestStreak === stats?.currentStreak && stats?.currentStreak && stats.currentStreak > 0 && (
                            <p className="text-xs text-yellow-400 mt-3">
                                Personal record!
                            </p>
                        )}
                    </CardContent>
                </Card>

                {/* Total Active Days */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-[#00f3ff]/20 rounded-lg">
                                <Calendar className="w-6 h-6 text-[#00f3ff]" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">{totalActiveDays}</p>
                                <p className="text-xs text-zinc-500 uppercase">Active Days</p>
                            </div>
                        </div>
                        <p className="text-xs text-zinc-600 mt-3">
                            Last 365 days
                        </p>
                    </CardContent>
                </Card>

                {/* Achievements Unlocked */}
                <Card className="border-zinc-800 bg-zinc-900/30">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-[#00ff41]/20 rounded-lg">
                                <Award className="w-6 h-6 text-[#00ff41]" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">
                                    {userAchievements.length}/{achievements.length || '?'}
                                </p>
                                <p className="text-xs text-zinc-500 uppercase">Achievements</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Activity Calendar */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-[#00f3ff]" />
                        TRAINING ACTIVITY
                    </CardTitle>
                    <CardDescription className="text-zinc-500">
                        Your activity over the last year
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {/* Month labels */}
                    <div className="flex mb-2 text-xs text-zinc-600 ml-8">
                        {months.map((month, i) => (
                            <div key={month} className="flex-1 text-center">
                                {i % 2 === 0 ? month : ''}
                            </div>
                        ))}
                    </div>
                    
                    {/* Calendar grid */}
                    <div className="flex gap-1">
                        {/* Day labels */}
                        <div className="flex flex-col gap-1 text-xs text-zinc-600 pr-2">
                            <span className="h-3">S</span>
                            <span className="h-3">M</span>
                            <span className="h-3">T</span>
                            <span className="h-3">W</span>
                            <span className="h-3">T</span>
                            <span className="h-3">F</span>
                            <span className="h-3">S</span>
                        </div>
                        
                        {/* Activity squares */}
                        <div className="flex gap-[2px] overflow-x-auto">
                            {weeks.map((week, weekIndex) => (
                                <div key={weekIndex} className="flex flex-col gap-[2px]">
                                    {week.map((day, dayIndex) => {
                                        const level = getActivityLevel(day);
                                        const isPlaceholder = level === -1;
                                        return (
                                            <div
                                                key={dayIndex}
                                                className={`w-3 h-3 rounded-sm ${getActivityColor(level)} ${!isPlaceholder ? 'hover:ring-1 hover:ring-white/30 cursor-pointer' : ''}`}
                                                title={!isPlaceholder ? `${day.toDateString()}: ${level > 0 ? 'Active' : 'No activity'}` : ''}
                                            />
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Legend */}
                    <div className="flex items-center gap-2 mt-4 text-xs text-zinc-500">
                        <span>Less</span>
                        <div className="flex gap-1">
                            <div className="w-3 h-3 rounded-sm bg-zinc-800/50" />
                            <div className="w-3 h-3 rounded-sm bg-[#00ff41]/20" />
                            <div className="w-3 h-3 rounded-sm bg-[#00ff41]/40" />
                            <div className="w-3 h-3 rounded-sm bg-[#00ff41]/60" />
                            <div className="w-3 h-3 rounded-sm bg-[#00ff41]/80" />
                        </div>
                        <span>More</span>
                    </div>
                </CardContent>
            </Card>

            {/* Achievements Section */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Medal className="w-5 h-5 text-yellow-400" />
                        COMBAT DECORATIONS
                    </CardTitle>
                    <CardDescription className="text-zinc-500">
                        Earn achievements through consistent training
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {achievements.length === 0 ? (
                        <div className="text-center py-8">
                            <Trophy className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
                            <p className="text-zinc-500">Achievements system coming soon</p>
                            <p className="text-zinc-600 text-sm mt-1">Keep training to unlock rewards</p>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {achievements.map((achievement) => {
                                const unlocked = isUnlocked(achievement.id);
                                const unlockDate = getUnlockDate(achievement.id);
                                
                                return (
                                    <div
                                        key={achievement.id}
                                        className={`p-4 rounded-lg border ${
                                            unlocked 
                                                ? 'border-[#00ff41]/30 bg-[#00ff41]/5' 
                                                : 'border-zinc-800 bg-zinc-900/50 opacity-60'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`p-2 rounded-lg ${
                                                unlocked 
                                                    ? 'bg-[#00ff41]/20 text-[#00ff41]' 
                                                    : 'bg-zinc-800 text-zinc-600'
                                            }`}>
                                                {unlocked ? (
                                                    achievementIcons[achievement.category] || <Star className="w-5 h-5" />
                                                ) : (
                                                    <Lock className="w-5 h-5" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <h3 className={`font-bold text-sm truncate ${unlocked ? 'text-white' : 'text-zinc-500'}`}>
                                                        {achievement.title}
                                                    </h3>
                                                    {unlocked && (
                                                        <CheckCircle2 className="w-4 h-4 text-[#00ff41] flex-shrink-0" />
                                                    )}
                                                </div>
                                                <p className="text-xs text-zinc-500 mt-1">
                                                    {achievement.description}
                                                </p>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <Badge 
                                                        variant="outline" 
                                                        className={`text-xs ${
                                                            unlocked 
                                                                ? 'border-[#00ff41]/30 text-[#00ff41]' 
                                                                : 'border-zinc-700 text-zinc-600'
                                                        }`}
                                                    >
                                                        +{achievement.points} XP
                                                    </Badge>
                                                    {unlocked && unlockDate && (
                                                        <span className="text-xs text-zinc-600">
                                                            {unlockDate.toLocaleDateString()}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Default achievements if none in DB */}
                    {achievements.length === 0 && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-6">
                            {[
                                { title: 'First Blood', desc: 'Complete your first lesson', icon: <Star className="w-5 h-5" />, points: 10 },
                                { title: '7-Day Warrior', desc: 'Maintain a 7-day streak', icon: <Flame className="w-5 h-5" />, points: 50 },
                                { title: '30-Day Commando', desc: 'Maintain a 30-day streak', icon: <Flame className="w-5 h-5" />, points: 200 },
                                { title: 'Chunk Master', desc: 'Memorize 100 chunks', icon: <Target className="w-5 h-5" />, points: 100 },
                                { title: 'Input Machine', desc: 'Log 10 hours of input', icon: <Clock className="w-5 h-5" />, points: 75 },
                                { title: 'Volume Victor', desc: 'Complete Volume 1', icon: <BookOpen className="w-5 h-5" />, points: 500 },
                            ].map((ach, i) => (
                                <div
                                    key={i}
                                    className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/50 opacity-60"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 rounded-lg bg-zinc-800 text-zinc-600">
                                            <Lock className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-sm text-zinc-500">
                                                {ach.title}
                                            </h3>
                                            <p className="text-xs text-zinc-600 mt-1">
                                                {ach.desc}
                                            </p>
                                            <Badge 
                                                variant="outline" 
                                                className="text-xs border-zinc-700 text-zinc-600 mt-2"
                                            >
                                                +{ach.points} XP
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Streak Tips */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Target className="w-5 h-5 text-[#00f3ff]" />
                        STREAK PROTOCOL
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="p-4 bg-zinc-800/30 rounded-lg border border-zinc-800">
                            <h4 className="text-[#00f3ff] font-bold text-sm mb-2">MAINTAIN</h4>
                            <p className="text-zinc-400 text-xs">
                                Complete at least one activity daily to maintain your streak. Even 5 minutes counts!
                            </p>
                        </div>
                        <div className="p-4 bg-zinc-800/30 rounded-lg border border-zinc-800">
                            <h4 className="text-[#00ff41] font-bold text-sm mb-2">EXTEND</h4>
                            <p className="text-zinc-400 text-xs">
                                Longer streaks unlock special achievements and bonus XP multipliers.
                            </p>
                        </div>
                        <div className="p-4 bg-zinc-800/30 rounded-lg border border-zinc-800">
                            <h4 className="text-[#ff0033] font-bold text-sm mb-2">RECOVER</h4>
                            <p className="text-zinc-400 text-xs">
                                Missed a day? Don&apos;t give up! Start a new streak and aim to beat your record.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
