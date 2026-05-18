// ============================================
// CHAPTER DETAIL PAGE
// Shows chapter info and lessons list (click lesson to go to lesson page)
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
    RotateCcw,
} from 'lucide-react';
import { getChapter, getVolume, getLessons, getDrills, getQuizzes, getResources, getMediaAssets } from '@/lib/firebase/admin';
import { getUserProgress } from '@/lib/firebase/progress';
import { getChapterAssignments } from '@/lib/firebase/assignments';
import type { Volume, Chapter, Lesson, UserProgress, Drill, Quiz, ResourceItem, MediaAsset, ContentAssignment } from '@/types';
import { cn } from '@/lib/utils';
import { ContentPagination } from '@/components/recruit/content-pagination';
import { useContentPagination } from '@/hooks/use-content-pagination';
import { ContentFlow } from '@/components/recruit/content-flow';
import { DrillsSection, QuizzesSection, ResourcesSection, MediaGallery, ContentTabs } from '@/components/recruit/content-sections';

// ============================================
// TYPES
// ============================================

interface ProgressMap {
    completedLessons: Set<string>;
}

type LessonStatus = 'locked' | 'available' | 'in_progress' | 'completed';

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

function getLessonStatus(
    lesson: Lesson,
    lessonIndex: number,
    allLessons: Lesson[],
    progressMap: ProgressMap,
    chapterUnlocked: boolean
): LessonStatus {
    if (!chapterUnlocked) return 'locked';
    if (progressMap.completedLessons.has(lesson.id)) return 'completed';

    // First lesson is always available if chapter is unlocked
    if (lessonIndex === 0) return 'available';

    // Previous lesson completed
    const prevLesson = allLessons[lessonIndex - 1];
    if (prevLesson && progressMap.completedLessons.has(prevLesson.id)) {
        return 'available';
    }

    return 'locked';
}

// ============================================
// LESSON CARD COMPONENT
// ============================================

function LessonCard({
    lesson,
    status,
    courseId,
    lessonIndex,
    isLast,
}: {
    lesson: Lesson;
    status: LessonStatus;
    courseId: string;
    lessonIndex: number;
    isLast: boolean;
}) {
    const router = useRouter();
    const isClickable = status !== 'locked';

    const handleClick = () => {
        if (isClickable) {
            router.push(`/${courseId}/lesson/${lesson.id}`);
        }
    };

    // Get mode badge
    const getModeInfo = () => {
        const mode = lesson.mode?.toLowerCase() || 'acquire';
        switch (mode) {
            case 'acquire':
                return { label: 'ACQUIRE', color: 'text-[#00f3ff]', bg: 'bg-[#00f3ff]/10', border: 'border-[#00f3ff]/30' };
            case 'forge':
                return { label: 'FORGE', color: 'text-[#ffa500]', bg: 'bg-[#ffa500]/10', border: 'border-[#ffa500]/30' };
            case 'perform':
                return { label: 'PERFORM', color: 'text-[#ff0033]', bg: 'bg-[#ff0033]/10', border: 'border-[#ff0033]/30' };
            default:
                return { label: 'LESSON', color: 'text-[#00f3ff]', bg: 'bg-[#00f3ff]/10', border: 'border-[#00f3ff]/30' };
        }
    };

    const modeInfo = getModeInfo();

    return (
        <div className="relative flex gap-4">
            {/* Timeline node */}
            <div className="relative z-10 flex flex-col items-center pt-3">
                {/* Node circle */}
                <div className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold border-2 transition-all',
                    status === 'completed' && 'bg-[#00ff41]/20 border-[#00ff41] text-[#00ff41]',
                    status === 'in_progress' && 'bg-[#00f3ff]/20 border-[#00f3ff] text-[#00f3ff] shadow-[0_0_10px_rgba(0,243,255,0.3)]',
                    status === 'available' && 'bg-zinc-900 border-[#00f3ff] text-[#00f3ff]',
                    status === 'locked' && 'bg-zinc-900/50 border-zinc-700 text-zinc-600',
                )}>
                    {status === 'completed' ? (
                        <Check className="w-5 h-5" />
                    ) : status === 'locked' ? (
                        <Lock className="w-4 h-4" />
                    ) : (
                        lesson.lessonNumber || lessonIndex + 1
                    )}
                </div>

                {/* Connector line to next lesson */}
                {!isLast && (
                    <div className={cn(
                        'w-0.5 flex-1 min-h-[30px] mt-2',
                        status === 'completed' ? 'bg-[#00ff41]/50' : 'bg-zinc-700'
                    )} />
                )}
            </div>

            {/* Lesson content card */}
            <div className="flex-1 pb-3">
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
                            {/* Lesson label and status */}
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className={cn(
                                    'text-xs font-bold tracking-wider',
                                    status === 'completed' ? 'text-[#00ff41]' : status === 'locked' ? 'text-zinc-600' : 'text-[#00f3ff]'
                                )}>
                                    LESSON {lesson.lessonNumber || lessonIndex + 1}
                                </span>
                                {/* Mode badge */}
                                <span className={cn(
                                    'text-[10px] font-bold px-1.5 py-0.5 rounded',
                                    modeInfo.bg, modeInfo.color, modeInfo.border, 'border'
                                )}>
                                    {modeInfo.label}
                                </span>
                                {status === 'completed' && (
                                    <span className="text-xs text-[#00ff41] font-medium px-2 py-0.5 bg-[#00ff41]/10 rounded">DONE</span>
                                )}
                                {status === 'locked' && (
                                    <span className="text-xs text-zinc-600 font-medium flex items-center gap-1">
                                        <Lock className="w-3 h-3" />
                                        LOCKED
                                    </span>
                                )}
                            </div>

                            {/* Title */}
                            <h3 className={cn(
                                'font-semibold mt-1',
                                status === 'locked' ? 'text-zinc-500' : 'text-zinc-100'
                            )}>
                                {lesson.title}
                            </h3>

                            {/* Description if available */}
                            {lesson.description && (
                                <p className={cn(
                                    'text-xs mt-1 line-clamp-2',
                                    status === 'locked' ? 'text-zinc-600' : 'text-zinc-400'
                                )}>
                                    {lesson.description}
                                </p>
                            )}

                            {/* Time estimate */}
                            {lesson.estimatedMinutes && (
                                <div className="flex items-center gap-1 mt-2 text-xs text-zinc-500">
                                    <Clock className="w-3 h-3" />
                                    <span>{lesson.estimatedMinutes} min</span>
                                </div>
                            )}
                        </div>

                        {/* Action indicator */}
                        <div className="flex-shrink-0 self-center">
                            {status === 'completed' && (
                                <span className="text-xs text-[#00ff41] font-bold px-3 py-1.5 bg-[#00ff41]/10 rounded-lg border border-[#00ff41]/30 flex items-center gap-1">
                                    <Check className="w-3 h-3" />
                                    REVIEW
                                </span>
                            )}
                            {status === 'available' && (
                                <span className="text-xs text-[#00f3ff] font-bold px-3 py-1.5 bg-[#00f3ff]/10 rounded-lg border border-[#00f3ff]/30 flex items-center gap-1">
                                    <Play className="w-3 h-3" />
                                    START
                                </span>
                            )}
                            {status === 'in_progress' && (
                                <span className="text-xs text-yellow-400 font-bold px-3 py-1.5 bg-yellow-400/10 rounded-lg border border-yellow-400/30 flex items-center gap-1">
                                    <RotateCcw className="w-3 h-3" />
                                    CONTINUE
                                </span>
                            )}
                            {status === 'locked' && (
                                <Lock className="w-4 h-4 text-zinc-600" />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================
// PAGINATED CHAPTER CONTENT COMPONENT
// ============================================

function PaginatedChapterContent({
    chapter,
    userId,
    assignments,
    courseId,
}: {
    chapter: Chapter;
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
        contentType: 'chapter',
        contentId: chapter.id,
        pages: chapter.contentPages || [],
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
            pages={chapter.contentPages || []}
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

export default function ChapterDetailPage() {
    const params = useParams();
    const chapterId = params.chapterId as string;
    const { courseId, course } = useCourseContext();
    const { user, appUser } = useAuth();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [chapter, setChapter] = useState<Chapter | null>(null);
    const [volume, setVolume] = useState<Volume | null>(null);
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [progress, setProgress] = useState<UserProgress[]>([]);

    // Additional content
    const [chapterDrills, setChapterDrills] = useState<Drill[]>([]);
    const [chapterQuizzes, setChapterQuizzes] = useState<Quiz[]>([]);
    const [chapterResources, setChapterResources] = useState<ResourceItem[]>([]);
    const [chapterMedia, setChapterMedia] = useState<MediaAsset[]>([]);
    const [chapterAssignments, setChapterAssignments] = useState<ContentAssignment[]>([]);

    // Active tab for content sections
    const [activeTab, setActiveTab] = useState('lessons');

    // Fetch data
    useEffect(() => {
        async function fetchData() {
            if (!chapterId || !user) return;

            try {
                setLoading(true);
                setError(null);

                // First get chapter data
                const chapterData = await getChapter(chapterId);
                if (!chapterData) {
                    setError('Chapter not found');
                    return;
                }

                setChapter(chapterData);

                // Then fetch all related data in parallel
                const [volumeData, lessonsData, progressData, drillsData, quizzesData, resourcesData, mediaData, assignmentsData] = await Promise.all([
                    getVolume(chapterData.volumeId),
                    getLessons(chapterId, undefined, 'published'),
                    getUserProgress(user.uid, chapterData.volumeId),
                    getDrills({ chapterId, status: 'published' }),
                    getQuizzes({ chapterId, status: 'published' }),
                    getResources({ chapterId, status: 'published' }),
                    getMediaAssets({ chapterId, status: 'published' }),
                    getChapterAssignments(chapterId),
                ]);

                setVolume(volumeData);
                setProgress(progressData);

                // Sort lessons by order/number
                const sortedLessons = lessonsData
                    .sort((a, b) => (a.order || a.lessonNumber) - (b.order || b.lessonNumber));
                setLessons(sortedLessons);

                // Filter drills/quizzes to only show chapter-level (not lesson specific)
                setChapterDrills(drillsData.filter(d => !d.lessonId));
                setChapterQuizzes(quizzesData.filter(q => !q.lessonId));
                setChapterResources(resourcesData.filter(r => !r.lessonId));
                setChapterMedia(mediaData.filter(m => !m.lessonId));
                setChapterAssignments(assignmentsData);

            } catch (err) {
                console.error('Error fetching chapter:', err);
                setError('Failed to load chapter. Please try again.');
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [chapterId, user]);

    // Build progress map
    const progressMap = useMemo(() => buildProgressMap(progress), [progress]);

    // Calculate stats
    const totalLessons = lessons.length;
    const completedLessons = lessons.filter(l => progressMap.completedLessons.has(l.id)).length;
    const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    // Check if chapter is accessible (simplified - assuming it is if we got here)
    const chapterUnlocked = true;

    // Check if chapter has paginated content
    const hasPaginatedContent = chapter?.contentPages && chapter.contentPages.length > 0;

    // Content tabs configuration
    const hasChapterContent = hasPaginatedContent || chapterAssignments.length > 0;

    const contentTabs = [
        ...(hasChapterContent ? [{ id: 'content', label: 'Overview', icon: FileText, count: 0, color: 'text-[#00f3ff]' }] : []),
        { id: 'lessons', label: 'Lessons', icon: BookOpen, count: lessons.length, color: 'text-[#00f3ff]' },
        { id: 'drills', label: 'Drills', icon: Zap, count: chapterDrills.length, color: 'text-[#ffa500]' },
        { id: 'quizzes', label: 'Quizzes', icon: Target, count: chapterQuizzes.length, color: 'text-[#ff0033]' },
        { id: 'resources', label: 'Resources', icon: FileText, count: chapterResources.length, color: 'text-[#00f3ff]' },
        { id: 'media', label: 'Media', icon: ImageIcon, count: chapterMedia.length, color: 'text-[#00f3ff]' },
    ];

    // Only show tabs with content
    const visibleTabs = contentTabs.filter(tab => tab.id === 'lessons' || tab.id === 'content' || tab.count > 0);

    // Set initial tab to 'content' if chapter has content, otherwise 'lessons'
    useEffect(() => {
        if (hasChapterContent && activeTab === 'lessons') {
            setActiveTab('content');
        }
    }, [hasChapterContent]);

    return (
        <div className="space-y-6 font-mono max-w-3xl mx-auto pb-16">
            {/* Header */}
            <div className="flex items-center gap-4 border-b border-zinc-800 pb-4">
                <Link href={volume ? `/${courseId}/curriculum/${volume.id}` : `/${courseId}/curriculum`}>
                    <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-[#00f3ff]">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        {volume ? `Volume ${volume.volumeNumber || volume.order}` : 'Back'}
                    </Button>
                </Link>
            </div>

            {/* Loading state */}
            {loading && (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 text-[#00f3ff] animate-spin" />
                    <span className="ml-3 text-zinc-400">Loading chapter...</span>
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

            {/* Chapter content */}
            {!loading && !error && chapter && (
                <>
                    {/* Chapter header card */}
                    <div className="bg-zinc-900/50 border border-[#00f3ff]/30 rounded-xl p-6">
                        <div className="flex items-start gap-4">
                            {/* Chapter number */}
                            <div className="w-14 h-14 rounded-xl bg-[#00f3ff]/20 border-2 border-[#00f3ff] flex items-center justify-center text-2xl font-bold text-[#00f3ff]">
                                {chapter.chapterNumber || chapter.order}
                            </div>

                            <div className="flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-xs font-bold tracking-wider px-2 py-0.5 rounded bg-[#00f3ff]/20 text-[#00f3ff]">
                                        CHAPTER {chapter.chapterNumber || chapter.order}
                                    </span>
                                    {volume && (
                                        <span className="text-xs text-zinc-500">
                                            Volume {volume.volumeNumber || volume.order}
                                        </span>
                                    )}
                                </div>

                                <h1 className="text-xl font-bold text-zinc-100 mt-2">
                                    {chapter.title}
                                </h1>

                                {chapter.description && (
                                    <p className="text-sm text-zinc-400 mt-2">
                                        {chapter.description}
                                    </p>
                                )}

                                {/* Stats */}
                                <div className="flex items-center gap-4 mt-4 text-sm text-zinc-500">
                                    <span className="flex items-center gap-1">
                                        <BookOpen className="w-4 h-4" />
                                        {lessons.length} lessons
                                    </span>
                                    {chapter.estimatedMinutes && (
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            ~{chapter.estimatedMinutes} min
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Progress bar */}
                        <div className="mt-6 pt-4 border-t border-zinc-800">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-zinc-400">Chapter Progress</span>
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

                    {/* Objectives */}
                    {chapter.objectives && chapter.objectives.length > 0 && (
                        <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-4">
                            <h3 className="text-xs font-bold tracking-wider text-[#00f3ff] mb-3">CHAPTER OBJECTIVES</h3>
                            <ul className="space-y-2">
                                {chapter.objectives.map((obj, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-sm text-zinc-400">
                                        <Target className="w-4 h-4 text-[#00f3ff] flex-shrink-0 mt-0.5" />
                                        {obj}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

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
                        {activeTab === 'content' && chapter && hasChapterContent && user && (
                            <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-6">
                                <h2 className="text-xs font-bold tracking-wider text-[#00f3ff] mb-4">CHAPTER INTRODUCTION</h2>
                                {hasPaginatedContent ? (
                                    <PaginatedChapterContent
                                        chapter={chapter}
                                        userId={user.uid}
                                        assignments={chapterAssignments}
                                        courseId={courseId}
                                    />
                                ) : (
                                    /* No pages but has assignments - show all via ContentFlow */
                                    <ContentFlow
                                        assignments={chapterAssignments}
                                        courseId={courseId}
                                        showAll
                                    />
                                )}
                            </div>
                        )}

                        {/* Lessons Tab */}
                        {activeTab === 'lessons' && (
                            lessons.length > 0 ? (
                                <div className="relative">
                                    {/* Timeline vertical line */}
                                    <div className="absolute left-[19px] top-6 bottom-6 w-0.5 bg-zinc-800" />

                                    {/* Lessons with timeline */}
                                    <div className="space-y-0">
                                        {lessons.map((lesson, idx) => {
                                            const lessonStatus = getLessonStatus(
                                                lesson,
                                                idx,
                                                lessons,
                                                progressMap,
                                                chapterUnlocked
                                            );
                                            return (
                                                <LessonCard
                                                    key={lesson.id}
                                                    lesson={lesson}
                                                    status={lessonStatus}
                                                    courseId={courseId}
                                                    lessonIndex={idx}
                                                    isLast={idx === lessons.length - 1}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <BookOpen className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                                    <p className="text-zinc-400">No lessons available yet.</p>
                                    <p className="text-zinc-500 text-sm mt-1">Check back soon!</p>
                                </div>
                            )
                        )}

                        {/* Drills Tab */}
                        {activeTab === 'drills' && (
                            <DrillsSection
                                drills={chapterDrills}
                                courseId={courseId}
                                title="CHAPTER DRILLS"
                                emptyMessage="No chapter-level drills available. Check individual lessons."
                            />
                        )}

                        {/* Quizzes Tab */}
                        {activeTab === 'quizzes' && (
                            <QuizzesSection
                                quizzes={chapterQuizzes}
                                courseId={courseId}
                                title="CHAPTER QUIZZES"
                                emptyMessage="No chapter-level quizzes available. Check individual lessons."
                            />
                        )}

                        {/* Resources Tab */}
                        {activeTab === 'resources' && (
                            <ResourcesSection
                                resources={chapterResources}
                                title="CHAPTER RESOURCES"
                                emptyMessage="No chapter-level resources available. Check individual lessons."
                            />
                        )}

                        {/* Media Tab */}
                        {activeTab === 'media' && (
                            <MediaGallery
                                media={chapterMedia}
                                title="CHAPTER MEDIA"
                                emptyMessage="No chapter-level media available. Check individual lessons."
                            />
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
