"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Eye,
  Zap,
  HelpCircle,
  Image as ImageIcon,
  Globe,
  Settings,
  FileEdit,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/firebase/auth";
import {
  getVolume,
  getChapters,
  getLessons,
  getDrills,
  getQuizzes,
  getMediaAssets,
  getResources,
  updateVolume,
  createChapter,
  deleteChapter,
  updateChapter,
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
} from "@/lib/firebase/admin";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { v4 as uuidv4 } from "uuid";

import type {
  Volume,
  Chapter,
  Lesson,
  Drill,
  Quiz,
  MediaAsset,
  ResourceItem,
  CEFRLevel,
  ContentStatus,
  ContentPage,
} from "@/types";
import { stripDndPrefixes } from "@/lib/dnd";

// Import extracted components
import {
  ObjectiveItem,
  SectionsOpenState,
  VolumeHeader,
  VolumeOverviewTab,
  VolumeSettingsTab,
  VolumeChaptersTab,
  VolumeDrillsTab,
  VolumeQuizzesTab,
  VolumeResourcesTab,
  VolumeMediaTab,
  VolumeContentTab,
  VolumeDialogs,
} from "./_components";

export default function VolumeEditorPage() {
  const params = useParams();
  const router = useRouter();
  const { appUser } = useAuth();
  const volumeId = params.volumeId as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [volume, setVolume] = useState<Volume | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [drills, setDrills] = useState<Drill[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);

  // Collapsible sections
  const [sectionsOpen, setSectionsOpen] = useState<SectionsOpenState>({
    info: true,
    content: true,
    chapters: true,
    objectives: true,
    exercises: true,
    resources: true,
    media: true,
  });

  // Track active tab
  const [activeTab, setActiveTab] = useState("overview");

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [volumeNumber, setVolumeNumber] = useState(0);
  const [cefrLevelStart, setCefrLevelStart] = useState<CEFRLevel>("A0");
  const [cefrLevelEnd, setCefrLevelEnd] = useState<CEFRLevel>("A1");
  const [estimatedWeeks, setEstimatedWeeks] = useState(8);
  const [estimatedHoursPerDay, setEstimatedHoursPerDay] = useState(2);
  const [objectives, setObjectives] = useState<ObjectiveItem[]>([
    { id: uuidv4(), text: "" },
  ]);
  const [status, setStatus] = useState<ContentStatus>("draft");
  
  // Content fields
  const [contentPages, setContentPages] = useState<ContentPage[]>([]);
  const [coverImage, setCoverImage] = useState("");

  // Dialogs
  const [deleteChapterDialog, setDeleteChapterDialog] =
    useState<Chapter | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  // PERF: Track contentPages dirty state via ref instead of JSON.stringify comparison
  const contentPagesDirtyRef = useRef(false);
  const handleSetContentPages = useCallback((pages: ContentPage[]) => {
    contentPagesDirtyRef.current = true;
    setContentPages(pages);
  }, []);

  // Inline modal dialogs for content creation/editing
  const [drillCreatorOpen, setDrillCreatorOpen] = useState(false);
  const [quizBuilderOpen, setQuizBuilderOpen] = useState(false);
  const [resourceBuilderOpen, setResourceBuilderOpen] = useState(false);
  const [mediaUploaderOpen, setMediaUploaderOpen] = useState(false);

  // AI Generator dialogs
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
  const [editingResource, setEditingResource] = useState<ResourceItem | null>(
    null,
  );
  const [editingMedia, setEditingMedia] = useState<MediaAsset | null>(null);

  // Delete confirmations
  const [deleteDrillDialog, setDeleteDrillDialog] = useState<Drill | null>(
    null,
  );
  const [deleteQuizDialog, setDeleteQuizDialog] = useState<Quiz | null>(null);
  const [deleteResourceDialog, setDeleteResourceDialog] =
    useState<ResourceItem | null>(null);
  const [deleteMediaDialog, setDeleteMediaDialog] = useState<MediaAsset | null>(
    null,
  );

  // DnD Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        volumeData,
        chaptersData,
        lessonsData,
        drillsData,
        quizzesData,
        resourcesData,
        mediaData,
      ] = await Promise.all([
        getVolume(volumeId),
        getChapters(volumeId),
        getLessons(undefined, volumeId),
        getDrills({ volumeId }),
        getQuizzes({ volumeId }),
        getResources({ volumeId }),
        getMediaAssets({ volumeId }),
      ]);

      if (volumeData) {
        setVolume(volumeData);
        setTitle(volumeData.title);
        setDescription(volumeData.description || "");
        setVolumeNumber(volumeData.volumeNumber);
        setCefrLevelStart(volumeData.cefrLevelStart);
        setCefrLevelEnd(volumeData.cefrLevelEnd);
        setEstimatedWeeks(volumeData.estimatedWeeks || 0);
        setEstimatedHoursPerDay(volumeData.estimatedHoursPerDay || 0);
        setObjectives(
          volumeData.objectives?.length
            ? volumeData.objectives.map((text) => ({ id: uuidv4(), text }))
            : [{ id: uuidv4(), text: "" }],
        );
        setStatus(volumeData.status);
        // Content fields
        setContentPages(volumeData.contentPages || []);
        setCoverImage(volumeData.coverImage || "");
      }
      setChapters(chaptersData);
      setLessons(lessonsData);

      // Filter to only show volume-level content
      setDrills(drillsData.filter((d) => !d.chapterId && !d.lessonId));
      setQuizzes(quizzesData.filter((q) => !q.chapterId && !q.lessonId));
      setResources(
        resourcesData
          .filter((r) => !r.chapterId && !r.lessonId)
          .sort((a, b) => (a.order || 0) - (b.order || 0)),
      );
      setMedia(
        mediaData
          .filter((m) => !m.chapterId && !m.lessonId)
          .sort((a, b) => (a.order || 0) - (b.order || 0)),
      );
    } catch (error) {
      console.error("Error loading volume:", error);
    } finally {
      setLoading(false);
    }
  }, [volumeId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Track changes
  useEffect(() => {
    if (!volume) return;
    const changed =
      title !== volume.title ||
      description !== (volume.description || "") ||
      volumeNumber !== volume.volumeNumber ||
      cefrLevelStart !== volume.cefrLevelStart ||
      cefrLevelEnd !== volume.cefrLevelEnd ||
      estimatedWeeks !== volume.estimatedWeeks ||
      estimatedHoursPerDay !== volume.estimatedHoursPerDay ||
      status !== volume.status ||
      coverImage !== (volume.coverImage || "") ||
      contentPagesDirtyRef.current || // PERF: ref-based flag instead of JSON.stringify
      JSON.stringify(
        objectives.filter((o) => o.text.trim()).map((o) => o.text),
      ) !== JSON.stringify(volume.objectives || []);
    setHasChanges(changed);
  }, [
    volume,
    title,
    description,
    volumeNumber,
    cefrLevelStart,
    cefrLevelEnd,
    estimatedWeeks,
    estimatedHoursPerDay,
    status,
    objectives,
    contentPages,
    coverImage,
  ]);

  const handleSave = async () => {
    if (!appUser || !volume) return;
    setSaving(true);
    try {
      await updateVolume(
        volumeId,
        {
          title: title.trim(),
          description: description.trim(),
          volumeNumber,
          cefrLevelStart,
          cefrLevelEnd,
          estimatedWeeks,
          estimatedHoursPerDay,
          objectives: objectives
            .filter((o) => o.text.trim())
            .map((o) => o.text),
          status,
          order: volumeNumber,
          // Content fields
          contentPages,
          coverImage: coverImage.trim(),
        },
        appUser.id,
      );
      setHasChanges(false);
      contentPagesDirtyRef.current = false; // PERF: Reset dirty flag after save
      loadData();
    } catch (error) {
      console.error("Error saving volume:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateChapter = async () => {
    if (!appUser) return;
    const newChapter = {
      volumeId,
      chapterNumber: chapters.length + 1,
      title: `Chapter ${chapters.length + 1}`,
      description: "",
      content: "",
      estimatedMinutes: 60,
      objectives: [],
      status: "draft" as ContentStatus,
      order: chapters.length + 1,
    };
    const chapterId = await createChapter(newChapter, appUser.id);
    router.push(`/admin/curriculum/chapters/${chapterId}`);
  };

  const handleDeleteChapter = async () => {
    if (!deleteChapterDialog || !appUser) return;
    await deleteChapter(deleteChapterDialog.id, appUser.id);
    setDeleteChapterDialog(null);
    loadData();
  };

  const handleChapterDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !appUser) return;

    const oldIndex = chapters.findIndex((c) => c.id === active.id);
    const newIndex = chapters.findIndex((c) => c.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const newChapters = arrayMove(chapters, oldIndex, newIndex);
    setChapters(newChapters);

    try {
      const updates = newChapters.map((chapter, index) => {
        if (chapter.order !== index + 1) {
          return updateChapter(chapter.id, { order: index + 1 }, appUser.id);
        }
        return Promise.resolve();
      });
      await Promise.all(updates);
      toast.success("Chapter order updated");
    } catch (error) {
      console.error("Error reordering chapters:", error);
      setChapters(chapters);
      toast.error("Failed to update chapter order");
    }
  };

  // Objectives handlers
  const addObjective = () =>
    setObjectives([...objectives, { id: uuidv4(), text: "" }]);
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
    const oldIndex = objectives.findIndex((o) => o.id === active.id);
    const newIndex = objectives.findIndex((o) => o.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      setObjectives(arrayMove(objectives, oldIndex, newIndex));
    }
  };

  // Media drag handler
  const handleMediaDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !appUser) return;

    const activeIdStr = stripDndPrefixes(active.id, ["media-", "overview-media-"]);
    const overIdStr = stripDndPrefixes(over.id, ["media-", "overview-media-"]);

    const oldIndex = media.findIndex((m) => m.id === activeIdStr);
    const newIndex = media.findIndex((m) => m.id === overIdStr);
    if (oldIndex === -1 || newIndex === -1) return;

    const newMedia = arrayMove(media, oldIndex, newIndex);
    setMedia(newMedia);

    try {
      const updates = newMedia.map((item, index) => {
        if (item.order !== index) {
          return updateMediaAsset(item.id, { order: index }, appUser.id);
        }
        return Promise.resolve();
      });
      await Promise.all(updates);
      toast.success("Media order updated");
    } catch (error) {
      console.error("Error reordering media:", error);
      setMedia(media);
      toast.error("Failed to update media order");
    }
  };

  // Drill handlers
  const handleDrillDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !appUser) return;

    const activeIdStr = stripDndPrefixes(active.id, ["overview-", "tab-"]);
    const overIdStr = stripDndPrefixes(over.id, ["overview-", "tab-"]);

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
      toast.success("Drill order updated");
    } catch (error) {
      console.error("Error reordering drills:", error);
      setDrills(drills);
      toast.error("Failed to update drill order");
    }
  };

  const handleSaveDrill = async (
    drillData: Omit<Drill, "id" | "createdAt" | "updatedAt" | "createdBy">,
  ) => {
    if (!appUser) return;
    if (editingDrill) {
      await updateDrill(
        editingDrill.id,
        { ...drillData, courseId: volume?.courseId },
        appUser.id,
      );
    } else {
      await createDrill(
        { ...drillData, volumeId, courseId: volume?.courseId },
        appUser.id,
      );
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

  // Quiz handlers
  const handleQuizDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !appUser) return;

    const activeIdStr = stripDndPrefixes(active.id, ["overview-", "tab-"]);
    const overIdStr = stripDndPrefixes(over.id, ["overview-", "tab-"]);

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
      toast.success("Quiz order updated");
    } catch (error) {
      console.error("Error reordering quizzes:", error);
      setQuizzes(quizzes);
      toast.error("Failed to update quiz order");
    }
  };

  const handleSaveQuiz = async (
    quizData: Omit<Quiz, "id" | "createdAt" | "updatedAt" | "createdBy">,
  ) => {
    if (!appUser) return;
    if (editingQuiz) {
      await updateQuiz(
        editingQuiz.id,
        { ...quizData, courseId: volume?.courseId },
        appUser.id,
      );
    } else {
      await createQuiz(
        { ...quizData, volumeId, courseId: volume?.courseId },
        appUser.id,
      );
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

  // Resource handlers
  const handleResourceDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !appUser) return;

    const activeIdStr = stripDndPrefixes(active.id, ["overview-", "tab-"]);
    const overIdStr = stripDndPrefixes(over.id, ["overview-", "tab-"]);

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
      toast.success("Order updated");
    } catch (error) {
      console.error("Error reordering resources:", error);
      setResources(resources);
      toast.error("Failed to update order");
    }
  };

  const handleSaveResource = async (
    resourceData: Omit<
      ResourceItem,
      "id" | "createdAt" | "updatedAt" | "createdBy"
    >,
  ) => {
    if (!appUser) return;
    if (editingResource) {
      await updateResource(editingResource.id, { ...resourceData, courseId: volume?.courseId }, appUser.id);
    } else {
      await createResource({ ...resourceData, volumeId, courseId: volume?.courseId }, appUser.id);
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

  // Media handlers
  const handleUploadMedia = async (
    file: File | null,
    metadata: Partial<MediaAsset>,
  ) => {
    if (!appUser) return;
    try {
      if (editingMedia) {
        await updateMediaAsset(editingMedia.id, metadata, appUser.id);
      } else if (file) {
        await uploadMedia(
          file,
          { ...metadata, volumeId } as Omit<
            MediaAsset,
            "id" | "url" | "createdAt" | "updatedAt" | "fileSize" | "mimeType"
          >,
          appUser.id,
        );
      } else {
        await createExternalMedia(
          { ...metadata, volumeId } as Omit<
            MediaAsset,
            "id" | "createdAt" | "updatedAt" | "createdBy"
          >,
          appUser.id,
        );
      }
      setMediaUploaderOpen(false);
      setEditingMedia(null);
      loadData();
    } catch (error) {
      console.error("Error uploading media:", error);
      throw error;
    }
  };

  const openEditMedia = (media: MediaAsset) => {
    setEditingMedia(media);
    setMediaUploaderOpen(true);
  };

  const handleDeleteMedia = async () => {
    if (!deleteMediaDialog || !appUser) return;
    await deleteMediaAsset(deleteMediaDialog.id, appUser.id);
    setDeleteMediaDialog(null);
    loadData();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  if (!volume) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="font-mono text-muted-foreground">Volume not found</p>
        <Button
          variant="outline"
          className="mt-4 font-mono text-xs"
          onClick={() => router.push("/admin/curriculum")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Curriculum
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <VolumeHeader
        volumeNumber={volumeNumber}
        cefrLevelStart={cefrLevelStart}
        cefrLevelEnd={cefrLevelEnd}
        status={status}
        title={title}
        hasChanges={hasChanges}
        saving={saving}
        onBack={() => router.push("/admin/curriculum")}
        onSave={handleSave}
      />

      {/* Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="w-full overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
          <TabsList className="inline-flex w-auto h-auto p-1 bg-muted/50 rounded-lg md:w-full md:flex-wrap md:justify-start">
            <TabsTrigger value="overview" className="text-xs px-3 py-1.5 h-8">
              <Eye className="mr-1.5 h-3.5 w-3.5" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="content" className="text-xs px-3 py-1.5 h-8">
              <FileEdit className="mr-1.5 h-3.5 w-3.5" />
              Content
            </TabsTrigger>
            <TabsTrigger value="chapters" className="text-xs px-3 py-1.5 h-8">
              <FileText className="mr-1.5 h-3.5 w-3.5" />
              Chapters ({chapters.length})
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
          <VolumeOverviewTab
            title={title}
            setTitle={setTitle}
            description={description}
            setDescription={setDescription}
            cefrLevelStart={cefrLevelStart}
            cefrLevelEnd={cefrLevelEnd}
            estimatedWeeks={estimatedWeeks}
            estimatedHoursPerDay={estimatedHoursPerDay}
            status={status}
            chapters={chapters}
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
            sensors={sensors}
            onMediaDragEnd={handleMediaDragEnd}
            onDrillDragEnd={handleDrillDragEnd}
            onQuizDragEnd={handleQuizDragEnd}
            onResourceDragEnd={handleResourceDragEnd}
            onUploadMedia={() => setMediaUploaderOpen(true)}
            onOpenMediaPreview={(m) => {
              setPreviewMedia(m);
              setMediaPreviewOpen(true);
            }}
            onEditDrill={openEditDrill}
            onDeleteDrill={setDeleteDrillDialog}
            onEditQuiz={openEditQuiz}
            onDeleteQuiz={setDeleteQuizDialog}
            onPreviewQuiz={(q) => {
              setPreviewQuiz(q);
              setQuizPreviewOpen(true);
            }}
            onEditResource={openEditResource}
            onDeleteResource={setDeleteResourceDialog}
          />
        </TabsContent>

        {/* Content Tab */}
        <TabsContent value="content">
          <VolumeContentTab
            contentPages={contentPages}
            setContentPages={handleSetContentPages}
            volumeId={volumeId}
            courseId={volume?.courseId}
          />
        </TabsContent>

        {/* Chapters Tab */}
        <TabsContent value="chapters">
          <VolumeChaptersTab
            chapters={chapters}
            lessons={lessons}
            onCreateChapter={handleCreateChapter}
            onEditChapter={(c) => router.push(`/admin/curriculum/chapters/${c.id}`)}
            onDeleteChapter={setDeleteChapterDialog}
            onPreviewChapter={(c) => router.push(`/admin/curriculum/chapters/${c.id}`)}
            onChapterDragEnd={handleChapterDragEnd}
          />
        </TabsContent>

        {/* Drills Tab */}
        <TabsContent value="drills">
          <VolumeDrillsTab
            drills={drills}
            chapters={chapters}
            lessons={lessons}
            onCreateDrill={() => {
              setEditingDrill(null);
              setDrillCreatorOpen(true);
            }}
            onEditDrill={openEditDrill}
            onDeleteDrill={setDeleteDrillDialog}
            onPreviewDrill={(d) => {
              setPreviewDrill(d);
              setDrillPreviewOpen(true);
            }}
            onOpenAIGenerator={() => setDrillAIGeneratorOpen(true)}
            onDrillDragEnd={handleDrillDragEnd}
          />
        </TabsContent>

        {/* Quizzes Tab */}
        <TabsContent value="quizzes">
          <VolumeQuizzesTab
            quizzes={quizzes}
            chapters={chapters}
            lessons={lessons}
            onCreateQuiz={() => {
              setEditingQuiz(null);
              setQuizBuilderOpen(true);
            }}
            onEditQuiz={openEditQuiz}
            onDeleteQuiz={setDeleteQuizDialog}
            onPreviewQuiz={(q) => {
              setPreviewQuiz(q);
              setQuizPreviewOpen(true);
            }}
            onOpenAIGenerator={() => setQuizAIGeneratorOpen(true)}
            onQuizDragEnd={handleQuizDragEnd}
          />
        </TabsContent>

        {/* Resources Tab */}
        <TabsContent value="resources">
          <VolumeResourcesTab
            resources={resources}
            onCreateResource={() => {
              setEditingResource(null);
              setResourceBuilderOpen(true);
            }}
            onEditResource={openEditResource}
            onDeleteResource={setDeleteResourceDialog}
            onResourceDragEnd={handleResourceDragEnd}
          />
        </TabsContent>

        {/* Media Tab */}
        <TabsContent value="media">
          <VolumeMediaTab
            media={media}
            onUploadMedia={() => setMediaUploaderOpen(true)}
            onEditMedia={openEditMedia}
            onDeleteMedia={setDeleteMediaDialog}
            onPreviewMedia={(m) => {
              setPreviewMedia(m);
              setMediaPreviewOpen(true);
            }}
            onMediaDragEnd={handleMediaDragEnd}
          />
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <VolumeSettingsTab
            volumeNumber={volumeNumber}
            setVolumeNumber={setVolumeNumber}
            status={status}
            setStatus={setStatus}
            cefrLevelStart={cefrLevelStart}
            setCefrLevelStart={setCefrLevelStart}
            cefrLevelEnd={cefrLevelEnd}
            setCefrLevelEnd={setCefrLevelEnd}
            estimatedWeeks={estimatedWeeks}
            setEstimatedWeeks={setEstimatedWeeks}
            estimatedHoursPerDay={estimatedHoursPerDay}
            setEstimatedHoursPerDay={setEstimatedHoursPerDay}
          />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <VolumeDialogs
        courseId={volume?.courseId}
        volumeId={volumeId}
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
        deleteChapterDialog={deleteChapterDialog}
        setDeleteChapterDialog={setDeleteChapterDialog}
        handleDeleteChapter={handleDeleteChapter}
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
