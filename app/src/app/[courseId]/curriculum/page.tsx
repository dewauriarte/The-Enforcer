// ============================================
// COURSE CURRICULUM PAGE - GENERAL VIEW
// Shows all volumes with expandable chapters
// ============================================

'use client';

import { useState, useEffect, useMemo } from 'react';
import { useCourseContext } from '@/lib/course-context';
import { useAuth } from '@/lib/firebase/auth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
    ArrowLeft,
    Lock,
    Check,
    ChevronRight,
    ChevronDown,
    BookOpen,
    Loader2,
    Target,
    Play,
    ArrowRight,
} from 'lucide-react';
import { getVolumes, getChapters, getLessons } from '@/lib/firebase/admin';
import { getUserProgress } from '@/lib/firebase/progress';
import type { Volume, Chapter, Lesson, UserProgress } from '@/types';
import { cn } from '@/lib/utils';

// ============================================
// TYPES
// ============================================

interface CurriculumVolume extends Volume {
    chapters: CurriculumChapter[];
    totalLessons: number;
    completedLessons: number;
}

interface CurriculumChapter extends Chapter {
    lessonCount: number;
    completedCount: number;
}

interface ProgressMap {
    completedLessons: Set<string>;
    completedChapters: Set<string>;
    completedVolumes: Set<string>;
}

type VolumeStatus = 'locked' | 'current' | 'completed';
type ChapterStatus = 'locked' | 'available' | 'in_progress' | 'completed';

// ============================================
// HELPER FUNCTIONS
// ============================================

function buildProgressMap(progress: UserProgress[]): ProgressMap {
    const completedLessons = new Set<string>();
    const completedChapters = new Set<string>();
    const completedVolumes = new Set<string>();

    for (const p of progress) {
        if (p.lessonId && p.completedAt) {
            completedLessons.add(p.lessonId);
        }
        if (p.chapterId && p.completedAt && !p.lessonId) {
            completedChapters.add(p.chapterId);
        }
        if (p.volumeId && p.completedAt && !p.chapterId && !p.lessonId) {
            completedVolumes.add(p.volumeId);
        }
    }

    return { completedLessons, completedChapters, completedVolumes };
}

function getVolumeStatus(
    volume: CurriculumVolume,
    volumeIndex: number,
    allVolumes: CurriculumVolume[],
    userCurrentVolume: number
): VolumeStatus {
    // Check if volume is completed (all lessons completed)
    if (volume.totalLessons > 0 && volume.completedLessons >= volume.totalLessons) {
        return 'completed';
    }

    // User's current volume
    if (volume.volumeNumber === userCurrentVolume || volume.order === userCurrentVolume) {
        return 'current';
    }

    // First volume is always available
    if (volumeIndex === 0) return 'current';

    // Check if previous volume is completed
    const prevVolume = allVolumes[volumeIndex - 1];
    if (prevVolume && prevVolume.totalLessons > 0 && prevVolume.completedLessons >= prevVolume.totalLessons) {
        return 'current';
    }

    return 'locked';
}

function getChapterStatusInVolume(
    chapter: CurriculumChapter,
    chapterIndex: number,
    allChapters: CurriculumChapter[],
    volumeStatus: VolumeStatus
): ChapterStatus {
    if (volumeStatus === 'locked') return 'locked';
    
    // All lessons completed
    if (chapter.lessonCount > 0 && chapter.completedCount >= chapter.lessonCount) {
        return 'completed';
    }
    
    // Some lessons completed
    if (chapter.completedCount > 0) {
        return 'in_progress';
    }
    
    // First chapter is available if volume is available
    if (chapterIndex === 0) return 'available';
    
    // Previous chapter completed
    const prevChapter = allChapters[chapterIndex - 1];
    if (prevChapter && prevChapter.lessonCount > 0 && prevChapter.completedCount >= prevChapter.lessonCount) {
        return 'available';
    }
    
    return 'locked';
}

// ============================================
// COMPONENTS
// ============================================

function ChapterItem({
    chapter,
    status,
    chapterIndex,
    isLast,
}: {
    chapter: CurriculumChapter;
    status: ChapterStatus;
    chapterIndex: number;
    isLast: boolean;
}) {
    const progressPercent = chapter.lessonCount > 0 
        ? Math.round((chapter.completedCount / chapter.lessonCount) * 100) 
        : 0;

    return (
        <div className="flex items-start gap-3">
            {/* Timeline node */}
            <div className="flex flex-col items-center">
                <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold border transition-all',
                    status === 'completed' && 'bg-[#00ff41]/20 border-[#00ff41]/50 text-[#00ff41]',
                    status === 'in_progress' && 'bg-[#00f3ff]/20 border-[#00f3ff]/50 text-[#00f3ff]',
                    status === 'available' && 'bg-zinc-800 border-[#00f3ff]/30 text-[#00f3ff]',
                    status === 'locked' && 'bg-zinc-800/50 border-zinc-700 text-zinc-600',
                )}>
                    {status === 'completed' ? (
                        <Check className="w-4 h-4" />
                    ) : status === 'locked' ? (
                        <Lock className="w-3 h-3" />
                    ) : (
                        chapterIndex + 1
                    )}
                </div>
                {!isLast && (
                    <div className={cn(
                        'w-0.5 flex-1 min-h-[24px] mt-1',
                        status === 'completed' ? 'bg-[#00ff41]/30' : 'bg-zinc-700'
                    )} />
                )}
            </div>

            {/* Chapter content */}
            <div className={cn(
                'flex-1 pb-3',
                status === 'locked' && 'opacity-50'
            )}>
                <div className="flex items-center gap-2">
                    <span className={cn(
                        'text-[10px] font-bold tracking-wider',
                        status === 'completed' ? 'text-[#00ff41]' : status === 'locked' ? 'text-zinc-600' : 'text-[#00f3ff]'
                    )}>
                        CH. {chapter.chapterNumber || chapterIndex + 1}
                    </span>
                    {status === 'in_progress' && (
                        <span className="text-[10px] text-yellow-400 font-medium">IN PROGRESS</span>
                    )}
                </div>
                <h4 className={cn(
                    'text-sm font-medium mt-0.5',
                    status === 'locked' ? 'text-zinc-500' : 'text-zinc-200'
                )}>
                    {chapter.title}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 max-w-[100px] h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div
                            className={cn(
                                'h-full transition-all',
                                status === 'completed' ? 'bg-[#00ff41]' : status === 'locked' ? 'bg-zinc-700' : 'bg-[#00f3ff]'
                            )}
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>
                    <span className="text-[10px] text-zinc-500">
                        {chapter.completedCount}/{chapter.lessonCount}
                    </span>
                </div>
            </div>
        </div>
    );
}

function VolumeCard({
    volume,
    status,
    courseId,
    isLast,
}: {
    volume: CurriculumVolume;
    status: VolumeStatus;
    courseId: string;
    isLast: boolean;
}) {
    const [expanded, setExpanded] = useState(false); // Start collapsed
    
    const progressPercent = volume.totalLessons > 0
        ? Math.round((volume.completedLessons / volume.totalLessons) * 100)
        : 0;

    return (
        <div className="relative flex gap-4">
            {/* Timeline node */}
            <div className="relative z-10 flex flex-col items-center">
                <div
                    className={cn(
                        'w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-bold border-2 transition-all',
                        status === 'current' && 'bg-[#00f3ff]/20 border-[#00f3ff] text-[#00f3ff] shadow-[0_0_20px_rgba(0,243,255,0.3)]',
                        status === 'completed' && 'bg-[#00ff41]/20 border-[#00ff41] text-[#00ff41]',
                        status === 'locked' && 'bg-zinc-900/50 border-zinc-700 text-zinc-600',
                    )}
                >
                    {status === 'locked' ? (
                        <Lock className="w-6 h-6" />
                    ) : status === 'completed' ? (
                        <Check className="w-7 h-7" />
                    ) : (
                        volume.volumeNumber || volume.order
                    )}
                </div>
                
                {/* Connector line */}
                {!isLast && (
                    <div className={cn(
                        'w-0.5 flex-1 min-h-[40px] mt-2',
                        status === 'completed' ? 'bg-[#00ff41]/50' : 'bg-zinc-700'
                    )} />
                )}
            </div>

            {/* Volume content */}
            <div className="flex-1 pb-6">
                <div
                    className={cn(
                        'rounded-xl border transition-all',
                        status === 'current' && 'bg-zinc-900/80 border-[#00f3ff]/30',
                        status === 'completed' && 'bg-zinc-900/50 border-[#00ff41]/30',
                        status === 'locked' && 'bg-zinc-900/20 border-zinc-800',
                    )}
                >
                    {/* Header - clickable to expand */}
                    <button
                        onClick={() => setExpanded(!expanded)}
                        className={cn(
                            'w-full flex items-center gap-3 p-4 text-left transition-all',
                            'hover:bg-zinc-800/30'
                        )}
                    >
                        <div className={cn('flex-1 min-w-0', status === 'locked' && 'opacity-60')}>
                            {/* Labels */}
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className={cn(
                                    'text-xs font-bold tracking-wider px-2 py-0.5 rounded',
                                    status === 'current' && 'bg-[#00f3ff]/20 text-[#00f3ff]',
                                    status === 'completed' && 'bg-[#00ff41]/20 text-[#00ff41]',
                                    status === 'locked' && 'bg-zinc-800 text-zinc-500',
                                )}>
                                    VOLUME {volume.volumeNumber || volume.order}
                                </span>
                                {volume.cefrLevelStart && (
                                    <span className="text-xs text-zinc-500">
                                        {volume.cefrLevelStart}{volume.cefrLevelEnd && volume.cefrLevelEnd !== volume.cefrLevelStart ? ` → ${volume.cefrLevelEnd}` : ''}
                                    </span>
                                )}
                                {status === 'current' && (
                                    <span className="text-xs text-[#00f3ff] font-medium animate-pulse">● CURRENT</span>
                                )}
                                {status === 'locked' && (
                                    <span className="text-xs text-zinc-600 font-medium flex items-center gap-1">
                                        <Lock className="w-3 h-3" /> LOCKED
                                    </span>
                                )}
                            </div>

                            {/* Title */}
                            <h3 className={cn(
                                'text-lg font-semibold mt-2',
                                status === 'locked' ? 'text-zinc-500' : 'text-zinc-100'
                            )}>
                                {volume.title}
                            </h3>

                            {/* Description */}
                            {volume.description && (
                                <p className="text-sm text-zinc-500 mt-1 line-clamp-2">
                                    {volume.description}
                                </p>
                            )}

                            {/* Stats */}
                            <div className="flex items-center gap-4 mt-3 text-xs text-zinc-500">
                                <span>{volume.chapters.length} chapters</span>
                                <span>{volume.totalLessons} lessons</span>
                                {volume.estimatedWeeks && <span>~{volume.estimatedWeeks} weeks</span>}
                            </div>

                            {/* Progress bar */}
                            <div className="flex items-center gap-3 mt-3">
                                <div className="flex-1 max-w-[200px] h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                    <div
                                        className={cn(
                                            'h-full transition-all',
                                            status === 'completed' ? 'bg-[#00ff41]' : status === 'locked' ? 'bg-zinc-700' : 'bg-[#00f3ff]'
                                        )}
                                        style={{ width: `${progressPercent}%` }}
                                    />
                                </div>
                                <span className={cn(
                                    'text-xs font-bold',
                                    status === 'completed' ? 'text-[#00ff41]' : status === 'locked' ? 'text-zinc-600' : 'text-[#00f3ff]'
                                )}>
                                    {progressPercent}%
                                </span>
                            </div>
                        </div>

                        {/* Expand indicator */}
                        <div className="flex-shrink-0">
                            {expanded ? (
                                <ChevronDown className={cn('w-5 h-5', status === 'locked' ? 'text-zinc-600' : 'text-zinc-400')} />
                            ) : (
                                <ChevronRight className={cn('w-5 h-5', status === 'locked' ? 'text-zinc-600' : 'text-zinc-400')} />
                            )}
                        </div>
                    </button>

                    {/* Expanded chapters list */}
                    {expanded && volume.chapters.length > 0 && (
                        <div className={cn(
                            'border-t border-zinc-800 px-4 py-3',
                            status === 'locked' && 'opacity-50'
                        )}>
                            {volume.chapters.map((chapter, idx) => {
                                const chapterStatus = getChapterStatusInVolume(
                                    chapter,
                                    idx,
                                    volume.chapters,
                                    status
                                );
                                return (
                                    <ChapterItem
                                        key={chapter.id}
                                        chapter={chapter}
                                        status={chapterStatus}
                                        chapterIndex={idx}
                                        isLast={idx === volume.chapters.length - 1}
                                    />
                                );
                            })}
                            
                            {/* Go to Volume button */}
                            {status !== 'locked' && (
                                <div className="mt-3 pt-3 border-t border-zinc-800">
                                    <Link href={`/${courseId}/curriculum/${volume.id}`}>
                                        <Button
                                            className={cn(
                                                'w-full font-mono text-xs',
                                                status === 'completed' 
                                                    ? 'bg-[#00ff41]/20 text-[#00ff41] border-[#00ff41]/30 hover:bg-[#00ff41]/30'
                                                    : 'bg-[#00f3ff]/20 text-[#00f3ff] border-[#00f3ff]/30 hover:bg-[#00f3ff]/30'
                                            )}
                                            variant="outline"
                                        >
                                            {status === 'current' ? (
                                                <>
                                                    <Play className="w-4 h-4 mr-2" />
                                                    ENTER VOLUME
                                                </>
                                            ) : (
                                                <>
                                                    <ArrowRight className="w-4 h-4 mr-2" />
                                                    REVIEW VOLUME
                                                </>
                                            )}
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Empty chapters */}
                    {expanded && volume.chapters.length === 0 && (
                        <div className="border-t border-zinc-800 px-4 py-6 text-center">
                            <p className="text-zinc-500 text-sm">No chapters available yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ============================================
// MAIN PAGE COMPONENT
// ============================================

export default function CourseCurriculumPage() {
    const { courseId, course } = useCourseContext();
    const { user, appUser } = useAuth();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [volumes, setVolumes] = useState<CurriculumVolume[]>([]);

    // Fetch curriculum data
    useEffect(() => {
        async function fetchData() {
            if (!courseId || !user) return;

            try {
                setLoading(true);
                setError(null);

                // Fetch volumes, chapters, lessons in parallel
                const [volumesData, chaptersData, lessonsData, progressData] = await Promise.all([
                    getVolumes('published', courseId),
                    getChapters(undefined, 'published', courseId),
                    getLessons(undefined, undefined, 'published', courseId),
                    getUserProgress(user.uid),
                ]);

                const progressMap = buildProgressMap(progressData);

                // Build hierarchical structure with counts
                const volumesWithContent: CurriculumVolume[] = volumesData
                    .sort((a, b) => (a.order || a.volumeNumber) - (b.order || b.volumeNumber))
                    .map(volume => {
                        const volumeChapters = chaptersData
                            .filter(ch => ch.volumeId === volume.id)
                            .sort((a, b) => (a.order || a.chapterNumber) - (b.order || b.chapterNumber))
                            .map(chapter => {
                                const chapterLessons = lessonsData.filter(l => l.chapterId === chapter.id);
                                const completedCount = chapterLessons.filter(l => progressMap.completedLessons.has(l.id)).length;
                                return {
                                    ...chapter,
                                    lessonCount: chapterLessons.length,
                                    completedCount,
                                };
                            });

                        const totalLessons = volumeChapters.reduce((acc, ch) => acc + ch.lessonCount, 0);
                        const completedLessons = volumeChapters.reduce((acc, ch) => acc + ch.completedCount, 0);

                        return {
                            ...volume,
                            chapters: volumeChapters,
                            totalLessons,
                            completedLessons,
                        };
                    });

                setVolumes(volumesWithContent);
            } catch (err) {
                console.error('Error fetching curriculum:', err);
                setError('Failed to load curriculum. Please try again.');
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [courseId, user]);

    // Get user's current volume
    const userCurrentVolume = appUser?.currentVolume || 1;

    // Calculate overall stats
    const totalLessons = volumes.reduce((acc, v) => acc + v.totalLessons, 0);
    const completedLessons = volumes.reduce((acc, v) => acc + v.completedLessons, 0);
    const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    return (
        <div className="space-y-6 font-mono max-w-3xl mx-auto pb-16">
            {/* Header */}
            <div className="flex items-center gap-4 border-b border-zinc-800 pb-4">
                <Link href={`/${courseId}`}>
                    <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-[#00f3ff]">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Dashboard
                    </Button>
                </Link>
                <div className="flex-1">
                    <h1 className="text-xl font-bold text-[#00f3ff] tracking-wider flex items-center gap-2">
                        <BookOpen className="w-5 h-5" />
                        CURRICULUM
                    </h1>
                    <p className="text-zinc-500 text-xs">
                        {course?.name || courseId.toUpperCase()} - Learning Path
                    </p>
                </div>
            </div>

            {/* Overall progress card */}
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#00f3ff]/20 to-[#00ff41]/20 border border-[#00f3ff]/30 flex items-center justify-center">
                        <Target className="w-8 h-8 text-[#00f3ff]" />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-zinc-400">Overall Progress</span>
                            <span className="text-2xl font-bold text-[#00f3ff]">{progressPercent}%</span>
                        </div>
                        <div className="h-2.5 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-[#00f3ff] to-[#00ff41] transition-all duration-500"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                        <div className="flex items-center justify-between mt-2 text-xs text-zinc-500">
                            <span>{completedLessons} of {totalLessons} lessons completed</span>
                            <span>{volumes.length} volumes</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Loading state */}
            {loading && (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 text-[#00f3ff] animate-spin" />
                    <span className="ml-3 text-zinc-400">Loading curriculum...</span>
                </div>
            )}

            {/* Error state */}
            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center">
                    <p className="text-red-400">{error}</p>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 text-red-400"
                        onClick={() => window.location.reload()}
                    >
                        Try Again
                    </Button>
                </div>
            )}

            {/* Empty state */}
            {!loading && !error && volumes.length === 0 && (
                <div className="text-center py-12">
                    <BookOpen className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                    <p className="text-zinc-400">No curriculum content available yet.</p>
                    <p className="text-zinc-500 text-sm mt-1">Check back soon for new content!</p>
                </div>
            )}

            {/* Volumes list with timeline */}
            {!loading && !error && volumes.length > 0 && (
                <div className="relative">
                    {/* Background timeline line */}
                    <div className="absolute left-[27px] top-8 bottom-8 w-0.5 bg-zinc-800" />
                    
                    <div className="space-y-0">
                        {volumes.map((volume, idx) => {
                            const volumeStatus = getVolumeStatus(
                                volume,
                                idx,
                                volumes,
                                userCurrentVolume
                            );
                            return (
                                <VolumeCard
                                    key={volume.id}
                                    volume={volume}
                                    status={volumeStatus}
                                    courseId={courseId}
                                    isLast={idx === volumes.length - 1}
                                />
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
