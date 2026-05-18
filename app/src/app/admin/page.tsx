'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
    BookOpen,
    Zap,
    HelpCircle,
    Image,
    Link as LinkIcon,
    Users,
    TrendingUp,
    Clock,
    AlertCircle,
    CheckCircle2,
    FileEdit,
    Plus,
    RefreshCw,
    MessageSquare,
    Megaphone,
    Settings,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { getAdminStats, getAdminActivityLog, getDashboardCurriculumSummary, notificationsCollection } from '@/lib/firebase/admin';
import type { AdminActivityLog } from '@/types';
import type { DashboardCurriculumSummary } from '@/lib/firebase/admin';
import { useAuth } from '@/lib/firebase/auth';
import { useAdminCourseStore } from "@/stores/admin-course-store";
import { getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip as RechartsTooltip,
    XAxis,
    YAxis,
} from 'recharts';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
interface AdminStats {
    totalUsers: number;
    totalVolumes: number;
    totalChapters: number;
    totalLessons: number;
    totalDrills: number;
    totalQuizzes: number;
    totalMedia: number;
    totalResources: number;
    publishedVolumes: number;
    draftVolumes: number;
}
const statCards = [
    { key: 'totalUsers', label: 'Users', icon: Users, href: '/admin/users', color: 'text-blue-400' },
    { key: 'totalVolumes', label: 'Volumes', icon: BookOpen, href: '/admin/curriculum', color: 'text-terminal-cyan' },
    { key: 'totalChapters', label: 'Chapters', icon: BookOpen, href: '/admin/curriculum', color: 'text-terminal-cyan' },
    { key: 'totalLessons', label: 'Lessons', icon: FileEdit, href: '/admin/curriculum', color: 'text-terminal-cyan' },
    { key: 'totalDrills', label: 'Drills', icon: Zap, href: '/admin/drills', color: 'text-yellow-400' },
    { key: 'totalQuizzes', label: 'Quizzes', icon: HelpCircle, href: '/admin/quizzes', color: 'text-purple-400' },
    { key: 'totalMedia', label: 'Media Assets', icon: Image, href: '/admin/media', color: 'text-green-400' },
    { key: 'totalResources', label: 'Resources', icon: LinkIcon, href: '/admin/resources', color: 'text-orange-400' },
];
const quickActions = [
    { label: 'New Volume', href: '/admin/curriculum?action=new-volume', icon: Plus },
    { label: 'New Drill', href: '/admin/drills?action=new', icon: Plus },
    { label: 'New Quiz', href: '/admin/quizzes?action=new', icon: Plus },
    { label: 'Upload Media', href: '/admin/media?action=upload', icon: Plus },
];
function formatTimeAgo(date: Date | { toDate?: () => Date; seconds?: number }): string {
    // Handle Firestore Timestamp objects
    let jsDate: Date;
    if (date && typeof date === 'object' && 'toDate' in date && typeof date.toDate === 'function') {
        jsDate = date.toDate();
    } else if (date && typeof date === 'object' && 'seconds' in date && typeof date.seconds === 'number') {
        jsDate = new Date(date.seconds * 1000);
    } else if (date instanceof Date) {
        jsDate = date;
    } else {
        return 'Unknown';
    }
    const now = new Date();
    const diff = now.getTime() - jsDate.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}

function getActionColor(action: AdminActivityLog['action']): string {
    switch (action) {
        case 'create':
            return 'text-terminal-green';
        case 'update':
            return 'text-terminal-cyan';
        case 'delete':
            return 'text-terminal-red';
        case 'publish':
            return 'text-green-400';
        case 'archive':
            return 'text-yellow-400';
        default:
            return 'text-muted-foreground';
    }
}

export default function AdminDashboard() {
    const { user, appUser } = useAuth();
    const { selectedCourseId } = useAdminCourseStore();
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [statsError, setStatsError] = useState<string | null>(null);
    const [activity, setActivity] = useState<AdminActivityLog[]>([]);
    const [activityError, setActivityError] = useState<string | null>(null);
    const [curriculum, setCurriculum] = useState<DashboardCurriculumSummary | null>(null);
    const [curriculumError, setCurriculumError] = useState<string | null>(null);
    const [commsError, setCommsError] = useState<string | null>(null);
    const [comms, setComms] = useState<{
        messages7d: number;
        broadcasts7d: number;
        unreadForAdmin: number;
    } | null>(null);
    const [loading, setLoading] = useState(true);
    const [curriculumMetric, setCurriculumMetric] = useState<'chapters' | 'lessons' | 'drills' | 'quizzes'>('lessons');

    const loadData = useCallback(async () => {
        setLoading(true);
        setStatsError(null);
        setActivityError(null);
        setCurriculumError(null);
        setCommsError(null);
        try {
            const targetId = appUser?.id || user?.uid;
            const commsPromise = targetId
                ? (async () => {
                    const now = Date.now();
                    const since = new Date(now - 7 * 24 * 60 * 60 * 1000);

                    const latestGlobalQuery = query(
                        notificationsCollection,
                        where('targetUserId', '==', 'global'),
                        orderBy('createdAt', 'desc'),
                        limit(300),
                    );

                    const latestPersonalQuery = query(
                        notificationsCollection,
                        where('targetUserId', '==', targetId),
                        orderBy('createdAt', 'desc'),
                        limit(300),
                    );

                    const latestAllQuery = query(
                        notificationsCollection,
                        orderBy('createdAt', 'desc'),
                        limit(500),
                    );

                    const [globalSnap, personalSnap, allSnap] = await Promise.all([
                        getDocs(latestGlobalQuery),
                        getDocs(latestPersonalQuery),
                        getDocs(latestAllQuery),
                    ]);

                    const mapDoc = (doc: any) => ({
                        ...doc.data(),
                        id: doc.id,
                        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
                    });

                    const globalItems = globalSnap.docs.map(mapDoc);
                    const personalItems = personalSnap.docs.map(mapDoc);
                    const merged = new Map<string, any>();
                    for (const n of [...globalItems, ...personalItems]) merged.set(n.id, n);
                    const unreadForAdmin = [...merged.values()].filter((n) => !n.read).length;

                    const allItems = allSnap.docs.map(mapDoc);
                    const sentLast7d = allItems.filter(
                        (n) => n.createdBy === targetId && n.createdAt >= since,
                    );
                    const broadcasts = new Set<string>();
                    for (const n of sentLast7d) broadcasts.add(n.broadcastId || n.id);

                    return {
                        messages7d: sentLast7d.length,
                        broadcasts7d: broadcasts.size,
                        unreadForAdmin,
                    };
                })()
                : Promise.resolve(null);
            const [statsResult, activityResult, curriculumResult, commsResult] = await Promise.allSettled([
                getAdminStats(selectedCourseId || undefined),
                getAdminActivityLog(300),
                getDashboardCurriculumSummary(selectedCourseId || undefined),
                commsPromise,
            ]);
            if (statsResult.status === 'fulfilled') {
                setStats(statsResult.value);
                setStatsError(null);
            } else {
                setStats(null);
                setStatsError(statsResult.reason instanceof Error ? statsResult.reason.message : String(statsResult.reason));
            }
            if (activityResult.status === 'fulfilled') {
                setActivity(activityResult.value);
                setActivityError(null);
            } else {
                setActivity([]);
                setActivityError(activityResult.reason instanceof Error ? activityResult.reason.message : String(activityResult.reason));
            }
            if (curriculumResult.status === 'fulfilled') {
                setCurriculum(curriculumResult.value);
                setCurriculumError(null);
            } else {
                setCurriculum(null);
                setCurriculumError(curriculumResult.reason instanceof Error ? curriculumResult.reason.message : String(curriculumResult.reason));
            }
            if (commsResult.status === 'fulfilled') {
                setComms(commsResult.value);
                setCommsError(null);
            } else {
                setComms(null);
                setCommsError(commsResult.reason instanceof Error ? commsResult.reason.message : String(commsResult.reason));
            }
        } finally {
            setLoading(false);
        }
    }, [appUser?.id, user?.uid, selectedCourseId]);

    const activitySeries = useMemo(() => {
        const days = 14;
        const end = new Date();
        end.setHours(0, 0, 0, 0);
        const buckets = new Map<string, number>();
        for (let i = days - 1; i >= 0; i--) {
            const d = new Date(end);
            d.setDate(end.getDate() - i);
            const key = d.toISOString().slice(0, 10);
            buckets.set(key, 0);
        }
        for (const log of activity) {
            const ts = (log.timestamp as any)?.toDate?.() || (log.timestamp as any);
            const d = ts instanceof Date ? ts : new Date(ts);

            // Check if date is valid before processing
            if (isNaN(d.getTime())) continue;

            d.setHours(0, 0, 0, 0);
            try {
                const key = d.toISOString().slice(0, 10);
                if (buckets.has(key)) buckets.set(key, (buckets.get(key) || 0) + 1);
            } catch (e) {
                console.warn('Skipping invalid date in activity log:', log.id, ts);
            }
        }
        return [...buckets.entries()].map(([date, count]) => ({
            date: date.slice(5),
            count,
        }));
    }, [activity]);

    const curriculumSeries = useMemo(() => {
        const volumes = curriculum?.volumes ?? [];
        return volumes.map((v) => {
            const status =
                curriculumMetric === 'chapters'
                    ? v.chaptersByStatus
                    : curriculumMetric === 'lessons'
                        ? v.lessonsByStatus
                        : curriculumMetric === 'drills'
                            ? v.drillsByStatus
                            : v.quizzesByStatus;
            return {
                name: `V${v.volume.volumeNumber}`,
                published: status.published || 0,
                draft: status.draft || 0,
                archived: status.archived || 0,
            };
        });
    }, [curriculum, curriculumMetric]);
    useEffect(() => {
        loadData();
    }, [loadData]);
    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan">
                        COMMAND CENTER
                    </h1>
                    <p className="font-mono text-xs sm:text-sm text-muted-foreground">
                        Manage all content and users from here
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono text-terminal-green text-xs">
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                        SYSTEM ONLINE
                    </Badge>
                    <Button
                        variant="outline"
                        size="sm"
                        className="font-mono text-xs"
                        onClick={loadData}
                        disabled={loading}
                    >
                        <RefreshCw className="mr-2 h-3 w-3" />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Quick Actions - REMOVED */}


            {/* Stats Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {statCards.map((card) => (
                    <Link key={card.key} href={card.href}>
                        <Card className="bg-zinc-950 border-zinc-900 transition-colors hover:border-terminal-cyan/50">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="font-mono text-xs text-zinc-500">
                                    {card.label.toUpperCase()}
                                </CardTitle>
                                <card.icon className={`h-4 w-4 ${card.color}`} />
                            </CardHeader>
                            <CardContent>
                                {loading ? (
                                    <Skeleton className="h-8 w-16 bg-zinc-900" />
                                ) : statsError ? (
                                    <p className="font-mono text-2xl font-bold text-zinc-600">--</p>
                                ) : (
                                    <p className="font-mono text-2xl font-bold text-zinc-100">
                                        {stats?.[card.key as keyof AdminStats] ?? 0}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Link href="/admin/users?action=new">
                    <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2 border-zinc-800 hover:bg-zinc-900 hover:text-white">
                        <Users className="h-5 w-5 text-terminal-cyan" />
                        <span className="font-mono text-xs">Add User</span>
                    </Button>
                </Link>
                <Link href="/admin/curriculum?action=new-volume">
                    <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2 border-zinc-800 hover:bg-zinc-900 hover:text-white">
                        <Plus className="h-5 w-5 text-terminal-green" />
                        <span className="font-mono text-xs">New Volume</span>
                    </Button>
                </Link>
                <Link href="/admin/comms?action=new">
                    <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2 border-zinc-800 hover:bg-zinc-900 hover:text-white">
                        <Megaphone className="h-5 w-5 text-yellow-400" />
                        <span className="font-mono text-xs">Broadcast</span>
                    </Button>
                </Link>
                <Link href="/admin/settings">
                    <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2 border-zinc-800 hover:bg-zinc-900 hover:text-white">
                        <Settings className="h-5 w-5 text-zinc-400" />
                        <span className="font-mono text-xs">Settings</span>
                    </Button>
                </Link>
            </div>

            {/* Content Health */}
            <Card className="border-terminal-red/20 bg-terminal-red/10 rounded-xl">
                <CardHeader className="pb-4">
                    <CardTitle className="font-mono text-sm text-terminal-red tracking-wider uppercase font-bold">Content Health</CardTitle>
                    <CardDescription className="font-mono text-xs text-zinc-400">
                        Detect unassigned content that will not appear in the curriculum
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex items-center justify-between rounded-lg border border-terminal-red/20 bg-zinc-950/50 px-4 py-4 shadow-sm transition-all hover:bg-zinc-950/80">
                            <div className="flex items-center gap-3">
                                <AlertCircle className="h-5 w-5 text-terminal-red shrink-0" />
                                <span className="font-mono text-sm font-bold text-zinc-100">Unassigned Drills</span>
                            </div>
                            {loading ? (
                                <Skeleton className="h-6 w-10 bg-zinc-900" />
                            ) : (
                                <Badge variant="outline" className="font-mono bg-zinc-900/80 text-terminal-cyan border-terminal-cyan/30 px-2.5 py-0.5 text-xs">
                                    {curriculum?.unassigned.drills ?? 0}
                                </Badge>
                            )}
                        </div>
                        <div className="flex items-center justify-between rounded-lg border border-terminal-red/20 bg-zinc-950/50 px-4 py-4 shadow-sm transition-all hover:bg-zinc-950/80">
                            <div className="flex items-center gap-3">
                                <AlertCircle className="h-5 w-5 text-terminal-red shrink-0" />
                                <span className="font-mono text-sm font-bold text-zinc-100">Unassigned Quizzes</span>
                            </div>
                            {loading ? (
                                <Skeleton className="h-6 w-10 bg-zinc-900" />
                            ) : (
                                <Badge variant="outline" className="font-mono bg-zinc-900/80 text-terminal-cyan border-terminal-cyan/30 px-2.5 py-0.5 text-xs">
                                    {curriculum?.unassigned.quizzes ?? 0}
                                </Badge>
                            )}
                        </div>
                    </div>

                    {!loading && ((curriculum?.unassigned.drills ?? 0) > 0 || (curriculum?.unassigned.quizzes ?? 0) > 0) && (
                        <div className="grid gap-3 sm:grid-cols-2 pt-2">
                            <Link href="/admin/curriculum">
                                <Button variant="outline" size="sm" className="w-full font-mono text-xs border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white h-9 rounded-md transition-all">
                                    Review in Curriculum
                                </Button>
                            </Link>
                            <Link href="/admin/curriculum">
                                <Button variant="ghost" size="sm" className="w-full font-mono text-xs text-zinc-400 hover:text-white h-9 rounded-md hover:bg-zinc-900 transition-all">
                                    Open Curriculum
                                </Button>
                            </Link>
                        </div>
                    )}
                    {!loading && (curriculum?.unassigned.drills ?? 0) === 0 && (curriculum?.unassigned.quizzes ?? 0) === 0 && (
                        <p className="font-mono text-xs text-zinc-500 pl-1">
                            No unassigned drills or quizzes detected.
                        </p>
                    )}
                </CardContent>
            </Card>
            {/* Volume Overview Cards */}
            <div>
                <h2 className="mb-4 font-mono text-sm font-bold text-zinc-400 tracking-wider uppercase">
                    Curriculum Overview
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {loading ? (
                        [...Array(6)].map((_, i) => (
                            <Card key={i} className="bg-zinc-950 border-zinc-900 rounded-xl">
                                <CardHeader className="pb-2">
                                    <Skeleton className="h-5 w-40 bg-zinc-900" />
                                    <Skeleton className="h-4 w-56 bg-zinc-900" />
                                </CardHeader>
                                <CardContent>
                                    <Skeleton className="h-8 w-full bg-zinc-900" />
                                </CardContent>
                            </Card>
                        ))
                    ) : curriculum?.volumes?.length ? (
                        curriculum.volumes.map(({ volume, chaptersTotal, lessonsTotal, drillsTotal, quizzesTotal }) => (
                            <Card key={volume.id} className="bg-zinc-950 border-zinc-900 transition-all hover:border-terminal-cyan/30 hover:shadow-[0_0_15px_-5px_rgba(0,243,255,0.1)] flex flex-col rounded-xl overflow-hidden group">
                                <CardHeader className="pb-3 relative">
                                    <div className="absolute top-0 right-0 p-3">
                                        <Badge variant="outline" className="font-mono text-[10px] shrink-0 border-zinc-900 text-zinc-500 bg-zinc-900/50">
                                            {volume.cefrLevelStart}→{volume.cefrLevelEnd}
                                        </Badge>
                                    </div>
                                    <div className="pr-12">
                                        <CardTitle className="font-mono text-sm font-bold text-zinc-100 leading-tight mb-1 group-hover:text-terminal-cyan transition-colors">
                                            VOLUME {volume.volumeNumber} — {volume.title}
                                        </CardTitle>
                                        <div className="h-px w-4 bg-zinc-900 my-2" />
                                    </div>
                                    <CardDescription className="font-mono text-xs text-zinc-500 line-clamp-3 min-h-[3em]">
                                        {volume.description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4 flex-1 flex flex-col justify-end">
                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant="secondary" className="font-mono text-[10px] bg-zinc-900 text-terminal-cyan border border-terminal-cyan/20 px-2 rounded-full">
                                            Chapters: {chaptersTotal}
                                        </Badge>
                                        <Badge variant="secondary" className="font-mono text-[10px] bg-zinc-900 text-terminal-cyan border border-terminal-cyan/20 px-2 rounded-full">
                                            Lessons: {lessonsTotal}
                                        </Badge>
                                        <Badge variant="secondary" className="font-mono text-[10px] bg-zinc-900 text-terminal-cyan border border-terminal-cyan/20 px-2 rounded-full">
                                            Drills: {drillsTotal}
                                        </Badge>
                                        <Badge variant="secondary" className="font-mono text-[10px] bg-zinc-900 text-terminal-cyan border border-terminal-cyan/20 px-2 rounded-full">
                                            Quizzes: {quizzesTotal}
                                        </Badge>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 mt-auto pt-2">
                                        <Link href={`/admin/curriculum?volume=${volume.volumeNumber}`}>
                                            <Button variant="outline" size="sm" className="w-full font-mono text-xs border-zinc-900 bg-zinc-900/50 text-zinc-300 hover:bg-zinc-950 hover:text-white hover:border-zinc-700 h-8 rounded-full">
                                                Manage Content
                                            </Button>
                                        </Link>
                                        <Link href="/admin/curriculum">
                                            <Button variant="ghost" size="sm" className="w-full font-mono text-xs border border-zinc-900 bg-zinc-900/50 text-zinc-400 hover:text-white hover:bg-zinc-950 hover:border-zinc-700 h-8 rounded-full">
                                                Open Curriculum
                                            </Button>
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <Card className="lg:col-span-3 bg-zinc-950 border-zinc-900 rounded-xl">
                            <CardHeader>
                                <CardTitle className="font-mono text-sm text-zinc-100">No volumes found</CardTitle>
                                <CardDescription className="font-mono text-xs text-zinc-400">
                                    {curriculumError ? `Failed to load curriculum: ${curriculumError}` : 'Create your first volume to start building the curriculum.'}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Link href="/admin/curriculum?action=new-volume">
                                    <Button variant="outline" size="sm" className="font-mono text-xs border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white rounded-full">
                                        <Plus className="mr-2 h-4 w-4" />
                                        New Volume
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
