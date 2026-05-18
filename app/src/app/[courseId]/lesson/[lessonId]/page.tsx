'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Loader2,
  FileText,
  Zap,
  Target,
  Image as ImageIcon,
  Clock,
  Lock,
  BookOpen,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/firebase/auth';
import { useCourseContext } from '@/lib/course-context';
import { buildClientAIContext } from '@/lib/ai/client-context';
import { getUserProgress } from '@/lib/firebase/progress';
import {
  getLessonById,
  getChapterById,
  getVolumeById,
  getChapterLessons,
  getDrillsByLesson,
  getQuizzesByLesson,
  getResourcesByLesson,
  getMediaByLesson,
} from '@/lib/firebase/content';
import { getLessonAssignments } from '@/lib/firebase/assignments';

import type { Chapter, Drill, Lesson, MediaAsset, Quiz, ResourceItem, UserProgress, Volume, ContentAssignment } from '@/types';
import { ContentPagination } from '@/components/recruit/content-pagination';
import { useContentPagination } from '@/hooks/use-content-pagination';
import { ContentFlow } from '@/components/recruit/content-flow';
import {
  ContentTabs,
  DrillsSection,
  MediaGallery,
  QuizzesSection,
  ResourcesSection,
} from '@/components/recruit/content-sections';
import { toast } from 'sonner';

interface ProgressMap {
  completedLessons: Set<string>;
}

type LessonStatus = 'locked' | 'available' | 'in_progress' | 'completed';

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
  chapterUnlocked: boolean,
): LessonStatus {
  if (!chapterUnlocked) return 'locked';
  if (progressMap.completedLessons.has(lesson.id)) return 'completed';

  if (lessonIndex === 0) return 'available';

  const prevLesson = allLessons[lessonIndex - 1];
  if (prevLesson && progressMap.completedLessons.has(prevLesson.id)) {
    return 'available';
  }

  return 'locked';
}

/**
 * PaginatedLessonContent - Wrapper component for paginated lesson content
 * Uses the useContentPagination hook to manage progress and interactions
 */
function PaginatedLessonContent({
  lesson,
  userId,
  assignments,
  courseId,
}: {
  lesson: Lesson;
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
    contentType: 'lesson',
    contentId: lesson.id,
    pages: lesson.contentPages || [],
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
      pages={lesson.contentPages || []}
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

export default function LessonDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const lessonId = params.lessonId as string;
  const { courseId, course } = useCourseContext();
  const { user, appUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [volume, setVolume] = useState<Volume | null>(null);
  const [chapterLessons, setChapterLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<UserProgress[]>([]);

  const [lessonDrills, setLessonDrills] = useState<Drill[]>([]);
  const [lessonQuizzes, setLessonQuizzes] = useState<Quiz[]>([]);
  const [lessonResources, setLessonResources] = useState<ResourceItem[]>([]);
  const [lessonMedia, setLessonMedia] = useState<MediaAsset[]>([]);
  const [lessonAssignments, setLessonAssignments] = useState<ContentAssignment[]>([]);

  const [activeTab, setActiveTab] = useState('content');
  const [flashcardSourceText, setFlashcardSourceText] = useState('');
  const [generatingFlashcards, setGeneratingFlashcards] = useState(false);
  const [flashcardSourceUrl, setFlashcardSourceUrl] = useState('');
  const [captionsLang, setCaptionsLang] = useState(course?.targetLanguage || courseId || 'en');
  const [extractingCaptions, setExtractingCaptions] = useState(false);

  const extractTextFromLesson = useMemo(() => {
    const l = lesson;
    if (!l) return '';
    // Extract text from contentPages
    const pages = l.contentPages || [];
    if (pages.length === 0) return '';
    // Combine all page content (HTML/markdown stripped to plain text would be ideal, but for now return as-is)
    return pages
      .sort((a, b) => a.order - b.order)
      .map((p) => p.content || '')
      .join('\n\n')
      .trim();
  }, [lesson]);

  useEffect(() => {
    async function fetchData() {
      if (!lessonId || !user) return;

      try {
        setLoading(true);
        setError(null);

        const lessonData = await getLessonById(lessonId);
        if (!lessonData) {
          setError('Lesson not found');
          return;
        }
        setLesson(lessonData);

        const [
          chapterData,
          volumeData,
          lessonsData,
          progressData,
          drillsData,
          quizzesData,
          resourcesData,
          mediaData,
          assignmentsData,
        ] = await Promise.all([
          getChapterById(lessonData.chapterId),
          getVolumeById(lessonData.volumeId),
          getChapterLessons(lessonData.chapterId),
          getUserProgress(user.uid, lessonData.volumeId),
          getDrillsByLesson(lessonId),
          getQuizzesByLesson(lessonId),
          getResourcesByLesson(lessonId),
          getMediaByLesson(lessonId),
          getLessonAssignments(lessonId),
        ]);

        setChapter(chapterData);
        setVolume(volumeData);
        setChapterLessons(lessonsData);
        setProgress(progressData);
        setLessonDrills(drillsData);
        setLessonQuizzes(quizzesData);
        setLessonResources(resourcesData);
        setLessonMedia(mediaData);
        setLessonAssignments(assignmentsData);
      } catch (err) {
        console.error('Error fetching lesson:', err);
        setError('Failed to load lesson. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [lessonId, user]);

  useEffect(() => {
    if (!flashcardSourceText && extractTextFromLesson) {
      setFlashcardSourceText(extractTextFromLesson);
    }
  }, [extractTextFromLesson, flashcardSourceText]);

  const generateFlashcards = async () => {
    if (!user || !lesson) return;
    if (!flashcardSourceText.trim()) {
      toast.error('Agrega texto o transcripción para generar flashcards');
      return;
    }
    setGeneratingFlashcards(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/ai/generate-flashcards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: flashcardSourceText,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          volumeId: lesson.volumeId,
          chapterId: lesson.chapterId,
          count: 8,
          target: 'user',
          aiContext: buildClientAIContext({ appUser, courseId, screenType: 'general' }),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || 'No se pudieron generar flashcards');
        return;
      }
      toast.success(`Flashcards generadas: ${data?.count ?? 0}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error generando flashcards');
    } finally {
      setGeneratingFlashcards(false);
    }
  };

  const extractCaptions = async () => {
    if (!user) return;
    if (!flashcardSourceUrl.trim()) {
      toast.error('Pega la URL de YouTube');
      return;
    }
    setExtractingCaptions(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/ai/extract-youtube-captions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          url: flashcardSourceUrl.trim(),
          lang: captionsLang.trim() || 'en',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || 'No se pudieron extraer captions');
        return;
      }
      const text = String(data?.text || '').trim();
      setFlashcardSourceText(text);
      toast.success('Captions extraídos');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error extrayendo captions');
    } finally {
      setExtractingCaptions(false);
    }
  };

  const progressMap = useMemo(() => buildProgressMap(progress), [progress]);

  const sortedChapterLessons = useMemo(() => {
    return [...chapterLessons].sort((a, b) => (a.order || a.lessonNumber) - (b.order || b.lessonNumber));
  }, [chapterLessons]);

  const lessonIndex = useMemo(() => {
    return sortedChapterLessons.findIndex((l) => l.id === lessonId);
  }, [sortedChapterLessons, lessonId]);

  const chapterUnlocked = true;
  const status: LessonStatus = useMemo(() => {
    if (!lesson) return 'locked';
    const idx = lessonIndex >= 0 ? lessonIndex : 0;
    return getLessonStatus(lesson, idx, sortedChapterLessons, progressMap, chapterUnlocked);
  }, [lesson, lessonIndex, sortedChapterLessons, progressMap]);

  const isLocked = status === 'locked';

  // Check if lesson has paginated content
  const hasPaginatedContent = lesson?.contentPages && lesson.contentPages.length > 0;

  const hasLessonContent = hasPaginatedContent || lessonAssignments.length > 0;

  const contentTabs = [
    ...(hasLessonContent ? [{ id: 'content', label: 'Overview', icon: FileText, count: 0, color: 'text-[#00f3ff]' }] : []),
    { id: 'drills', label: 'Drills', icon: Zap, count: lessonDrills.length, color: 'text-[#ffa500]' },
    { id: 'quizzes', label: 'Quizzes', icon: Target, count: lessonQuizzes.length, color: 'text-[#ff0033]' },
    { id: 'resources', label: 'Resources', icon: FileText, count: lessonResources.length, color: 'text-[#00f3ff]' },
    { id: 'media', label: 'Media', icon: ImageIcon, count: lessonMedia.length, color: 'text-[#00f3ff]' },
  ];

  const visibleTabs = contentTabs.filter((tab) => tab.id === 'content' || tab.count > 0);

  useEffect(() => {
    const mode = (searchParams.get('mode') || '').toLowerCase();
    if (mode === 'forge' && lessonDrills.length > 0) {
      setActiveTab('drills');
      return;
    }
    if (mode === 'perform' && lessonQuizzes.length > 0) {
      setActiveTab('quizzes');
      return;
    }
    if (mode === 'acquire' && hasLessonContent) {
      setActiveTab('content');
      return;
    }
    if (hasLessonContent) {
      setActiveTab('content');
      return;
    }
    if (lessonDrills.length > 0) {
      setActiveTab('drills');
      return;
    }
    if (lessonQuizzes.length > 0) {
      setActiveTab('quizzes');
      return;
    }
    if (lessonResources.length > 0) {
      setActiveTab('resources');
      return;
    }
    if (lessonMedia.length > 0) {
      setActiveTab('media');
    }
  }, [searchParams, hasLessonContent, lessonDrills.length, lessonQuizzes.length, lessonResources.length, lessonMedia.length]);

  return (
    <div className="space-y-6 font-mono max-w-3xl mx-auto pb-16">
      <div className="flex items-center gap-4 border-b border-zinc-800 pb-4">
        <Link href={chapter ? `/${courseId}/chapter/${chapter.id}` : `/${courseId}/curriculum`}>
          <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-[#00f3ff]">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-[#00f3ff] animate-spin" />
          <span className="ml-3 text-zinc-400">Loading lesson...</span>
        </div>
      )}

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

      {!loading && !error && lesson && (
        <>
          <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold tracking-wider text-[#00f3ff]">
                    LESSON {lesson.lessonNumber || (lessonIndex >= 0 ? lessonIndex + 1 : '')}
                  </span>
                  {lesson.mode && (
                    <span
                      className={cn(
                        'text-[10px] font-bold px-1.5 py-0.5 rounded border',
                        lesson.mode === 'ACQUIRE' && 'bg-[#00f3ff]/10 text-[#00f3ff] border-[#00f3ff]/30',
                        lesson.mode === 'FORGE' && 'bg-[#ffa500]/10 text-[#ffa500] border-[#ffa500]/30',
                        lesson.mode === 'PERFORM' && 'bg-[#ff0033]/10 text-[#ff0033] border-[#ff0033]/30',
                      )}
                    >
                      {lesson.mode}
                    </span>
                  )}
                  {lesson.estimatedMinutes && (
                    <span className="flex items-center gap-1 text-xs text-zinc-500">
                      <Clock className="w-3 h-3" />
                      {lesson.estimatedMinutes} min
                    </span>
                  )}
                  {isLocked && (
                    <span className="flex items-center gap-1 text-xs text-zinc-600">
                      <Lock className="w-3 h-3" />
                      LOCKED
                    </span>
                  )}
                </div>

                <h1 className="text-lg font-bold text-zinc-100 mt-2 break-words">{lesson.title}</h1>
                {lesson.description && <p className="text-sm text-zinc-400 mt-2">{lesson.description}</p>}
                {volume && chapter && (
                  <p className="text-xs text-zinc-600 mt-3">
                    Vol {volume.volumeNumber} · Ch {chapter.chapterNumber}
                  </p>
                )}
              </div>
            </div>
          </div>

          {isLocked ? (
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-6 text-center">
              <BookOpen className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-400">Esta lección está bloqueada.</p>
              <p className="text-zinc-500 text-sm mt-1">Completa la lección anterior para desbloquearla.</p>
              <Link href={chapter ? `/${courseId}/chapter/${chapter.id}` : `/${courseId}/curriculum`} className="inline-block mt-4">
                <Button variant="outline" className="font-mono text-xs">
                  Volver al capítulo
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="text-xs text-zinc-500">
                    Pega texto o transcripción (video/lectura) para generar flashcards.
                  </div>
                  <Button
                    size="sm"
                    onClick={generateFlashcards}
                    disabled={generatingFlashcards || !flashcardSourceText.trim()}
                    className="bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/30 hover:bg-[#00f3ff]/30 rounded-lg"
                  >
                    {generatingFlashcards ? (
                      <>
                        <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                        Generando...
                      </>
                    ) : (
                      <>
                        <Zap className="w-3 h-3 mr-2" />
                        Generar flashcards
                      </>
                    )}
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    value={flashcardSourceUrl}
                    onChange={(e) => setFlashcardSourceUrl(e.target.value)}
                    placeholder="https://youtube.com/..."
                    className="font-mono text-xs"
                  />
                  <Input
                    value={captionsLang}
                    onChange={(e) => setCaptionsLang(e.target.value)}
                    placeholder="en"
                    className="w-16 font-mono text-xs"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={extractCaptions}
                    disabled={extractingCaptions || !flashcardSourceUrl.trim()}
                    className="font-mono text-xs"
                  >
                    {extractingCaptions ? (
                      <>
                        <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                        Extracting...
                      </>
                    ) : (
                      'Extraer'
                    )}
                  </Button>
                </div>
                <Textarea
                  value={flashcardSourceText}
                  onChange={(e) => setFlashcardSourceText(e.target.value)}
                  placeholder="Pega aquí la transcripción del video o el texto..."
                  className="min-h-[140px] font-mono text-xs"
                />
              </div>

              {visibleTabs.length > 1 && (
                <ContentTabs tabs={visibleTabs} activeTab={activeTab} onTabChange={setActiveTab} />
              )}

              <div className="min-h-[200px]">
                {activeTab === 'content' && hasLessonContent && user && (
                  <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-6">
                    <h2 className="text-xs font-bold tracking-wider text-[#00f3ff] mb-4">LESSON CONTENT</h2>
                    {hasPaginatedContent ? (
                      <PaginatedLessonContent
                        lesson={lesson}
                        userId={user.uid}
                        assignments={lessonAssignments}
                        courseId={courseId}
                      />
                    ) : (
                      <ContentFlow
                        assignments={lessonAssignments}
                        courseId={courseId}
                        showAll
                      />
                    )}
                  </div>
                )}

                {activeTab === 'drills' && (
                  <DrillsSection
                    drills={lessonDrills}
                    courseId={courseId}
                    title="LESSON DRILLS"
                    emptyMessage="No lesson drills available yet."
                  />
                )}

                {activeTab === 'quizzes' && (
                  <QuizzesSection
                    quizzes={lessonQuizzes}
                    courseId={courseId}
                    title="LESSON QUIZZES"
                    emptyMessage="No lesson quizzes available yet."
                  />
                )}

                {activeTab === 'resources' && (
                  <ResourcesSection
                    resources={lessonResources}
                    title="LESSON RESOURCES"
                    emptyMessage="No lesson resources available yet."
                  />
                )}

                {activeTab === 'media' && (
                  <MediaGallery
                    media={lessonMedia}
                    title="LESSON MEDIA"
                    emptyMessage="No lesson media available yet."
                  />
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
