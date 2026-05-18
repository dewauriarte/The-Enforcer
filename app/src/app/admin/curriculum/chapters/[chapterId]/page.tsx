'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    DndContext,
    closestCenter,
    DragEndEvent,
    PointerSensor,
    KeyboardSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    rectSortingStrategy,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
    ArrowLeft,
    FileText,
    GraduationCap,
    Eye,
    Settings,
    Zap,
    HelpCircle,
    Image as ImageIcon,
    Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/firebase/auth';
import {
    getChapter,
    getVolume,
    getLessons,
    getDrills,
    getQuizzes,
    getMediaAssets,
    getResources,
    updateChapter,
    createLesson,
    updateLesson,
    deleteLesson,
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
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';

import { ChapterContentTab, ChapterDialogs, ChapterDrillsTab, ChapterHeader, ChapterLessonsTab, ChapterMediaTab, ChapterOverviewTab, ChapterQuizzesTab, ChapterResourcesTab, ChapterSettingsTab, ObjectiveItem, SectionsOpenState } from './_components';
import { stripDndPrefixes } from './_components/dnd';
import type { Volume, Chapter, Lesson, Drill, Quiz, MediaAsset, ResourceItem, ContentStatus, SessionMode, ContentPage } from '@/types';
import { cn } from '@/lib/utils';

export default function ChapterEditorPage() {
    const params = useParams();
    const router = useRouter();
    const { appUser } = useAuth();
    const chapterId = params.chapterId as string;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [chapter, setChapter] = useState<Chapter | null>(null);
    const [volume, setVolume] = useState<Volume | null>(null);
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [drills, setDrills] = useState<Drill[]>([]);
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [resources, setResources] = useState<ResourceItem[]>([]);
    const [media, setMedia] = useState<MediaAsset[]>([]);

    // Collapsible sections
    const [sectionsOpen, setSectionsOpen] = useState<SectionsOpenState>({
        info: true,
        contentPreview: true,
        summary: true,
        lessons: true,
        objectives: true,
        exercises: true,
        resources: true,
        media: true,
    });

    // Form state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [contentPages, setContentPages] = useState<ContentPage[]>([]);
    const [chapterNumber, setChapterNumber] = useState(1);
    const [estimatedMinutes, setEstimatedMinutes] = useState(60);
    const [objectives, setObjectives] = useState<ObjectiveItem[]>([{ id: uuidv4(), text: '' }]);
    const [status, setStatus] = useState<ContentStatus>('draft');

    // Dialogs
    const [deleteLessonDialog, setDeleteLessonDialog] = useState<Lesson | null>(null);
    const [hasChanges, setHasChanges] = useState(false);

    // Inline modal dialogs for content creation/editing
    const [drillCreatorOpen, setDrillCreatorOpen] = useState(false);
    const [quizBuilderOpen, setQuizBuilderOpen] = useState(false);
    const [resourceBuilderOpen, setResourceBuilderOpen] = useState(false);
    const [mediaUploaderOpen, setMediaUploaderOpen] = useState(false);
    const [mediaPreviewOpen, setMediaPreviewOpen] = useState(false);
    const [previewMedia, setPreviewMedia] = useState<MediaAsset | null>(null);
    const [drillPreviewOpen, setDrillPreviewOpen] = useState(false);
    const [previewDrill, setPreviewDrill] = useState<Drill | null>(null);
    const [quizPreviewOpen, setQuizPreviewOpen] = useState(false);
    const [previewQuiz, setPreviewQuiz] = useState<Quiz | null>(null);

    // AI Generator dialogs
    const [drillAIGeneratorOpen, setDrillAIGeneratorOpen] = useState(false);
    const [quizAIGeneratorOpen, setQuizAIGeneratorOpen] = useState(false);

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

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const chapterData = await getChapter(chapterId);
            if (chapterData) {
                setChapter(chapterData);
                setTitle(chapterData.title || '');
                setDescription(chapterData.description || '');
                setContentPages(chapterData.contentPages || []);
                setChapterNumber(chapterData.chapterNumber || 1);
                setEstimatedMinutes(chapterData.estimatedMinutes || 60);
                setObjectives(chapterData.objectives?.length
                    ? chapterData.objectives.map(text => ({ id: uuidv4(), text }))
                    : [{ id: uuidv4(), text: '' }]
                );
                setStatus(chapterData.status);

                // Load volume, lessons, drills, quizzes, resources, media
                const [volumeData, lessonsData, drillsData, quizzesData, resourcesData, mediaData] = await Promise.all([
                    getVolume(chapterData.volumeId),
                    getLessons(chapterId),
                    getDrills({ chapterId }),
                    getQuizzes({ chapterId }),
                    getResources({ chapterId }),
                    getMediaAssets({ chapterId }),
                ]);
                setVolume(volumeData);
                setLessons(lessonsData);
                // Filter to only show chapter-level content (not assigned to lessons)
                const chapterOnlyDrills = drillsData.filter(d => !d.lessonId);
                const chapterOnlyQuizzes = quizzesData.filter(q => !q.lessonId);
                const chapterOnlyResources = resourcesData.filter(r => !r.lessonId);
                const chapterOnlyMedia = mediaData.filter(m => !m.lessonId);
                setDrills(chapterOnlyDrills);
                setQuizzes(chapterOnlyQuizzes);
                setResources(chapterOnlyResources);
                setMedia(chapterOnlyMedia);
            }
        } catch (error) {
            console.error('Error loading chapter:', error);
        } finally {
            setLoading(false);
        }
    }, [chapterId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Track changes
    useEffect(() => {
        if (!chapter) return;
        const changed =
            title !== chapter.title ||
            description !== (chapter.description || '') ||
            JSON.stringify(contentPages) !== JSON.stringify(chapter.contentPages || []) ||
            chapterNumber !== chapter.chapterNumber ||
            estimatedMinutes !== chapter.estimatedMinutes ||
            status !== chapter.status ||
            JSON.stringify(objectives.filter(o => o.text.trim()).map(o => o.text)) !== JSON.stringify(chapter.objectives || []);
        setHasChanges(changed);
    }, [chapter, title, description, contentPages, chapterNumber, estimatedMinutes, status, objectives]);

    const handleSave = async () => {
        if (!appUser || !chapter) return;
        setSaving(true);
        try {
            await updateChapter(chapterId, {
                title: title.trim(),
                description: description.trim(),
                contentPages,
                chapterNumber,
                estimatedMinutes,
                objectives: objectives.filter(o => o.text.trim()).map(o => o.text),
                status,
                order: chapterNumber,
            }, appUser.id);
            setHasChanges(false);
            loadData();
        } catch (error) {
            console.error('Error saving chapter:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleCreateLesson = async (mode: SessionMode = 'ACQUIRE') => {
        if (!appUser || !chapter) return;
        const newLesson = {
            volumeId: chapter.volumeId,
            chapterId,
            lessonNumber: lessons.length + 1,
            title: `Lesson ${lessons.length + 1}`,
            description: '',
            content: '',
            mode,
            estimatedMinutes: 30,
            status: 'draft' as ContentStatus,
            order: lessons.length + 1,
            resources: [],
            drills: [],
            quizzes: [],
        };
        const lessonId = await createLesson(newLesson, appUser.id);
        router.push(`/admin/curriculum/lessons/${lessonId}`);
    };

    const handleDeleteLesson = async () => {
        if (!deleteLessonDialog || !appUser) return;
        await deleteLesson(deleteLessonDialog.id, appUser.id);
        setDeleteLessonDialog(null);
        loadData();
    };

    // DnD sensors for lesson reordering
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleLessonDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id || !appUser) return;

        const oldIndex = lessons.findIndex((l) => l.id === active.id);
        const newIndex = lessons.findIndex((l) => l.id === over.id);
        if (oldIndex === -1 || newIndex === -1) return;

        const newLessons = arrayMove(lessons, oldIndex, newIndex);
        setLessons(newLessons);

        try {
            const updates = newLessons.map((lesson, index) => {
                if (lesson.order !== index + 1 || lesson.lessonNumber !== index + 1) {
                    return updateLesson(lesson.id, {
                        order: index + 1,
                        lessonNumber: index + 1
                    }, appUser.id);
                }
                return Promise.resolve();
            });
            await Promise.all(updates);
            toast.success('Lesson order updated');
        } catch (error) {
            console.error('Error reordering lessons:', error);
            setLessons(lessons); // Revert
            toast.error('Failed to update lesson order');
        }
    };

    const addObjective = () => setObjectives([...objectives, { id: uuidv4(), text: '' }]);
    const removeObjective = (index: number) => {
        if (objectives.length > 1) {
            setObjectives(objectives.filter((_, i) => i !== index));
        }
    };
    const updateObjective = (index: number, value: string) => {
        const newObjectives = [...objectives];
        newObjectives[index] = { ...newObjectives[index], text: value };
        setObjectives(newObjectives);
    };

    const handleObjectiveDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;
        const oldIndex = objectives.findIndex(o => o.id === active.id);
        const newIndex = objectives.findIndex(o => o.id === over.id);
        if (oldIndex !== -1 && newIndex !== -1) {
            setObjectives(arrayMove(objectives, oldIndex, newIndex));
        }
    };



    // Drill handlers
    const handleDrillDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id || !appUser) return;

        const activeIdStr = stripDndPrefixes(active.id, ['overview-', 'tab-', 'drill-']);
        const overIdStr = stripDndPrefixes(over.id, ['overview-', 'tab-', 'drill-']);

        const oldIndex = drills.findIndex((d) => d.id === activeIdStr);
        const newIndex = drills.findIndex((d) => d.id === overIdStr);
        if (oldIndex === -1 || newIndex === -1) return;

        const newDrills = arrayMove(drills, oldIndex, newIndex);
        setDrills(newDrills);

        try {
            const updates = newDrills.map((drill, index) => {
                if (drill.order !== index) {
                    return updateDrill(drill.id, { order: index }, appUser.id);
                }
                return Promise.resolve();
            });
            await Promise.all(updates);
            toast.success('Drill order updated');
        } catch (error) {
            console.error('Error reordering drills:', error);
            setDrills(drills);
            toast.error('Failed to update drill order');
        }
    };

    // Quiz handlers
    const handleQuizDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id || !appUser) return;

        const activeIdStr = stripDndPrefixes(active.id, ['overview-', 'tab-', 'quiz-']);
        const overIdStr = stripDndPrefixes(over.id, ['overview-', 'tab-', 'quiz-']);

        const oldIndex = quizzes.findIndex((q) => q.id === activeIdStr);
        const newIndex = quizzes.findIndex((q) => q.id === overIdStr);
        if (oldIndex === -1 || newIndex === -1) return;

        const newQuizzes = arrayMove(quizzes, oldIndex, newIndex);
        setQuizzes(newQuizzes);

        try {
            const updates = newQuizzes.map((quiz, index) => {
                if (quiz.order !== index) {
                    return updateQuiz(quiz.id, { order: index }, appUser.id);
                }
                return Promise.resolve();
            });
            await Promise.all(updates);
            toast.success('Quiz order updated');
        } catch (error) {
            console.error('Error reordering quizzes:', error);
            setQuizzes(quizzes);
            toast.error('Failed to update quiz order');
        }
    };

    // Resource handlers
    const handleResourceDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id || !appUser) return;

        const activeIdStr = stripDndPrefixes(active.id, ['overview-', 'tab-', 'resource-']);
        const overIdStr = stripDndPrefixes(over.id, ['overview-', 'tab-', 'resource-']);

        const oldIndex = resources.findIndex((r) => r.id === activeIdStr);
        const newIndex = resources.findIndex((r) => r.id === overIdStr);
        if (oldIndex === -1 || newIndex === -1) return;

        const newResources = arrayMove(resources, oldIndex, newIndex);
        setResources(newResources);

        try {
            const updates = newResources.map((resource, index) => {
                if (resource.order !== index) {
                    return updateResource(resource.id, { order: index }, appUser.id);
                }
                return Promise.resolve();
            });
            await Promise.all(updates);
            toast.success('Order updated');
        } catch (error) {
            console.error('Error reordering resources:', error);
            setResources(resources);
            toast.error('Failed to update order');
        }
    };

    // Media handlers
    const handleMediaDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id || !appUser) return;

        const activeIdStr = stripDndPrefixes(active.id, ['media-']);
        const overIdStr = stripDndPrefixes(over.id, ['media-']);

        const oldIndex = media.findIndex((m) => m.id === activeIdStr);
        const newIndex = media.findIndex((m) => m.id === overIdStr);
        if (oldIndex === -1 || newIndex === -1) return;

        const newMedia = arrayMove(media, oldIndex, newIndex);
        setMedia(newMedia);

        try {
            const updates = newMedia.map((item, index) => {
                return updateMediaAsset(item.id, { order: index } as any, appUser.id);
            });
            await Promise.all(updates);
            toast.success('Media order updated');
        } catch (error) {
            console.error('Error reordering media:', error);
            setMedia(media);
            toast.error('Failed to update media order');
        }
    };




    // ============ INLINE CONTENT CRUD HANDLERS ============

    // Drills
    const handleSaveDrill = async (drillData: Omit<Drill, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => {
        if (!appUser || !chapter) return;
        if (editingDrill) {
            await updateDrill(editingDrill.id, { ...drillData, courseId: chapter.courseId }, appUser.id);
        } else {
            await createDrill({ ...drillData, volumeId: chapter.volumeId, chapterId, courseId: chapter.courseId }, appUser.id);
        }
        setEditingDrill(null);
        setDrillCreatorOpen(false);
        loadData();
    };

    const handleDeleteDrill = async () => {
        if (!deleteDrillDialog || !appUser) return;
        await deleteDrill(deleteDrillDialog.id, appUser.id);
        setDeleteDrillDialog(null);
        loadData();
    };

    const openEditDrill = (drill: Drill) => {
        setEditingDrill(drill);
        setDrillCreatorOpen(true);
    };

    // Quizzes
    const handleSaveQuiz = async (quizData: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => {
        if (!appUser || !chapter) return;
        if (editingQuiz) {
            await updateQuiz(editingQuiz.id, { ...quizData, courseId: chapter.courseId }, appUser.id);
        } else {
            await createQuiz({ ...quizData, volumeId: chapter.volumeId, chapterId, courseId: chapter.courseId }, appUser.id);
        }
        setEditingQuiz(null);
        setQuizBuilderOpen(false);
        loadData();
    };

    const handleDeleteQuiz = async () => {
        if (!deleteQuizDialog || !appUser) return;
        await deleteQuiz(deleteQuizDialog.id, appUser.id);
        setDeleteQuizDialog(null);
        loadData();
    };

    const openEditQuiz = (quiz: Quiz) => {
        setEditingQuiz(quiz);
        setQuizBuilderOpen(true);
    };

    // Resources
    const handleSaveResource = async (resourceData: Omit<ResourceItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => {
        if (!appUser || !chapter) return;
        if (editingResource) {
            await updateResource(editingResource.id, { ...resourceData, courseId: chapter.courseId }, appUser.id);
        } else {
            await createResource({ ...resourceData, volumeId: chapter.volumeId, chapterId, courseId: chapter.courseId }, appUser.id);
        }
        setEditingResource(null);
        setResourceBuilderOpen(false);
        loadData();
    };

    const handleDeleteResource = async () => {
        if (!deleteResourceDialog || !appUser) return;
        await deleteResource(deleteResourceDialog.id, appUser.id);
        setDeleteResourceDialog(null);
        loadData();
    };

    const openEditResource = (resource: ResourceItem) => {
        setEditingResource(resource);
        setResourceBuilderOpen(true);
    };

    // Media
    const handleUploadMedia = async (file: File | null, metadata: Partial<MediaAsset>) => {
        if (!appUser || !chapter) return;
        try {
            if (editingMedia) {
                await updateMediaAsset(editingMedia.id, metadata, appUser.id);
            } else if (file) {
                await uploadMedia(
                    file,
                    { ...metadata, volumeId: chapter.volumeId, chapterId } as Omit<MediaAsset, 'id' | 'url' | 'createdAt' | 'updatedAt' | 'fileSize' | 'mimeType'>,
                    appUser.id
                );
            } else {
                await createExternalMedia(
                    { ...metadata, volumeId: chapter.volumeId, chapterId } as Omit<MediaAsset, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>,
                    appUser.id
                );
            }
            setMediaUploaderOpen(false);
            setEditingMedia(null);
            loadData();
        } catch (error) {
            console.error('Error uploading media:', error);
            throw error;
        }
    };

    const handleDeleteMedia = async () => {
        if (!deleteMediaDialog || !appUser) return;
        await deleteMediaAsset(deleteMediaDialog.id, appUser.id);
        setDeleteMediaDialog(null);
        loadData();
    };

    const getModeColor = (mode: SessionMode) => {
        switch (mode) {
            case 'ACQUIRE': return 'text-blue-400 bg-blue-400/10';
            case 'FORGE': return 'text-yellow-400 bg-yellow-400/10';
            case 'PERFORM': return 'text-terminal-red bg-terminal-red/10';
            default: return 'text-muted-foreground bg-muted/10';
        }
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-[600px] w-full" />
            </div>
        );
    }

    if (!chapter) {
        return (
            <div className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="font-mono text-muted-foreground">Chapter not found</p>
                <Button
                    variant="outline"
                    className="mt-4 font-mono text-xs"
                    onClick={() => router.push('/admin/curriculum')}
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Curriculum
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <ChapterHeader
                volumeId={chapter.volumeId}
                volumeNumber={volume?.volumeNumber}
                chapterNumber={chapterNumber}
                estimatedMinutes={estimatedMinutes}
                status={status}
                title={title}
                hasChanges={hasChanges}
                saving={saving}
                onBackToVolume={() => router.push(`/admin/curriculum/volumes/${chapter.volumeId}`)}
                onSave={handleSave}
            />

            {/* Content */}
            <Tabs defaultValue="overview" className="space-y-4">
                <div className="w-full overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
                    <TabsList className="inline-flex w-auto h-auto p-1 bg-muted/50 rounded-lg md:w-full md:flex-wrap md:justify-start">
                        <TabsTrigger value="overview" className="text-xs px-3 py-1.5 h-8">
                            <Eye className="mr-1.5 h-3.5 w-3.5" />
                            Overview
                        </TabsTrigger>
                        <TabsTrigger value="content" className="text-xs px-3 py-1.5 h-8">
                            <FileText className="mr-1.5 h-3.5 w-3.5" />
                            Content
                        </TabsTrigger>
                        <TabsTrigger value="lessons" className="text-xs px-3 py-1.5 h-8">
                            <GraduationCap className="mr-1.5 h-3.5 w-3.5" />
                            Lessons ({lessons.length})
                        </TabsTrigger>
                        <TabsTrigger value="drills" className="text-xs px-3 py-1.5 h-8">
                            <Zap className="mr-1.5 h-3.5 w-3.5" />
                            Drills ({drills.length})
                        </TabsTrigger>
                        <TabsTrigger value="quizzes" className="text-xs px-3 py-1.5 h-8">
                            <HelpCircle className="mr-1.5 h-3.5 w-3.5" />
                            Quizzes ({quizzes.length})
                        </TabsTrigger>
                        <TabsTrigger value="resources" className="text-xs px-3 py-1.5 h-8">
                            <Globe className="mr-1.5 h-3.5 w-3.5" />
                            Resources ({resources.length})
                        </TabsTrigger>
                        <TabsTrigger value="media" className="text-xs px-3 py-1.5 h-8">
                            <ImageIcon className="mr-1.5 h-3.5 w-3.5" />
                            Media ({media.length})
                        </TabsTrigger>
                        <TabsTrigger value="settings" className="text-xs px-3 py-1.5 h-8">
                            <Settings className="mr-1.5 h-3.5 w-3.5" />
                            Settings
                        </TabsTrigger>
                    </TabsList>
                </div>

                <TabsContent value="overview" className="space-y-4">
                    <ChapterOverviewTab
                        chapter={chapter}
                        title={title}
                        setTitle={setTitle}
                        description={description}
                        setDescription={setDescription}
                        estimatedMinutes={estimatedMinutes}
                        status={status}
                        contentPages={contentPages}
                        lessons={lessons}
                        drills={drills}
                        quizzes={quizzes}
                        resources={resources}
                        media={media}
                        sectionsOpen={sectionsOpen}
                        setSectionsOpen={setSectionsOpen}
                        objectives={objectives}
                        addObjective={addObjective}
                        removeObjective={removeObjective}
                        updateObjective={updateObjective}
                        onObjectiveDragEnd={handleObjectiveDragEnd}
                        onCreateLesson={handleCreateLesson}
                        getModeColor={getModeColor}
                        sensors={sensors}
                        onDrillDragEnd={handleDrillDragEnd}
                        onQuizDragEnd={handleQuizDragEnd}
                        onResourceDragEnd={handleResourceDragEnd}
                        onNewResource={() => setResourceBuilderOpen(true)}
                        onEditDrill={openEditDrill}
                        onDeleteDrill={(d) => setDeleteDrillDialog(d)}
                        onPreviewDrill={(d) => {
                            setPreviewDrill(d);
                            setDrillPreviewOpen(true);
                        }}
                        onEditQuiz={openEditQuiz}
                        onDeleteQuiz={(q) => setDeleteQuizDialog(q)}
                        onPreviewQuiz={(q) => {
                            setPreviewQuiz(q);
                            setQuizPreviewOpen(true);
                        }}
                        onEditResource={openEditResource}
                        onDeleteResource={(r) => setDeleteResourceDialog(r)}
                    />
                </TabsContent>

                <TabsContent value="content" className="space-y-4">
                    <ChapterContentTab
                        status={status}
                        setStatus={setStatus}
                        contentPages={contentPages}
                        setContentPages={setContentPages}
                        chapterId={chapterId}
                        volumeId={volume?.id}
                        courseId={chapter?.courseId}
                    />
                </TabsContent>

                <TabsContent value="lessons" className="space-y-4">
                    <ChapterLessonsTab
                        lessons={lessons}
                        onCreateLesson={handleCreateLesson}
                        onDeleteLesson={setDeleteLessonDialog}
                        onLessonDragEnd={handleLessonDragEnd}
                    />
                </TabsContent>

                <TabsContent value="drills" className="space-y-4">
                    <ChapterDrillsTab
                        drills={drills}
                        onDragEnd={handleDrillDragEnd}
                        onGenerateAI={() => setDrillAIGeneratorOpen(true)}
                        onNewDrill={() => {
                            setEditingDrill(null);
                            setDrillCreatorOpen(true);
                        }}
                        onEdit={openEditDrill}
                        onDelete={(d) => setDeleteDrillDialog(d)}
                    />
                </TabsContent>

                <TabsContent value="quizzes" className="space-y-4">
                    <ChapterQuizzesTab
                        quizzes={quizzes}
                        chapter={chapter}
                        onDragEnd={handleQuizDragEnd}
                        onGenerateAI={() => setQuizAIGeneratorOpen(true)}
                        onNewQuiz={() => {
                            setEditingQuiz(null);
                            setQuizBuilderOpen(true);
                        }}
                        onEdit={openEditQuiz}
                        onDelete={(q) => setDeleteQuizDialog(q)}
                        onPreview={(q) => {
                            setPreviewQuiz(q);
                            setQuizPreviewOpen(true);
                        }}
                    />
                </TabsContent>

                <TabsContent value="resources" className="space-y-4">
                    <ChapterResourcesTab
                        resources={resources}
                        onDragEnd={handleResourceDragEnd}
                        onNewResource={() => {
                            setEditingResource(null);
                            setResourceBuilderOpen(true);
                        }}
                        onEdit={openEditResource}
                        onDelete={(r) => setDeleteResourceDialog(r)}
                    />
                </TabsContent>

                <TabsContent value="media" className="space-y-4">
                    <ChapterMediaTab
                        media={media}
                        onDragEnd={handleMediaDragEnd}
                        onUpload={() => setMediaUploaderOpen(true)}
                        onEdit={(m) => {
                            setEditingMedia(m);
                            setMediaUploaderOpen(true);
                        }}
                        onDelete={(m) => setDeleteMediaDialog(m)}
                        onView={(m) => {
                            setPreviewMedia(m);
                            setMediaPreviewOpen(true);
                        }}
                    />
                </TabsContent>

                <TabsContent value="settings" className="space-y-6">
                    <ChapterSettingsTab
                        chapterNumber={chapterNumber}
                        setChapterNumber={setChapterNumber}
                        status={status}
                        setStatus={setStatus}
                        estimatedMinutes={estimatedMinutes}
                        setEstimatedMinutes={setEstimatedMinutes}
                    />
                </TabsContent>
            </Tabs>
            <ChapterDialogs
                courseId={chapter.courseId}
                volumeId={chapter.volumeId}
                chapterId={chapterId}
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
                loadData={loadData}
                drillPreviewOpen={drillPreviewOpen}
                setDrillPreviewOpen={setDrillPreviewOpen}
                previewDrill={previewDrill}
                quizPreviewOpen={quizPreviewOpen}
                setQuizPreviewOpen={setQuizPreviewOpen}
                previewQuiz={previewQuiz}
                mediaPreviewOpen={mediaPreviewOpen}
                setMediaPreviewOpen={setMediaPreviewOpen}
                previewMedia={previewMedia}
                deleteLessonDialog={deleteLessonDialog}
                setDeleteLessonDialog={setDeleteLessonDialog}
                handleDeleteLesson={handleDeleteLesson}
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
