// ============================================
// COURSE DASHBOARD PAGE
// Main dashboard for a specific course
// ============================================

'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SystemTypewriter } from "@/components/ui/system-typewriter";
import { useAuth } from "@/lib/firebase/auth";
import { useCourseContext } from "@/lib/course-context";
import {
    getPublishedVolumes,
    getVolumeChapters,
    getChapterLessons,
} from "@/lib/firebase/content";
import { getUserStats, getTotalInputHours, getUserProgress } from "@/lib/firebase/progress";
import type { Volume, Chapter, Lesson, UserStats } from "@/types";
import {
    BookOpen,
    Zap,
    Target,
    Flame,
    Activity,
    Shield,
} from 'lucide-react';

// Import dashboard sections
import { MissionCard } from './_components/mission-card';
import { StatsCard } from './_components/stats-card';
import { QuickActions } from './_components/quick-actions';

export default function CourseDashboardPage() {
    const { user, appUser } = useAuth();
    const { courseId, course } = useCourseContext();
    const router = useRouter();

    // Boot sequence
    const [bootStep, setBootStep] = useState(0);
    const advanceBoot = () => setBootStep(prev => prev + 1);

    // Data state
    const [loading, setLoading] = useState(true);
    const [currentMission, setCurrentMission] = useState<{
        volume: Volume | null;
        chapter: Chapter | null;
        lesson: Lesson | null;
    }>({ volume: null, chapter: null, lesson: null });

    const [stats, setStats] = useState<UserStats | null>(null);
    const [inputHours, setInputHours] = useState({ listening: 0, reading: 0, total: 0 });

    // Load dashboard data
    useEffect(() => {
        const loadDashboard = async () => {
            if (!user || !appUser) return;

            try {
                setLoading(true);

                // 1. Load Stats
                const [userStats, totalInput, progress] = await Promise.all([
                    getUserStats(user.uid),
                    getTotalInputHours(user.uid),
                    getUserProgress(user.uid)
                ]);

                setStats(userStats);
                setInputHours(totalInput);

                // 2. Determine Current Mission (filter by courseId in future)
                const volumes = await getPublishedVolumes(courseId);

                const currentVolNum = appUser.currentVolume || 1;
                const targetVolume = volumes.find(v => v.volumeNumber === currentVolNum) || volumes[0];

                if (targetVolume) {
                    const chapters = await getVolumeChapters(targetVolume.id);
                    const currentChapNum = appUser.currentChapter || 1;
                    const targetChapter = chapters.find(c => c.chapterNumber === currentChapNum) || chapters[0];
                    let targetLesson: Lesson | null = null;

                    if (targetChapter) {
                        const lessons = await getChapterLessons(targetChapter.id);
                        const completedLessonIds = new Set(progress.map(p => p.lessonId));
                        targetLesson = lessons.find(l => !completedLessonIds.has(l.id)) || lessons[lessons.length - 1];
                    }

                    setCurrentMission({
                        volume: targetVolume,
                        chapter: targetChapter,
                        lesson: targetLesson
                    });
                }

            } catch (error) {
                console.error('Error loading dashboard:', error);
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, [user, appUser]);

    const navigateToMission = (mode: 'acquire' | 'forge' | 'perform') => {
        if (currentMission.lesson) {
            router.push(`/${courseId}/lesson/${currentMission.lesson.id}?mode=${mode}`);
        } else {
            router.push(`/${courseId}/curriculum`);
        }
    };

    const courseName = course?.name?.toUpperCase() || courseId.toUpperCase();
    const isCommander = (appUser?.role as string) === 'COMMANDER';

    return (
        <div className="space-y-8 font-mono max-w-6xl mx-auto pb-16">
            {/* Commander Quick Access Banner */}
            {isCommander && (
                <div className="flex items-center justify-between p-3 border border-[#00f3ff]/30 bg-[#00f3ff]/5 rounded-lg">
                    <div className="flex items-center gap-3">
                        <Shield className="h-5 w-5 text-[#00f3ff]" />
                        <span className="text-sm text-[#00f3ff]">
                            Acceso Commander disponible
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link href="/">
                            <Button variant="ghost" size="sm" className="text-xs text-zinc-400 hover:text-white">
                                Selección de Cursos
                            </Button>
                        </Link>
                        <Link href="/admin">
                            <Button size="sm" className="text-xs bg-[#00f3ff] text-black hover:bg-[#00f3ff]/80">
                                <Shield className="mr-1 h-3 w-3" />
                                Admin Panel
                            </Button>
                        </Link>
                    </div>
                </div>
            )}

            {/* System Boot Header */}
            <div className="space-y-1 text-sm md:text-base border-b border-zinc-800 pb-6 mb-8">
                <div className="text-[#00f3ff]">
                    <SystemTypewriter
                        text={`> BIENVENIDO, ${(appUser?.role as string) === 'COMMANDER' ? 'COMANDANTE' : 'RECLUTA'} ${appUser?.displayName?.toUpperCase() || 'UNKNOWN'}.`}
                        speed={30}
                        onComplete={advanceBoot}
                        showCursor={bootStep === 0}
                    />
                </div>

                {bootStep >= 1 && (
                    <div className="text-white">
                        <SystemTypewriter
                            text={`> CURSO ACTIVO: ${courseName}.`}
                            speed={30}
                            delay={300}
                            onComplete={advanceBoot}
                            showCursor={bootStep === 1}
                        />
                    </div>
                )}

                {bootStep >= 2 && (
                    <div className="text-[#00f3ff] font-bold mt-4">
                        <SystemTypewriter
                            text="> MISIÓN ACTUAL: CARGADA."
                            speed={40}
                            delay={500}
                            onComplete={advanceBoot}
                            showCursor={true}
                        />
                    </div>
                )}
            </div>

            {/* Main Dashboard Grid */}
            <div className={`grid grid-cols-1 lg:grid-cols-3 gap-8 transition-opacity duration-1000 ${bootStep >= 2 ? 'opacity-100' : 'opacity-20 pointer-events-none'}`}>

                {/* Left Column: Mission & Modes (2/3 width) */}
                <div className="lg:col-span-2 space-y-8">
                    <MissionCard
                        mission={currentMission}
                        loading={loading}
                        onNavigate={navigateToMission}
                        courseId={courseId}
                    />
                    <QuickActions courseId={courseId} />
                </div>

                {/* Right Column: Stats & Profile (1/3 width) */}
                <div className="space-y-8">
                    <StatsCard
                        appUser={appUser}
                        stats={stats}
                        inputHours={inputHours}
                    />
                </div>
            </div>
        </div>
    );
}
