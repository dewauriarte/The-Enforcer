'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  FileText,
  GraduationCap,
  Plus,
  Save,
  Eye,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Loader2,
  Settings,
  Target,
  Zap,
  HelpCircle,
  Video,
  Music,
  Image as ImageIcon,
  FileIcon,
  Globe,
  Layers,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/lib/firebase/auth';
import { buildClientAIContext } from '@/lib/ai/client-context';
import {
  getLesson,
  getChapter,
  getVolume,
  getDrills,
  getQuizzes,
  getMediaAssets,
  getResources,
  updateLesson,
  createDrill,
  updateDrill,
  deleteDrill,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  createResource,
  updateResource,
  deleteResource,
  uploadMedia,
  createExternalMedia,
  deleteMediaAsset,
  updateMediaAsset,
} from '@/lib/firebase/admin';
import { PageEditor } from '@/components/admin/page-editor';
import { ContentAssigner } from '@/components/admin/content-assigner';
import { AssignedContentList } from '@/components/admin/assigned-content-list';
import { getLessonAssignments } from '@/lib/firebase/assignments';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import { SortableObjectiveItem } from '@/components/admin/sortable-objective-item';
import { SortableMediaTile } from '@/components/admin/sortable-media-tile';
import { SortableDrillCard } from '@/components/admin/sortable-drill-card';
import { SortableQuizCard } from '@/components/admin/sortable-quiz-card';
import { SortableResourceCard } from '@/components/admin/sortable-resource-card';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';


// Import shared tab components
import { DrillsTabContent } from '@/components/admin/shared/drills-tab-content';
import { QuizzesTabContent } from '@/components/admin/shared/quizzes-tab-content';
import { ResourcesTabContent } from '@/components/admin/shared/resources-tab-content';
import { MediaTabContent } from '@/components/admin/shared/media-tab-content';

// Import extracted local components
import { LessonSettingsTab, LessonDialogs } from './_components';

import type { Volume, Chapter, Lesson, Drill, Quiz, MediaAsset, ResourceItem, ContentStatus, SessionMode, ContentPage } from '@/types';
import { cn } from '@/lib/utils';

interface ObjectiveItem {
  id: string;
  text: string;
}

// Helper functions
const getMediaIcon = (type: string) => {
  switch (type) {
    case 'video': return <Video className="h-4 w-4 text-purple-400" />;
    case 'audio': return <Music className="h-4 w-4 text-blue-400" />;
    case 'image': return <ImageIcon className="h-4 w-4 text-green-400" />;
    default: return <FileIcon className="h-4 w-4 text-muted-foreground" />;
  }
};

const getModeColor = (m: SessionMode) => {
  switch (m) {
    case 'ACQUIRE': return 'text-blue-400';
    case 'FORGE': return 'text-yellow-400';
    case 'PERFORM': return 'text-terminal-red';
  }
};

export default function LessonEditorPage() {
  const params = useParams();
  const router = useRouter();
  const { user, appUser } = useAuth();
  const lessonId = params.lessonId as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generatingFlashcards, setGeneratingFlashcards] = useState(false);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [volume, setVolume] = useState<Volume | null>(null);
  const [availableDrills, setAvailableDrills] = useState<Drill[]>([]);
  const [availableQuizzes, setAvailableQuizzes] = useState<Quiz[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [objectives, setObjectives] = useState<ObjectiveItem[]>([{ id: uuidv4(), text: '' }]);

  // Collapsible sections
  const [sectionsOpen, setSectionsOpen] = useState({
    info: true,
    content: true,
    lessonContent: true,
    mode: true,
    objectives: true,
    exercises: true,
    resources: true,
    media: true,
  });

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contentPages, setContentPages] = useState<ContentPage[]>([]);
  const [lessonNumber, setLessonNumber] = useState(1);
  const [mode, setMode] = useState<SessionMode>('ACQUIRE');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [status, setStatus] = useState<ContentStatus>('draft');
  const [hasChanges, setHasChanges] = useState(false);

  // Dialog states
  const [drillCreatorOpen, setDrillCreatorOpen] = useState(false);
  const [quizBuilderOpen, setQuizBuilderOpen] = useState(false);
  const [resourceBuilderOpen, setResourceBuilderOpen] = useState(false);
  const [mediaUploaderOpen, setMediaUploaderOpen] = useState(false);
  const [drillAIGeneratorOpen, setDrillAIGeneratorOpen] = useState(false);
  const [quizAIGeneratorOpen, setQuizAIGeneratorOpen] = useState(false);

  // Preview state
  const [quizPreviewOpen, setQuizPreviewOpen] = useState(false);
  const [previewQuiz, setPreviewQuiz] = useState<Quiz | null>(null);
  const [drillPreviewOpen, setDrillPreviewOpen] = useState(false);
  const [previewDrill, setPreviewDrill] = useState<Drill | null>(null);
  const [mediaPreviewOpen, setMediaPreviewOpen] = useState(false);
  const [previewMedia, setPreviewMedia] = useState<MediaAsset | null>(null);

  // Editing state
  const [editingDrill, setEditingDrill] = useState<Drill | null>(null);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [editingResource, setEditingResource] = useState<ResourceItem | null>(null);
  const [editingMedia, setEditingMedia] = useState<MediaAsset | null>(null);

  // Delete confirmations
  const [deleteDrillDialog, setDeleteDrillDialog] = useState<Drill | null>(null);
  const [deleteQuizDialog, setDeleteQuizDialog] = useState<Quiz | null>(null);
  const [deleteResourceDialog, setDeleteResourceDialog] = useState<ResourceItem | null>(null);
  const [deleteMediaDialog, setDeleteMediaDialog] = useState<MediaAsset | null>(null);

  // Content assignments
  const [assignments, setAssignments] = useState<import('@/types').ContentAssignment[]>([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(true);
  const [assignerOpen, setAssignerOpen] = useState(false);
  const [assignerInitialPhase, setAssignerInitialPhase] = useState<'before' | 'during' | 'after' | undefined>();
  const [assignerInitialPage, setAssignerInitialPage] = useState<number | undefined>();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const loadData = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const lessonData = await getLesson(lessonId);
      if (lessonData) {
        setLesson(lessonData);
        setTitle(lessonData.title);
        setDescription(lessonData.description || '');
        setContentPages(lessonData.contentPages || []);
        setLessonNumber(lessonData.lessonNumber);
        setMode(lessonData.mode);
        setEstimatedMinutes(lessonData.estimatedMinutes);
        setObjectives(lessonData.objectives?.length
          ? lessonData.objectives.map((text) => ({ id: uuidv4(), text }))
          : [{ id: uuidv4(), text: '' }]
        );
        setStatus(lessonData.status);

        const [chapterData, drillsData, quizzesData, resourcesData, mediaData] = await Promise.all([
          getChapter(lessonData.chapterId),
          getDrills({ lessonId }),
          getQuizzes({ lessonId }),
          getResources({ lessonId }),
          getMediaAssets({ lessonId }),
        ]);

        setChapter(chapterData);
        setAvailableDrills(drillsData);
        setAvailableQuizzes(quizzesData);
        setResources(resourcesData);
        setMedia(mediaData);

        if (chapterData) {
          const volumeData = await getVolume(chapterData.volumeId);
          setVolume(volumeData);
        }
      }
    } catch (error) {
      console.error('Error loading lesson:', error);
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => { loadData(); }, [loadData]);

  // Load content assignments
  const loadAssignments = useCallback(async () => {
    setAssignmentsLoading(true);
    try {
      const data = await getLessonAssignments(lessonId);
      setAssignments(data);
    } catch (error) {
      console.error('Error loading assignments:', error);
    } finally {
      setAssignmentsLoading(false);
    }
  }, [lessonId]);

  useEffect(() => { loadAssignments(); }, [loadAssignments]);

  // Track changes
  useEffect(() => {
    if (!lesson) return;
    const changed =
      title !== lesson.title ||
      description !== (lesson.description || '') ||
      JSON.stringify(contentPages) !== JSON.stringify(lesson.contentPages || []) ||
      lessonNumber !== lesson.lessonNumber ||
      mode !== lesson.mode ||
      estimatedMinutes !== lesson.estimatedMinutes ||
      status !== lesson.status ||
      JSON.stringify(objectives.filter((o) => o.text.trim()).map((o) => o.text)) !== JSON.stringify(lesson.objectives || []);
    setHasChanges(changed);
  }, [lesson, title, description, contentPages, lessonNumber, mode, estimatedMinutes, status, objectives]);

  const handleSave = async () => {
    if (!appUser || !lesson) return;
    setSaving(true);
    try {
      await updateLesson(lessonId, {
        title: title.trim(),
        description: description.trim(),
        contentPages,
        lessonNumber,
        mode,
        estimatedMinutes,
        objectives: objectives.filter((o) => o.text.trim()).map((o) => o.text),
        status,
        order: lessonNumber,
      }, appUser.id);
      setHasChanges(false);
      loadData(false);
    } catch (error) {
      console.error('Error saving lesson:', error);
    } finally {
      setSaving(false);
    }
  };

  const extractFlashcardSourceText = useCallback(() => {
    // Extract text from all content pages
    const parts: string[] = [];
    for (const page of contentPages) {
      if (page.content) parts.push(page.content);
    }
    return parts.join('\n\n').trim();
  }, [contentPages]);

  const handleGenerateFlashcards = async () => {
    if (!user || !appUser || !lesson) return;
    const sourceText = extractFlashcardSourceText();
    if (!sourceText) {
      toast.error('No hay contenido para generar flashcards');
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
          content: sourceText,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          volumeId: lesson.volumeId,
          chapterId: lesson.chapterId,
          count: 12,
          target: 'global',
          aiContext: buildClientAIContext({ appUser, courseId: chapter?.courseId, screenType: 'general' }),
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

  // Objectives handlers
  const addObjective = () => setObjectives([...objectives, { id: uuidv4(), text: '' }]);
  const removeObjective = (index: number) => {
    if (objectives.length > 1) setObjectives(objectives.filter((_, i) => i !== index));
  };
  const updateObjective = (index: number, value: string) => {
    const newObjectives = [...objectives];
    newObjectives[index] = { ...newObjectives[index], text: value };
    setObjectives(newObjectives);
  };
  const handleObjectiveDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = objectives.findIndex((o) => o.id === active.id);
    const newIndex = objectives.findIndex((o) => o.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) setObjectives(arrayMove(objectives, oldIndex, newIndex));
  };

  // Drag end handlers
  const handleMediaDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !appUser) return;
    const activeIdStr = String(active.id).replace(/^(media-|overview-media-)/, '');
    const overIdStr = String(over.id).replace(/^(media-|overview-media-)/, '');
    const oldIndex = media.findIndex((m) => m.id === activeIdStr);
    const newIndex = media.findIndex((m) => m.id === overIdStr);
    if (oldIndex === -1 || newIndex === -1) return;
    const newMedia = arrayMove(media, oldIndex, newIndex);
    setMedia(newMedia);
    try {
      await Promise.all(newMedia.map((item, index) =>
        item.order !== index ? updateMediaAsset(item.id, { order: index }, appUser.id) : Promise.resolve()
      ));
      toast.success('Media order updated');
    } catch (error) {
      console.error('Error reordering media:', error);
      setMedia(media);
      toast.error('Failed to update media order');
    }
  };

  const handleDrillDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !appUser) return;
    setAvailableDrills((items) => {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      const newItems = arrayMove(items, oldIndex, newIndex);
      newItems.forEach((item, index) => {
        if (item.order !== index) updateDrill(item.id, { order: index }, appUser.id);
      });
      return newItems;
    });
  };

  const handleQuizDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !appUser) return;
    setAvailableQuizzes((items) => {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      const newItems = arrayMove(items, oldIndex, newIndex);
      newItems.forEach((item, index) => {
        if (item.order !== index) updateQuiz(item.id, { order: index }, appUser.id);
      });
      return newItems;
    });
  };

  const handleResourceDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !appUser) return;
    setResources((items) => {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      const newItems = arrayMove(items, oldIndex, newIndex);
      newItems.forEach((item, index) => {
        if (item.order !== index) updateResource(item.id, { order: index }, appUser.id);
      });
      return newItems;
    });
  };

  // CRUD handlers
  const handleSaveDrill = async (drillData: Omit<Drill, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => {
    if (!appUser || !chapter) return;
    if (editingDrill) {
      await updateDrill(editingDrill.id, { ...drillData, courseId: chapter.courseId }, appUser.id);
    } else {
      await createDrill({ ...drillData, volumeId: chapter.volumeId, chapterId: chapter.id, lessonId, courseId: chapter.courseId }, appUser.id);
    }
    setEditingDrill(null);
    setDrillCreatorOpen(false);
    loadData(false);
  };

  const handleDeleteDrill = async () => {
    if (!deleteDrillDialog || !appUser) return;
    await deleteDrill(deleteDrillDialog.id, appUser.id);
    setDeleteDrillDialog(null);
    loadData(false);
  };

  const openEditDrill = (drill: Drill) => {
    setEditingDrill(drill);
    setDrillCreatorOpen(true);
  };

  const handleSaveQuiz = async (quizData: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => {
    if (!appUser || !chapter) return;
    if (editingQuiz) {
      await updateQuiz(editingQuiz.id, { ...quizData, courseId: chapter.courseId }, appUser.id);
    } else {
      await createQuiz({ ...quizData, volumeId: chapter.volumeId, chapterId: chapter.id, lessonId, courseId: chapter.courseId }, appUser.id);
    }
    setEditingQuiz(null);
    setQuizBuilderOpen(false);
    loadData(false);
  };

  const handleDeleteQuiz = async () => {
    if (!deleteQuizDialog || !appUser) return;
    await deleteQuiz(deleteQuizDialog.id, appUser.id);
    setDeleteQuizDialog(null);
    loadData(false);
  };

  const openEditQuiz = (quiz: Quiz) => {
    setEditingQuiz(quiz);
    setQuizBuilderOpen(true);
  };

  const handleSaveResource = async (resourceData: Omit<ResourceItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => {
    if (!appUser || !chapter) return;
    if (editingResource) {
      await updateResource(editingResource.id, { ...resourceData, courseId: chapter.courseId }, appUser.id);
    } else {
      await createResource({ ...resourceData, volumeId: chapter.volumeId, chapterId: chapter.id, lessonId, courseId: chapter.courseId }, appUser.id);
    }
    setEditingResource(null);
    setResourceBuilderOpen(false);
    loadData(false);
  };

  const handleDeleteResource = async () => {
    if (!deleteResourceDialog || !appUser) return;
    await deleteResource(deleteResourceDialog.id, appUser.id);
    setDeleteResourceDialog(null);
    loadData(false);
  };

  const openEditResource = (resource: ResourceItem) => {
    setEditingResource(resource);
    setResourceBuilderOpen(true);
  };

  const handleUploadMedia = async (file: File | null, metadata: Partial<MediaAsset>) => {
    if (!appUser || !chapter) return;
    try {
      if (editingMedia) {
        await updateMediaAsset(editingMedia.id, metadata, appUser.id);
      } else if (file) {
        await uploadMedia(file, { ...metadata, volumeId: chapter.volumeId, chapterId: chapter.id, lessonId } as Omit<MediaAsset, 'id' | 'url' | 'createdAt' | 'updatedAt' | 'fileSize' | 'mimeType'>, appUser.id);
      } else {
        await createExternalMedia({ ...metadata, volumeId: chapter.volumeId, chapterId: chapter.id, lessonId } as Omit<MediaAsset, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>, appUser.id);
      }
      setMediaUploaderOpen(false);
      setEditingMedia(null);
      loadData(false);
    } catch (error) {
      console.error('Error uploading media:', error);
      throw error;
    }
  };

  const openEditMedia = (m: MediaAsset) => {
    setEditingMedia(m);
    setMediaUploaderOpen(true);
  };

  const handleDeleteMedia = async () => {
    if (!deleteMediaDialog || !appUser) return;
    await deleteMediaAsset(deleteMediaDialog.id, appUser.id);
    setDeleteMediaDialog(null);
    loadData(false);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="font-mono text-muted-foreground">Lesson not found</p>
        <Button variant="outline" className="mt-4 font-mono text-xs" onClick={() => router.push('/admin/curriculum')}>
          <ArrowLeft className="mr-2 h-4 w-4" />Back to Curriculum
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 mt-1 md:mt-0"
            onClick={() => router.push(`/admin/curriculum/chapters/${lesson.chapterId}`)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="min-w-0 flex-1 space-y-1">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
              <Link href="/admin/curriculum" className="hover:text-foreground">
                Curriculum
              </Link>
              <ChevronRight className="h-3 w-3" />
              <Link href={`/admin/curriculum/volumes/${lesson.volumeId}`} className="hover:text-foreground">
                Vol {volume?.volumeNumber}
              </Link>
              <ChevronRight className="h-3 w-3" />
              <Link href={`/admin/curriculum/chapters/${lesson.chapterId}`} className="hover:text-foreground">
                Ch {chapter?.chapterNumber}
              </Link>
              <ChevronRight className="h-3 w-3" />
              <span className="text-foreground">Lesson {lessonNumber}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 shrink-0">
                <GraduationCap className={cn('h-5 w-5', getModeColor(mode))} />
                <h1 className={cn('font-mono text-lg md:text-xl font-bold whitespace-nowrap', getModeColor(mode))}>
                  Lesson {lessonNumber}
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="font-mono text-[10px] md:text-xs whitespace-nowrap">
                  {estimatedMinutes} min
                </Badge>
                <Badge variant="outline" className={cn('font-mono text-[10px] md:text-xs whitespace-nowrap', getModeColor(mode))}>
                  {mode}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    'font-mono text-[10px] md:text-xs whitespace-nowrap',
                    status === 'published' && 'text-terminal-green',
                    status === 'draft' && 'text-yellow-400',
                    status === 'archived' && 'text-muted-foreground'
                  )}
                >
                  {status}
                </Badge>
              </div>
            </div>
            <p className="font-mono text-xs md:text-sm text-muted-foreground line-clamp-2 md:line-clamp-1 break-words">
              {title}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pl-12 md:pl-0">
          {hasChanges && (
            <span className="font-mono text-[10px] md:text-xs text-yellow-400 animate-pulse whitespace-nowrap">
              Unsaved changes
            </span>
          )}
          <Button
            onClick={handleSave}
            disabled={saving || !hasChanges}
            className="font-mono text-xs w-auto"
            size="sm"
          >
            <Save className="mr-2 h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <div className="w-full overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
          <TabsList className="inline-flex w-auto h-auto p-1 bg-muted/50 rounded-lg md:w-full md:flex-wrap md:justify-start">
            <TabsTrigger value="overview" className="text-xs px-3 py-1.5 h-8"><Eye className="mr-1.5 h-3.5 w-3.5" />Overview</TabsTrigger>
            <TabsTrigger value="content" className="text-xs px-3 py-1.5 h-8"><FileText className="mr-1.5 h-3.5 w-3.5" />Content</TabsTrigger>
            <TabsTrigger value="drills" className="text-xs px-3 py-1.5 h-8"><Zap className="mr-1.5 h-3.5 w-3.5" />Drills ({availableDrills.length})</TabsTrigger>
            <TabsTrigger value="quizzes" className="text-xs px-3 py-1.5 h-8"><HelpCircle className="mr-1.5 h-3.5 w-3.5" />Quizzes ({availableQuizzes.length})</TabsTrigger>
            <TabsTrigger value="resources" className="text-xs px-3 py-1.5 h-8"><Globe className="mr-1.5 h-3.5 w-3.5" />Resources ({resources.length})</TabsTrigger>
            <TabsTrigger value="media" className="text-xs px-3 py-1.5 h-8"><ImageIcon className="mr-1.5 h-3.5 w-3.5" />Media ({media.length})</TabsTrigger>
            <TabsTrigger value="settings" className="text-xs px-3 py-1.5 h-8"><Settings className="mr-1.5 h-3.5 w-3.5" />Settings</TabsTrigger>
          </TabsList>
        </div>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          {/* Lesson Info */}
          <Collapsible open={sectionsOpen.info} onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, info: open }))}>
            <Card>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-mono text-sm flex items-center gap-2">
                      <FileText className={cn('h-4 w-4', getModeColor(mode))} />
                      LESSON INFORMATION
                    </CardTitle>
                    {sectionsOpen.info ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-4 pt-0">
                  <div className="space-y-2">
                    <Label className="font-mono text-xs">Title</Label>
                    <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Lesson title..." className="font-mono text-sm" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-mono text-xs">Description</Label>
                    <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Lesson description..." className="font-mono text-sm min-h-[80px]" />
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <Badge variant="outline" className={cn('font-mono', getModeColor(mode))}>{mode}</Badge>
                    <Badge variant="outline" className="font-mono">{estimatedMinutes} min</Badge>
                    <Badge variant="outline" className={cn('font-mono', status === 'published' && 'text-terminal-green', status === 'draft' && 'text-yellow-400')}>{status}</Badge>
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Lesson Content Preview */}
          <Collapsible open={sectionsOpen.lessonContent} onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, lessonContent: open }))}>
            <Card>
                <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                        <div className="flex items-center justify-between">
                            <CardTitle className="font-mono text-sm flex items-center gap-2">
                                <BookOpen className="h-4 w-4 text-purple-400" />
                                LESSON CONTENT PREVIEW
                            </CardTitle>
                            {sectionsOpen.lessonContent ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </div>
                        <CardDescription className="font-mono text-xs mt-1">
                            {contentPages.length} {contentPages.length === 1 ? 'page' : 'pages'}
                        </CardDescription>
                    </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <CardContent>
                        {contentPages.length === 0 ? (
                            <p className="font-mono text-xs text-muted-foreground text-center py-4 border border-dashed rounded-lg">
                                No content pages created yet.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {contentPages.map((page, idx) => (
                                    <div key={page.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30 border">
                                        <Badge variant="outline" className="font-mono text-xs h-6 w-6 flex items-center justify-center shrink-0">
                                            {idx + 1}
                                        </Badge>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-mono text-xs font-bold truncate">{page.label || `Page ${idx + 1}`}</p>
                                            {page.content && (
                                                <p className="font-mono text-[10px] text-muted-foreground truncate">
                                                    {page.content.substring(0, 80)}...
                                                </p>
                                            )}
                                        </div>
                                        {page.estimatedMinutes && (
                                            <Badge variant="secondary" className="font-mono text-[10px] shrink-0">
                                                {page.estimatedMinutes} min
                                            </Badge>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Content Summary Stats */}
          <Collapsible open={sectionsOpen.content} onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, content: open }))}>
            <Card>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-mono text-sm flex items-center gap-2">
                      <Layers className="h-4 w-4 text-purple-400" />CONTENT SUMMARY
                    </CardTitle>
                    {sectionsOpen.content ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="pt-0">
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                    <div className="bg-purple-400/10 rounded-lg p-3 text-center">
                      <FileText className="h-5 w-5 text-purple-400 mx-auto mb-1" />
                      <p className="font-mono text-xl font-bold">{contentPages.length}</p>
                      <p className="font-mono text-xs text-muted-foreground">Pages</p>
                    </div>
                    <div className="bg-orange-400/10 rounded-lg p-3 text-center">
                      <Zap className="h-5 w-5 text-orange-400 mx-auto mb-1" />
                      <p className="font-mono text-xl font-bold">{availableDrills.length}</p>
                      <p className="font-mono text-xs text-muted-foreground">Drills</p>
                    </div>
                    <div className="bg-green-400/10 rounded-lg p-3 text-center">
                      <HelpCircle className="h-5 w-5 text-green-400 mx-auto mb-1" />
                      <p className="font-mono text-xl font-bold">{availableQuizzes.length}</p>
                      <p className="font-mono text-xs text-muted-foreground">Quizzes</p>
                    </div>
                    <div className="bg-cyan-400/10 rounded-lg p-3 text-center">
                      <Globe className="h-5 w-5 text-cyan-400 mx-auto mb-1" />
                      <p className="font-mono text-xl font-bold">{resources.length}</p>
                      <p className="font-mono text-xs text-muted-foreground">Resources</p>
                    </div>
                    <div className="bg-pink-400/10 rounded-lg p-3 text-center">
                      <ImageIcon className="h-5 w-5 text-pink-400 mx-auto mb-1" />
                      <p className="font-mono text-xl font-bold">{media.length}</p>
                      <p className="font-mono text-xs text-muted-foreground">Media</p>
                    </div>
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Learning Objectives */}
          <Collapsible open={sectionsOpen.objectives} onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, objectives: open }))}>
            <Card>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-mono text-sm flex items-center gap-2">
                      <Target className="h-4 w-4 text-terminal-green" />LEARNING OBJECTIVES ({objectives.filter((o) => o.text.trim()).length})
                    </CardTitle>
                    {sectionsOpen.objectives ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="pt-0 space-y-2">
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleObjectiveDragEnd}>
                    <SortableContext items={objectives.map((o) => o.id)} strategy={verticalListSortingStrategy}>
                      {objectives.map((obj, index) => (
                        <SortableObjectiveItem key={obj.id} id={obj.id} value={obj.text} index={index} onChange={(value) => updateObjective(index, value)} onDelete={() => removeObjective(index)} disabled={objectives.length <= 1} />
                      ))}
                    </SortableContext>
                  </DndContext>
                  <Button variant="outline" size="sm" className="w-full font-mono text-xs mt-2" onClick={addObjective}>
                    <Plus className="mr-2 h-3 w-3" />Add Objective
                  </Button>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Exercises & Quizzes Summary */}
          <Collapsible open={sectionsOpen.exercises} onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, exercises: open }))}>
            <Card>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-mono text-sm flex items-center gap-2">
                      <Zap className="h-4 w-4 text-orange-400" />EXERCISES & QUIZZES ({availableDrills.length + availableQuizzes.length})
                    </CardTitle>
                    {sectionsOpen.exercises ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="pt-0 space-y-4">
                  {/* Drills */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between border-b border-orange-400/30 pb-2">
                      <h4 className="font-mono text-xs text-orange-400 font-bold flex items-center gap-1">
                        📚 DRILLS <span className="text-muted-foreground font-normal">(Practice)</span>
                      </h4>
                      <Badge variant="outline" className="font-mono text-xs">{availableDrills.length} total</Badge>
                    </div>
                    {availableDrills.length === 0 ? (
                      <p className="font-mono text-xs text-muted-foreground py-2 text-center border border-dashed rounded-lg">No drills assigned</p>
                    ) : (
                      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDrillDragEnd}>
                        <SortableContext items={availableDrills.map((d) => `overview-${d.id}`)} strategy={rectSortingStrategy}>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {availableDrills.slice(0, 5).map((drill) => (
                              <SortableDrillCard key={drill.id} id={`overview-${drill.id}`} drill={drill} onEdit={openEditDrill} onDelete={setDeleteDrillDialog} onPreview={(d) => { setPreviewDrill(d); setDrillPreviewOpen(true); }} />
                            ))}
                            {availableDrills.length > 5 && (
                              <div className="flex items-center justify-center border border-dashed rounded-lg p-4">
                                <p className="font-mono text-xs text-muted-foreground">+{availableDrills.length - 5} more</p>
                              </div>
                            )}
                          </div>
                        </SortableContext>
                      </DndContext>
                    )}
                  </div>
                  <Separator />
                  {/* Quizzes */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between border-b border-green-400/30 pb-2">
                      <h4 className="font-mono text-xs text-green-400 font-bold flex items-center gap-1">
                        📝 QUIZZES <span className="text-muted-foreground font-normal">(Assessment)</span>
                      </h4>
                      <Badge variant="outline" className="font-mono text-xs">{availableQuizzes.length} total</Badge>
                    </div>
                    {availableQuizzes.length === 0 ? (
                      <p className="font-mono text-xs text-muted-foreground py-2 text-center border border-dashed rounded-lg">No quizzes assigned</p>
                    ) : (
                      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleQuizDragEnd}>
                        <SortableContext items={availableQuizzes.map((q) => `overview-${q.id}`)} strategy={rectSortingStrategy}>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {availableQuizzes.slice(0, 5).map((quiz) => (
                              <SortableQuizCard key={quiz.id} id={`overview-${quiz.id}`} quiz={quiz} onEdit={openEditQuiz} onDelete={setDeleteQuizDialog} onPreview={(q) => { setPreviewQuiz(q); setQuizPreviewOpen(true); }} />
                            ))}
                            {availableQuizzes.length > 5 && (
                              <div className="flex items-center justify-center border border-dashed rounded-lg p-4">
                                <p className="font-mono text-xs text-muted-foreground">+{availableQuizzes.length - 5} more</p>
                              </div>
                            )}
                          </div>
                        </SortableContext>
                      </DndContext>
                    )}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Resources Summary */}
          <Collapsible open={sectionsOpen.resources} onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, resources: open }))}>
            <Card>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-mono text-sm flex items-center gap-2">
                      <Globe className="h-4 w-4 text-cyan-400" />RESOURCES ({resources.length})
                    </CardTitle>
                    {sectionsOpen.resources ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="pt-0 space-y-2">
                  {resources.length === 0 ? (
                    <p className="font-mono text-xs text-muted-foreground py-2 text-center border border-dashed rounded-lg">No resources</p>
                  ) : (
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleResourceDragEnd}>
                      <SortableContext items={resources.map((r) => `overview-${r.id}`)} strategy={rectSortingStrategy}>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {resources.slice(0, 3).map((resource) => (
                            <SortableResourceCard key={resource.id} id={`overview-${resource.id}`} resource={resource} onEdit={openEditResource} onDelete={setDeleteResourceDialog} />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  )}
                  <Button variant="outline" size="sm" className="w-full font-mono text-xs mt-2" onClick={() => setResourceBuilderOpen(true)}>
                    <Plus className="mr-2 h-3 w-3" />Add Resource
                  </Button>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Media Summary */}
          <Collapsible open={sectionsOpen.media} onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, media: open }))}>
            <Card>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-mono text-sm flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-pink-400" />MEDIA ({media.length})
                    </CardTitle>
                    {sectionsOpen.media ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="pt-0 space-y-2">
                  {media.length === 0 ? (
                    <p className="font-mono text-xs text-muted-foreground py-2 text-center border border-dashed rounded-lg">No media attached</p>
                  ) : (
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleMediaDragEnd}>
                      <SortableContext items={media.map((m) => `overview-media-${m.id}`)} strategy={rectSortingStrategy}>
                        <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                          {media.slice(0, 6).map((item) => (
                            <SortableMediaTile key={item.id} id={`overview-media-${item.id}`} media={item} href={`/admin/media?edit=${item.id}`} onView={(m) => { setPreviewMedia(m); setMediaPreviewOpen(true); }} />
                          ))}
                           {media.length > 6 && (
                            <div className="aspect-square rounded-lg border bg-accent/30 flex items-center justify-center">
                              <span className="font-mono text-xs text-muted-foreground">+{media.length - 6}</span>
                            </div>
                          )}
                        </div>
                      </SortableContext>
                    </DndContext>
                  )}
                  <Button variant="outline" size="sm" className="w-full font-mono text-xs mt-2" onClick={() => setMediaUploaderOpen(true)}>
                    <Plus className="mr-2 h-3 w-3" />Upload Media
                  </Button>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        </TabsContent>

        {/* Content Tab */}
        <TabsContent value="content" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="font-mono text-sm">LESSON CONTENT</CardTitle>
                  <CardDescription className="font-mono text-xs">
                    Create sequential pages for the lesson content
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="font-mono text-xs"
                    onClick={handleGenerateFlashcards}
                    disabled={generatingFlashcards || !lesson}
                  >
                    {generatingFlashcards ? (
                      <>
                        <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Zap className="mr-2 h-3 w-3" />
                        Generate Flashcards
                      </>
                    )}
                  </Button>
                  <Select value={status} onValueChange={(v) => setStatus(v as ContentStatus)}>
                    <SelectTrigger className="w-[150px] font-mono text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft" className="font-mono text-xs">Draft</SelectItem>
                      <SelectItem value="published" className="font-mono text-xs">Published</SelectItem>
                      <SelectItem value="archived" className="font-mono text-xs">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <PageEditor
                pages={contentPages}
                onChange={setContentPages}
                assignments={assignments}
                onAssignContent={(phase, afterPageOrder) => {
                  setAssignerInitialPhase(phase);
                  setAssignerInitialPage(afterPageOrder);
                  setAssignerOpen(true);
                }}
              />

              {/* Content Assignments Section */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between border-t border-zinc-800 pt-4">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#00f3ff]" />
                    <h3 className="font-mono text-sm font-bold text-zinc-200">Contenido Asignado</h3>
                    {assignments.length > 0 && (
                      <Badge variant="secondary" className="font-mono text-[10px] px-1.5">
                        {assignments.length}
                      </Badge>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="font-mono text-xs bg-[#00ff41]/10 text-[#00ff41] border-[#00ff41]/30 hover:bg-[#00ff41]/20"
                    onClick={() => setAssignerOpen(true)}
                  >
                    <Plus className="h-3.5 w-3.5 mr-1.5" />
                    Asignar Contenido
                  </Button>
                </div>
                <p className="font-mono text-[11px] text-zinc-500 -mt-1">
                  Quizzes, drills, recursos y perform tasks vinculados al flujo de esta lección
                </p>

                <AssignedContentList
                  assignments={assignments}
                  contentPages={contentPages}
                  onAssignmentsChange={loadAssignments}
                  userId={appUser?.id || ''}
                  loading={assignmentsLoading}
                />
              </div>
            </CardContent>
          </Card>

          {/* Content Assigner Dialog */}
          {chapter && (
            <ContentAssigner
              assignedTo="lesson"
              volumeId={chapter.volumeId}
              chapterId={chapter.id}
              lessonId={lessonId}
              courseId={chapter.courseId}
              contentPages={contentPages}
              onAssignmentCreated={loadAssignments}
              open={assignerOpen}
              onOpenChange={(open) => {
                setAssignerOpen(open);
                if (!open) {
                  setAssignerInitialPhase(undefined);
                  setAssignerInitialPage(undefined);
                }
              }}
              initialPhase={assignerInitialPhase}
              initialDisplayAfterPage={assignerInitialPage}
            />
          )}
        </TabsContent>

        {/* Drills Tab */}
        <TabsContent value="drills">
          <DrillsTabContent
            drills={availableDrills}
            onCreateDrill={() => { setEditingDrill(null); setDrillCreatorOpen(true); }}
            onEditDrill={openEditDrill}
            onDeleteDrill={setDeleteDrillDialog}
            onPreviewDrill={(d) => { setPreviewDrill(d); setDrillPreviewOpen(true); }}
            onOpenAIGenerator={() => setDrillAIGeneratorOpen(true)}
            onDrillDragEnd={handleDrillDragEnd}
          />
        </TabsContent>

        {/* Quizzes Tab */}
        <TabsContent value="quizzes">
          <QuizzesTabContent
            quizzes={availableQuizzes}
            onCreateQuiz={() => { setEditingQuiz(null); setQuizBuilderOpen(true); }}
            onEditQuiz={openEditQuiz}
            onDeleteQuiz={setDeleteQuizDialog}
            onPreviewQuiz={(q) => { setPreviewQuiz(q); setQuizPreviewOpen(true); }}
            onOpenAIGenerator={() => setQuizAIGeneratorOpen(true)}
            onQuizDragEnd={handleQuizDragEnd}
          />
        </TabsContent>

        {/* Resources Tab */}
        <TabsContent value="resources">
          <ResourcesTabContent
            resources={resources}
            onCreateResource={() => { setEditingResource(null); setResourceBuilderOpen(true); }}
            onEditResource={openEditResource}
            onDeleteResource={setDeleteResourceDialog}
            onResourceDragEnd={handleResourceDragEnd}
          />
        </TabsContent>

        {/* Media Tab */}
        <TabsContent value="media">
          <MediaTabContent
            media={media}
            onUploadMedia={() => setMediaUploaderOpen(true)}
            onEditMedia={openEditMedia}
            onDeleteMedia={setDeleteMediaDialog}
            onPreviewMedia={(m) => { setPreviewMedia(m); setMediaPreviewOpen(true); }}
            onMediaDragEnd={handleMediaDragEnd}
          />
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <LessonSettingsTab
            lessonNumber={lessonNumber}
            setLessonNumber={setLessonNumber}
            mode={mode}
            setMode={setMode}
            status={status}
            setStatus={setStatus}
            estimatedMinutes={estimatedMinutes}
            setEstimatedMinutes={setEstimatedMinutes}
          />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <LessonDialogs
        courseId={chapter?.courseId}
        volumeId={chapter?.volumeId || ''}
        chapterId={chapter?.id || ''}
        lessonId={lessonId}
        drillCreatorOpen={drillCreatorOpen}
        setDrillCreatorOpen={setDrillCreatorOpen}
        editingDrill={editingDrill}
        setEditingDrill={setEditingDrill}
        handleSaveDrill={handleSaveDrill}
        quizBuilderOpen={quizBuilderOpen}
        setQuizBuilderOpen={setQuizBuilderOpen}
        editingQuiz={editingQuiz}
        setEditingQuiz={setEditingQuiz}
        handleSaveQuiz={handleSaveQuiz}
        resourceBuilderOpen={resourceBuilderOpen}
        setResourceBuilderOpen={setResourceBuilderOpen}
        editingResource={editingResource}
        setEditingResource={setEditingResource}
        handleSaveResource={handleSaveResource}
        mediaUploaderOpen={mediaUploaderOpen}
        setMediaUploaderOpen={setMediaUploaderOpen}
        editingMedia={editingMedia}
        setEditingMedia={setEditingMedia}
        handleUploadMedia={handleUploadMedia}
        drillAIGeneratorOpen={drillAIGeneratorOpen}
        setDrillAIGeneratorOpen={setDrillAIGeneratorOpen}
        quizAIGeneratorOpen={quizAIGeneratorOpen}
        setQuizAIGeneratorOpen={setQuizAIGeneratorOpen}
        loadData={() => loadData(false)}
        drillPreviewOpen={drillPreviewOpen}
        setDrillPreviewOpen={setDrillPreviewOpen}
        previewDrill={previewDrill}
        quizPreviewOpen={quizPreviewOpen}
        setQuizPreviewOpen={setQuizPreviewOpen}
        previewQuiz={previewQuiz}
        mediaPreviewOpen={mediaPreviewOpen}
        setMediaPreviewOpen={setMediaPreviewOpen}
        previewMedia={previewMedia}
        deleteDrillDialog={deleteDrillDialog}
        setDeleteDrillDialog={setDeleteDrillDialog}
        handleDeleteDrill={handleDeleteDrill}
        deleteQuizDialog={deleteQuizDialog}
        setDeleteQuizDialog={setDeleteQuizDialog}
        handleDeleteQuiz={handleDeleteQuiz}
        deleteResourceDialog={deleteResourceDialog}
        setDeleteResourceDialog={setDeleteResourceDialog}
        handleDeleteResource={handleDeleteResource}
        deleteMediaDialog={deleteMediaDialog}
        setDeleteMediaDialog={setDeleteMediaDialog}
        handleDeleteMedia={handleDeleteMedia}
      />
    </div>
  );
}
