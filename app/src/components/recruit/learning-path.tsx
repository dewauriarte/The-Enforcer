'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/firebase/auth';
import { useCourseContext } from '@/lib/course-context';
import { getVolumes, getChapters, getLessons } from '@/lib/firebase/admin';
import { getUserProgress } from '@/lib/firebase/progress';
import { LessonNode, ChapterDivider, VolumeHeader, NodeState, ModeProgress } from './lesson-node';
import { Skeleton } from '@/components/ui/skeleton';
import type { Volume, Chapter, Lesson, UserProgress } from '@/types';

// ============================================
// TYPES
// ============================================

interface PathLesson {
    id: string;
    title: string;
    lessonNumber: number;
    chapterId: string;
    volumeId: string;
    state: NodeState;
    modeProgress: ModeProgress;
}

interface PathChapter {
    id: string;
    title: string;
    chapterNumber: number;
    volumeId: string;
    lessons: PathLesson[];
    isCompleted: boolean;
    completedCount: number;
    totalCount: number;
}

interface PathVolume {
    id: string;
    title: string;
    volumeNumber: number;
    cefrStart: string;
    cefrEnd: string;
    chapters: PathChapter[];
    isCompleted: boolean;
    completedLessons: number;
    totalLessons: number;
}

interface LearningPathProps {
    className?: string;
}

// ============================================
// BATCH DATA LOADER
// ============================================

async function loadPathData(
    courseId: string,
    userId: string
): Promise<{ volumes: PathVolume[]; currentLessonId: string | null }> {
    // 3 parallel queries instead of N+1 sequential ones
    const [allVolumes, allChapters, allLessons, allProgress] = await Promise.all([
        getVolumes('published', courseId),
        getChapters(undefined, 'published', courseId),
        getLessons(undefined, undefined, 'published', courseId),
        getUserProgress(userId),
    ]);

    // Index progress by lessonId for O(1) lookup
    const progressByLesson = new Map<string, UserProgress>();
    for (const p of allProgress) {
        if (p.lessonId) {
            progressByLesson.set(p.lessonId, p);
        }
    }

    // Index chapters by volumeId
    const chaptersByVolume = new Map<string, Chapter[]>();
    for (const ch of allChapters) {
        const list = chaptersByVolume.get(ch.volumeId) || [];
        list.push(ch);
        chaptersByVolume.set(ch.volumeId, list);
    }

    // Index lessons by chapterId
    const lessonsByChapter = new Map<string, Lesson[]>();
    for (const l of allLessons) {
        const list = lessonsByChapter.get(l.chapterId) || [];
        list.push(l);
        lessonsByChapter.set(l.chapterId, list);
    }

    // Build hierarchical structure
    let currentLessonId: string | null = null;
    let foundCurrent = false;

    const sortedVolumes = [...allVolumes].sort(
        (a, b) => (a.order || a.volumeNumber) - (b.order || b.volumeNumber)
    );

    const pathVolumes: PathVolume[] = sortedVolumes.map(volume => {
        const volumeChapters = (chaptersByVolume.get(volume.id) || [])
            .sort((a, b) => (a.order || a.chapterNumber) - (b.order || b.chapterNumber));

        let volumeCompletedLessons = 0;
        let volumeTotalLessons = 0;

        const pathChapters: PathChapter[] = volumeChapters.map(chapter => {
            const chapterLessons = (lessonsByChapter.get(chapter.id) || [])
                .sort((a, b) => (a.order || a.lessonNumber) - (b.order || b.lessonNumber));

            let chapterCompletedCount = 0;

            const pathLessons: PathLesson[] = chapterLessons.map((lesson, idx) => {
                const progress = progressByLesson.get(lesson.id);

                const modeProgress: ModeProgress = {
                    acquire: progress?.acquireCompleted || false,
                    forge: progress?.forgeCompleted || false,
                    perform: progress?.performCompleted || false,
                };

                const isComplete = modeProgress.acquire && modeProgress.forge && modeProgress.perform;
                if (isComplete) chapterCompletedCount++;

                // Determine state
                let state: NodeState;
                if (isComplete) {
                    state = 'completed';
                } else if (!foundCurrent) {
                    state = 'current';
                    currentLessonId = lesson.id;
                    foundCurrent = true;
                } else {
                    state = 'locked';
                }

                return {
                    id: lesson.id,
                    title: lesson.title,
                    lessonNumber: lesson.lessonNumber,
                    chapterId: chapter.id,
                    volumeId: volume.id,
                    state,
                    modeProgress,
                };
            });

            // Second pass: unlock lesson after a completed one
            for (let i = 1; i < pathLessons.length; i++) {
                if (pathLessons[i].state === 'locked' && pathLessons[i - 1].state === 'completed') {
                    pathLessons[i].state = 'unlocked';
                }
            }

            volumeCompletedLessons += chapterCompletedCount;
            volumeTotalLessons += chapterLessons.length;

            return {
                id: chapter.id,
                title: chapter.title,
                chapterNumber: chapter.chapterNumber,
                volumeId: volume.id,
                lessons: pathLessons,
                isCompleted: chapterCompletedCount === chapterLessons.length && chapterLessons.length > 0,
                completedCount: chapterCompletedCount,
                totalCount: chapterLessons.length,
            };
        });

        return {
            id: volume.id,
            title: volume.title,
            volumeNumber: volume.volumeNumber || volume.order,
            cefrStart: volume.cefrLevelStart,
            cefrEnd: volume.cefrLevelEnd,
            chapters: pathChapters,
            isCompleted: volumeCompletedLessons === volumeTotalLessons && volumeTotalLessons > 0,
            completedLessons: volumeCompletedLessons,
            totalLessons: volumeTotalLessons,
        };
    });

    return { volumes: pathVolumes, currentLessonId };
}

// ============================================
// LEARNING PATH COMPONENT
// ============================================

export function LearningPath({ className }: LearningPathProps) {
    const { user } = useAuth();
    const { courseId } = useCourseContext();
    const router = useRouter();
    const currentNodeRef = useRef<HTMLDivElement>(null);

    const [loading, setLoading] = useState(true);
    const [pathData, setPathData] = useState<PathVolume[]>([]);
    const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);

    // Load all data in parallel (batch)
    useEffect(() => {
        if (!user) return;

        setLoading(true);
        loadPathData(courseId, user.uid)
            .then(({ volumes, currentLessonId: currentId }) => {
                setPathData(volumes);
                setCurrentLessonId(currentId);
            })
            .catch(err => console.error('Error loading learning path:', err))
            .finally(() => setLoading(false));
    }, [user, courseId]);

    // Scroll to current lesson
    useEffect(() => {
        if (!loading && currentNodeRef.current) {
            setTimeout(() => {
                currentNodeRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                });
            }, 300);
        }
    }, [loading]);

    const handleLessonClick = useCallback((lessonId: string) => {
        router.push(`/${courseId}/lesson/${lessonId}`);
    }, [router, courseId]);

    // Overall stats
    const stats = useMemo(() => {
        const total = pathData.reduce((acc, v) => acc + v.totalLessons, 0);
        const completed = pathData.reduce((acc, v) => acc + v.completedLessons, 0);
        return { total, completed, percent: total > 0 ? Math.round((completed / total) * 100) : 0 };
    }, [pathData]);

    if (loading) {
        return (
            <div className="flex flex-col items-center space-y-8 py-8">
                <Skeleton className="h-24 w-full max-w-xl rounded-lg" />
                <Skeleton className="h-16 w-48 rounded-full" />
                <Skeleton className="h-16 w-48 rounded-full" />
                <Skeleton className="h-16 w-48 rounded-full" />
                <Skeleton className="h-12 w-64" />
                <Skeleton className="h-16 w-48 rounded-full" />
            </div>
        );
    }

    if (pathData.length === 0) {
        return (
            <div className="text-center py-16">
                <div className="text-zinc-500 font-mono">
                    {">"} NO HAY CONTENIDO DISPONIBLE
                </div>
            </div>
        );
    }

    return (
        <div className={`flex flex-col items-center pb-16 ${className || ''}`}>
            {/* Overall progress bar */}
            <div className="w-full max-w-xl mb-8 p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-zinc-500 font-mono tracking-wider">PROGRESO TOTAL</span>
                    <span className="text-sm font-bold text-[#00f3ff]">{stats.percent}%</span>
                </div>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-[#00f3ff] to-[#00ff41] transition-all duration-700"
                        style={{ width: `${stats.percent}%` }}
                    />
                </div>
                <div className="flex items-center justify-between mt-1.5 text-[10px] text-zinc-600 font-mono">
                    <span>{stats.completed} / {stats.total} lecciones</span>
                    <span>{pathData.length} volúmenes</span>
                </div>
            </div>

            {pathData.map((volume) => (
                <div key={volume.id} className="w-full max-w-xl">
                    {/* Volume Header with progress */}
                    <VolumeHeader
                        volumeNumber={volume.volumeNumber}
                        title={volume.title}
                        cefrStart={volume.cefrStart}
                        cefrEnd={volume.cefrEnd}
                        isCompleted={volume.isCompleted}
                        completedLessons={volume.completedLessons}
                        totalLessons={volume.totalLessons}
                    />

                    {/* Chapters */}
                    {volume.chapters.map((chapter, chapterIndex) => (
                        <div key={chapter.id}>
                            {/* Chapter Divider */}
                            {chapterIndex > 0 && (
                                <ChapterDivider
                                    chapterNumber={chapter.chapterNumber}
                                    title={chapter.title}
                                    isCompleted={chapter.isCompleted}
                                    completedCount={chapter.completedCount}
                                    totalCount={chapter.totalCount}
                                />
                            )}

                            {/* First chapter label */}
                            {chapterIndex === 0 && (
                                <div className="text-center mb-6">
                                    <span className="text-xs font-mono text-zinc-500">
                                        CAPÍTULO {chapter.chapterNumber}: {chapter.title}
                                    </span>
                                    {chapter.totalCount > 0 && (
                                        <span className="text-[10px] font-mono text-zinc-600 ml-2">
                                            ({chapter.completedCount}/{chapter.totalCount})
                                        </span>
                                    )}
                                </div>
                            )}

                            {/* Lessons in zigzag path */}
                            <div className="flex flex-col items-center space-y-4">
                                {chapter.lessons.map((lesson, lessonIndex) => {
                                    const isCurrent = lesson.id === currentLessonId;
                                    const offset = lessonIndex % 3 === 1 ? 'ml-16' : lessonIndex % 3 === 2 ? 'mr-16' : '';

                                    return (
                                        <div
                                            key={lesson.id}
                                            ref={isCurrent ? currentNodeRef : null}
                                            className={`relative ${offset}`}
                                        >
                                            {/* Connector */}
                                            {lessonIndex > 0 && (
                                                <div className="absolute left-1/2 -translate-x-1/2 -top-4 w-0.5 h-4 bg-zinc-700" />
                                            )}

                                            <LessonNode
                                                id={lesson.id}
                                                title={lesson.title}
                                                lessonNumber={lesson.lessonNumber}
                                                state={lesson.state}
                                                modeProgress={lesson.modeProgress}
                                                onClick={() => handleLessonClick(lesson.id)}
                                                size="lg"
                                            />
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="h-8" />
                        </div>
                    ))}
                </div>
            ))}

            {/* End marker */}
            <div className="mt-8 px-6 py-3 border border-[#00ff41]/30 bg-[#00ff41]/5 rounded-full">
                <span className="text-[#00ff41] font-mono text-sm">🎯 META FINAL</span>
            </div>
        </div>
    );
}
