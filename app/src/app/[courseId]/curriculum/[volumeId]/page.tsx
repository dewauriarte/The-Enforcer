// ============================================
// VOLUME DETAIL PAGE
// Shows volume info and chapters list (click chapter to go to chapter page)
// ============================================

'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCourseContext } from '@/lib/course-context';
import { useAuth } from '@/lib/firebase/auth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
    ArrowLeft,
    Lock,
    Check,
    ChevronRight,
    Play,
    BookOpen,
    Loader2,
    Clock,
    Target,
    Zap,
    Image as ImageIcon,
    FileText,
} from 'lucide-react';
import { getVolume, getChapters, getLessons, getDrills, getQuizzes, getResources, getMediaAssets } from '@/lib/firebase/admin';
import { getUserProgress } from '@/lib/firebase/progress';
import { getVolumeLevelAssignments } from '@/lib/firebase/assignments';
import type { Volume, Chapter, Lesson, UserProgress, Drill, Quiz, ResourceItem, MediaAsset, ContentAssignment } from '@/types';
import { cn } from '@/lib/utils';
import { ContentPagination } from '@/components/recruit/content-pagination';
import { useContentPagination } from '@/hooks/use-content-pagination';
import { ContentFlow } from '@/components/recruit/content-flow';
import { DrillsSection, QuizzesSection, ResourcesSection, MediaGallery, ContentTabs } from '@/components/recruit/content-sections';

// ============================================
// TYPES
// ============================================

interface CurriculumChapter extends Chapter {
    lessonCount: number;
    completedCount: number;
}

interface ProgressMap {
    completedLessons: Set<string>;
}

type ChapterStatus = 'locked' | 'available' | 'in_progress' | 'completed';

// ============================================
// HELPER FUNCTIONS
// ============================================

function buildProgressMap(progress: UserProgress[]): ProgressMap {
    const completedLessons = new Set<string>();

    for (const p of progress) {
        if (p.lessonId && p.completedAt) {
            completedLessons.add(p.lessonId);
        }
    }

    return { completedLessons };
}

function getChapterStatus(
    chapter: CurriculumChapter,
    chapterIndex: number,
    allChapters: CurriculumChapter[],
    volumeUnlocked: boolean
): ChapterStatus {
    if (!volumeUnlocked) return 'locked';

    // All lessons completed
    if (chapter.lessonCount > 0 && chapter.completedCount >= chapter.lessonCount) {
        return 'completed';
    }

    // Some lessons completed
    if (chapter.completedCount > 0) {
        return 'in_progress';
    }

    // First chapter is always available if volume is unlocked
    if (chapterIndex === 0) return 'available';

    // Previous chapter completed
    const prevChapter = allChapters[chapterIndex - 1];
    if (prevChapter && prevChapter.lessonCount > 0 && prevChapter.completedCount >= prevChapter.lessonCount) {
        return 'available';
    }

    return 'locked';
}

// ============================================
// CHAPTER CARD COMPONENT
// ============================================

function ChapterCard({
    chapter,
    status,
    courseId,
    chapterIndex,
    isLast,
}: {
    chapter: CurriculumChapter;
    status: ChapterStatus;
    courseId: string;
    chapterIndex: number;
    isLast: boolean;
}) {
    const router = useRouter();
    const progressPercent = chapter.lessonCount > 0
        ? Math.round((chapter.completedCount / chapter.lessonCount) * 100)
        : 0;

    const isClickable = status !== 'locked';

    const handleClick = () => {
        if (isClickable) {
            router.push(`/${courseId}/chapter/${chapter.id}`);
        }
    };

    return (
        <div className="relative flex gap-4">
            {/* Timeline node */}
            <div className="relative z-10 flex flex-col items-center pt-4">
                {/* Node circle */}
                <div className={cn(
                    'w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold border-2 transition-all',
                    status === 'completed' && 'bg-[#00ff41]/20 border-[#00ff41] text-[#00ff41]',
                    status === 'in_progress' && 'bg-[#00f3ff]/20 border-[#00f3ff] text-[#00f3ff] shadow-[0_0_15px_rgba(0,243,255,0.3)]',
                    status === 'available' && 'bg-zinc-900 border-[#00f3ff] text-[#00f3ff]',
                    status === 'locked' && 'bg-zinc-900/50 border-zinc-700 text-zinc-600',
                )}>
                    {status === 'completed' ? (
                        <Check className="w-6 h-6" />
                    ) : status === 'locked' ? (
                        <Lock className="w-5 h-5" />
                    ) : (
                        chapter.chapterNumber || chapterIndex + 1
                    )}
                </div>

                {/* Connector line to next chapter */}
                {!isLast && (
                    <div className={cn(
                        'w-0.5 flex-1 min-h-[40px] mt-2',
                        status === 'completed' ? 'bg-[#00ff41]/50' : 'bg-zinc-700'
                    )} />
                )}
            </div>

            {/* Chapter content card */}
            <div className="flex-1 pb-4">
                <div
                    onClick={handleClick}
                    className={cn(
                        'rounded-xl border transition-all p-4',
                        status === 'completed' && 'bg-zinc-900/30 border-[#00ff41]/20 hover:border-[#00ff41]/50 cursor-pointer',
                        status === 'in_progress' && 'bg-zinc-900/50 border-[#00f3ff]/30 hover:border-[#00f3ff]/60 cursor-pointer',
                        status === 'available' && 'bg-zinc-900/50 border-zinc-700 hover:border-[#00f3ff]/50 cursor-pointer',
                        status === 'locked' && 'bg-zinc-900/20 border-zinc-800 cursor-not-allowed',
                    )}
                >
                    <div className="flex items-start gap-4">
                        <div className={cn('flex-1 min-w-0', status === 'locked' && 'opacity-60')}>
                            {/* Chapter label and status */}
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className={cn(
                                    'text-xs font-bold tracking-wider',
                                    status === 'completed' ? 'text-[#00ff41]' : status === 'locked' ? 'text-zinc-600' : 'text-[#00f3ff]'
                                )}>
                                    CHAPTER {chapter.chapterNumber || chapterIndex + 1}
                                </span>
                                {status === 'in_progress' && (
                                    <span className="text-xs text-yellow-400 font-medium px-2 py-0.5 bg-yellow-400/10 rounded">IN PROGRESS</span>
                                )}
                                {status === 'locked' && (
                                    <span className="text-xs text-zinc-600 font-medium flex items-center gap-1">
                                        <Lock className="w-3 h-3" />
                                        LOCKED
                                    </span>
                                )}
                                {status === 'completed' && (
                                    <span className="text-xs text-[#00ff41] font-medium px-2 py-0.5 bg-[#00ff41]/10 rounded">COMPLETE</span>
                                )}
                            </div>

                            {/* Title */}
                            <h3 className={cn(
                                'font-semibold mt-1 text-base',
                                status === 'locked' ? 'text-zinc-500' : 'text-zinc-100'
                            )}>
                                {chapter.title}
                            </h3>

                            {/* Description if available */}
                            {chapter.description && (
                                <p className={cn(
                                    'text-xs mt-1 line-clamp-2',
                                    status === 'locked' ? 'text-zinc-600' : 'text-zinc-400'
                                )}>
                                    {chapter.description}
                                </p>
                            )}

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
                                    'text-xs font-mono',
                                    status === 'completed' ? 'text-[#00ff41]' : status === 'locked' ? 'text-zinc-600' : 'text-zinc-400'
                                )}>
                                    {chapter.completedCount}/{chapter.lessonCount} lessons
                                </span>
                            </div>
                        </div>

                        {/* Arrow indicator */}
                        {isClickable && (
                            <div className="flex-shrink-0 self-center">
                                <ChevronRight className={cn(
                                    'w-5 h-5',
                                    status === 'completed' ? 'text-[#00ff41]' : 'text-[#00f3ff]'
                                )} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================
// PAGINATED VOLUME CONTENT COMPONENT
// ============================================

function PaginatedVolumeContent({
    volume,
    userId,
    assignments,
    courseId,
}: {
    volume: Volume;
    userId: string;
    assignments: ContentAssignment[];
    courseId: string;
}) {
    const {
        currentPage,
        completedPages,
        isLoading,
        goToPage,
        markComplete,
        updateInteraction,
    } = useContentPagination({
        userId,
        contentType: 'volume',
        contentId: volume.id,
        pages: volume.contentPages || [],
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 text-[#00f3ff] animate-spin" />
                <span className="ml-2 text-zinc-400 text-sm">Loading progress...</span>
            </div>
        );
    }

    return (
        <ContentPagination
            pages={volume.contentPages || []}
            currentPage={currentPage}
            completedPages={completedPages}
            onPageChange={goToPage}
            onMarkComplete={markComplete}
            onInteractionUpdate={updateInteraction}
            isLoading={isLoading}
            assignments={assignments}
            courseId={courseId}
        />
    );
}

// ============================================
// MAIN PAGE COMPONENT
// ============================================

export default function VolumeDetailPage() {
    const params = useParams();
    const volumeId = params.volumeId as string;
    const { courseId, course } = useCourseContext();
    const { user, appUser } = useAuth();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [volume, setVolume] = useState<Volume | null>(null);
    const [chapters, setChapters] = useState<CurriculumChapter[]>([]);
    const [progress, setProgress] = useState<UserProgress[]>([]);

    // Additional content
    const [volumeDrills, setVolumeDrills] = useState<Drill[]>([]);
    const [volumeQuizzes, setVolumeQuizzes] = useState<Quiz[]>([]);
    const [volumeResources, setVolumeResources] = useState<ResourceItem[]>([]);
    const [volumeMedia, setVolumeMedia] = useState<MediaAsset[]>([]);
    const [volumeAssignments, setVolumeAssignments] = useState<ContentAssignment[]>([]);

    // Active tab for content sections
    const [activeTab, setActiveTab] = useState('chapters');

    // Fetch data
    useEffect(() => {
        async function fetchData() {
            if (!volumeId || !user) return;

            try {
                setLoading(true);
                setError(null);

                const [volumeData, chaptersData, lessonsData, progressData, drillsData, quizzesData, resourcesData, mediaData, assignmentsData] = await Promise.all([
                    getVolume(volumeId),
                    getChapters(volumeId, 'published'),
                    getLessons(undefined, volumeId, 'published'),
                    getUserProgress(user.uid, volumeId),
                    getDrills({ volumeId, status: 'published' }),
                    getQuizzes({ volumeId, status: 'published' }),
                    getResources({ volumeId, status: 'published' }),
                    getMediaAssets({ volumeId, status: 'published' }),
                    getVolumeLevelAssignments(volumeId),
                ]);

                if (!volumeData) {
                    setError('Volume not found');
                    return;
                }

                setVolume(volumeData);
                setProgress(progressData);

                // Filter drills/quizzes to only show volume-level (not chapter or lesson specific)
                setVolumeDrills(drillsData.filter(d => !d.chapterId && !d.lessonId));
                setVolumeQuizzes(quizzesData.filter(q => !q.chapterId && !q.lessonId));
                setVolumeResources(resourcesData.filter(r => !r.chapterId && !r.lessonId));
                setVolumeMedia(mediaData.filter(m => !m.chapterId && !m.lessonId));
                setVolumeAssignments(assignmentsData);

                // Build progress map
                const progressMap = buildProgressMap(progressData);

                // Build chapters with lesson counts
                const chaptersWithCounts: CurriculumChapter[] = chaptersData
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

                setChapters(chaptersWithCounts);
            } catch (err) {
                console.error('Error fetching volume:', err);
                setError('Failed to load volume. Please try again.');
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [volumeId, user]);

    // Build progress map for chapter status calculation
    const progressMap = useMemo(() => buildProgressMap(progress), [progress]);

    // Calculate stats
    const totalLessons = chapters.reduce((acc, ch) => acc + ch.lessonCount, 0);
    const completedLessons = chapters.reduce((acc, ch) => acc + ch.completedCount, 0);
    const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    // Check if volume is accessible (simplified - assuming it is if we got here)
    const volumeUnlocked = true;

    // Check if volume has paginated content
    const hasPaginatedContent = volume?.contentPages && volume.contentPages.length > 0;

    // Content tabs configuration
    const hasVolumeContent = hasPaginatedContent || volumeAssignments.length > 0;

    const contentTabs = [
        ...(hasVolumeContent ? [{ id: 'content', label: 'Overview', icon: FileText, count: 0, color: 'text-[#00f3ff]' }] : []),
        { id: 'chapters', label: 'Chapters', icon: BookOpen, count: chapters.length, color: 'text-[#00f3ff]' },
        { id: 'drills', label: 'Drills', icon: Zap, count: volumeDrills.length, color: 'text-[#ffa500]' },
        { id: 'quizzes', label: 'Quizzes', icon: Target, count: volumeQuizzes.length, color: 'text-[#ff0033]' },
        { id: 'resources', label: 'Resources', icon: FileText, count: volumeResources.length, color: 'text-[#00f3ff]' },
        { id: 'media', label: 'Media', icon: ImageIcon, count: volumeMedia.length, color: 'text-[#00f3ff]' },
    ];

    // Only show tabs with content (always show chapters, show content tab if volume has content)
    const visibleTabs = contentTabs.filter(tab => tab.id === 'chapters' || tab.id === 'content' || tab.count > 0);

    // Set initial tab to 'content' if volume has content, otherwise 'chapters'
    useEffect(() => {
        if (hasVolumeContent && activeTab === 'chapters') {
            setActiveTab('content');
        }
    }, [hasVolumeContent]);

    return (
        <div className="space-y-6 font-mono max-w-3xl mx-auto pb-16">
            {/* Header */}
            <div className="flex items-center gap-4 border-b border-zinc-800 pb-4">
                <Link href={`/${courseId}/curriculum`}>
                    <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-[#00f3ff]">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        All Volumes
                    </Button>
                </Link>
            </div>

            {/* Loading state */}
            {loading && (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 text-[#00f3ff] animate-spin" />
                    <span className="ml-3 text-zinc-400">Loading volume...</span>
                </div>
            )}

            {/* Error state */}
            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center">
                    <p className="text-red-400">{error}</p>
                    <Link href={`/${courseId}/curriculum`}>
                        <Button variant="ghost" size="sm" className="mt-2 text-red-400">
                            Back to Curriculum
                        </Button>
                    </Link>
                </div>
            )}

            {/* Volume content */}
            {!loading && !error && volume && (
                <>
                    {/* Volume header card */}
                    <div className="bg-zinc-900/50 border border-[#00f3ff]/30 rounded-xl p-6">
                        <div className="flex items-start gap-4">
                            {/* Volume number */}
                            <div className="w-16 h-16 rounded-xl bg-[#00f3ff]/20 border-2 border-[#00f3ff] flex items-center justify-center text-3xl font-bold text-[#00f3ff]">
                                {volume.volumeNumber || volume.order}
                            </div>

                            <div className="flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-xs font-bold tracking-wider px-2 py-0.5 rounded bg-[#00f3ff]/20 text-[#00f3ff]">
                                        VOLUME {volume.volumeNumber || volume.order}
                                    </span>
                                    {volume.cefrLevelStart && (
                                        <span className="text-xs text-zinc-500">
                                            {volume.cefrLevelStart}{volume.cefrLevelEnd && volume.cefrLevelEnd !== volume.cefrLevelStart ? ` → ${volume.cefrLevelEnd}` : ''}
                                        </span>
                                    )}
                                </div>

                                <h1 className="text-2xl font-bold text-zinc-100 mt-2">
                                    {volume.title}
                                </h1>

                                {volume.description && (
                                    <p className="text-sm text-zinc-400 mt-2">
                                        {volume.description}
                                    </p>
                                )}

                                {/* Stats */}
                                <div className="flex items-center gap-4 mt-4 text-sm text-zinc-500">
                                    <span className="flex items-center gap-1">
                                        <BookOpen className="w-4 h-4" />
                                        {chapters.length} chapters
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Target className="w-4 h-4" />
                                        {totalLessons} lessons
                                    </span>
                                    {volume.estimatedWeeks && (
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            ~{volume.estimatedWeeks} weeks
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Progress bar */}
                        <div className="mt-6 pt-4 border-t border-zinc-800">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-zinc-400">Volume Progress</span>
                                <span className="text-lg font-bold text-[#00f3ff]">{progressPercent}%</span>
                            </div>
                            <div className="h-2.5 bg-zinc-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-[#00f3ff] to-[#00ff41] transition-all duration-500"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                            <div className="flex items-center justify-between mt-2 text-xs text-zinc-500">
                                <span>{completedLessons} of {totalLessons} lessons completed</span>
                                <span>{totalLessons - completedLessons} remaining</span>
                            </div>
                        </div>
                    </div>

                    {/* Content Tabs */}
                    {visibleTabs.length > 1 && (
                        <ContentTabs
                            tabs={visibleTabs}
                            activeTab={activeTab}
                            onTabChange={setActiveTab}
                        />
                    )}

                    {/* Tab Content */}
                    <div className="min-h-[200px]">
                        {/* Content/Overview Tab */}
                        {activeTab === 'content' && volume && hasVolumeContent && user && (
                            <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-6">
                                <h2 className="text-xs font-bold tracking-wider text-[#00f3ff] mb-4">VOLUME INTRODUCTION</h2>
                                {hasPaginatedContent ? (
                                    <PaginatedVolumeContent
                                        volume={volume}
                                        userId={user.uid}
                                        assignments={volumeAssignments}
                                        courseId={courseId}
                                    />
                                ) : (
                                    <ContentFlow
                                        assignments={volumeAssignments}
                                        courseId={courseId}
                                        showAll
                                    />
                                )}
                            </div>
                        )}

                        {/* Chapters Tab */}
                        {activeTab === 'chapters' && (
                            chapters.length > 0 ? (
                                <div className="relative">
                                    {/* Timeline vertical line */}
                                    <div className="absolute left-[23px] top-8 bottom-8 w-0.5 bg-zinc-800" />

                                    {/* Chapters with timeline */}
                                    <div className="space-y-0">
                                        {chapters.map((chapter, idx) => {
                                            const chapterStatus = getChapterStatus(
                                                chapter,
                                                idx,
                                                chapters,
                                                volumeUnlocked
                                            );
                                            return (
                                                <ChapterCard
                                                    key={chapter.id}
                                                    chapter={chapter}
                                                    status={chapterStatus}
                                                    courseId={courseId}
                                                    chapterIndex={idx}
                                                    isLast={idx === chapters.length - 1}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <BookOpen className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                                    <p className="text-zinc-400">No chapters available yet.</p>
                                    <p className="text-zinc-500 text-sm mt-1">Check back soon!</p>
                                </div>
                            )
                        )}

                        {/* Drills Tab */}
                        {activeTab === 'drills' && (
                            <DrillsSection
                                drills={volumeDrills}
                                courseId={courseId}
                                title="VOLUME DRILLS"
                                emptyMessage="No volume-level drills available. Check individual chapters and lessons."
                            />
                        )}

                        {/* Quizzes Tab */}
                        {activeTab === 'quizzes' && (
                            <QuizzesSection
                                quizzes={volumeQuizzes}
                                courseId={courseId}
                                title="VOLUME QUIZZES"
                                emptyMessage="No volume-level quizzes available. Check individual chapters and lessons."
                            />
                        )}

                        {/* Resources Tab */}
                        {activeTab === 'resources' && (
                            <ResourcesSection
                                resources={volumeResources}
                                title="VOLUME RESOURCES"
                                emptyMessage="No volume-level resources available. Check individual chapters and lessons."
                            />
                        )}

                        {/* Media Tab */}
                        {activeTab === 'media' && (
                            <MediaGallery
                                media={volumeMedia}
                                title="VOLUME MEDIA"
                                emptyMessage="No volume-level media available. Check individual chapters and lessons."
                            />
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
