"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Pencil,
  Trash2,
  BookOpen,
  FileText,
  GraduationCap,
  MoreHorizontal,
  Eye,
  Archive,
  CheckCircle2,
  Clock,
  Copy,
  Search,
  ChevronsUpDown,
  ChevronsDownUp,
  X,
  ExternalLink,
  Zap,
  HelpCircle,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  VolumeEditor,
  ChapterEditor,
  LessonEditor,
} from "@/components/admin/content-editors";
import { useAuth } from "@/lib/firebase/auth";
import {
  getVolumes,
  getChapters,
  getLessons,
  createVolume,
  createChapter,
  createLesson,
  updateVolume,
  updateChapter,
  updateLesson,
  deleteVolume,
  deleteChapter,
  deleteLesson,
  getDrills,
  getQuizzes,
  getMediaAssets,
} from "@/lib/firebase/admin";
import type { Volume, Chapter, Lesson, ContentStatus, Drill, Quiz, MediaAsset } from "@/types";
import { cn } from "@/lib/utils";
import { useAdminCourseStore } from "@/stores/admin-course-store";

interface TreeNode {
  type: "volume" | "chapter" | "lesson";
  data: Volume | Chapter | Lesson;
  children?: TreeNode[];
  expanded?: boolean;
}

function getStatusBadge(status: ContentStatus) {
  switch (status) {
    case "published":
      return (
        <Badge
          variant="outline"
          className="font-mono text-xs text-terminal-green"
        >
          <CheckCircle2 className="mr-1 h-3 w-3" />
          Published
        </Badge>
      );
    case "draft":
      return (
        <Badge variant="outline" className="font-mono text-xs text-yellow-400">
          <Clock className="mr-1 h-3 w-3" />
          Draft
        </Badge>
      );
    case "archived":
      return (
        <Badge
          variant="outline"
          className="font-mono text-xs text-muted-foreground"
        >
          <Archive className="mr-1 h-3 w-3" />
          Archived
        </Badge>
      );
  }
}

export default function CurriculumPage() {
  const { appUser } = useAuth();
  const { selectedCourseId } = useAdminCourseStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [volumes, setVolumes] = useState<Volume[]>([]);
  const [chapters, setChapters] = useState<Record<string, Chapter[]>>({});
  const [lessons, setLessons] = useState<Record<string, Lesson[]>>({});
  const [expandedVolumes, setExpandedVolumes] = useState<Set<string>>(
    new Set(),
  );
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(
    new Set(),
  );
  const [expandedLessons, setExpandedLessons] = useState<Set<string>>(
    new Set(),
  );

  // Drills, Quizzes, Media for statistics and tree view
  const [drills, setDrills] = useState<Drill[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);

  // Search
  const [searchQuery, setSearchQuery] = useState("");

  // Preview
  const [previewItem, setPreviewItem] = useState<{
    type: "volume" | "chapter" | "lesson";
    data: Volume | Chapter | Lesson;
  } | null>(null);

  // Dialogs
  const [volumeEditorOpen, setVolumeEditorOpen] = useState(false);
  const [chapterEditorOpen, setChapterEditorOpen] = useState(false);
  const [lessonEditorOpen, setLessonEditorOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);

  // Edit state
  const [editingVolume, setEditingVolume] = useState<Volume | null>(null);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [selectedVolumeId, setSelectedVolumeId] = useState<string | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "volume" | "chapter" | "lesson";
    id: string;
    title: string;
  } | null>(null);

  // Filter items based on search
  const filteredVolumes = useMemo(() => {
    if (!searchQuery.trim()) return volumes;
    const query = searchQuery.toLowerCase();
    return volumes.filter(
      (v) =>
        v.title.toLowerCase().includes(query) ||
        v.description?.toLowerCase().includes(query),
    );
  }, [volumes, searchQuery]);

  // Helper functions for drills/quizzes filtering
  const getDrillsForLesson = useCallback((lessonId: string) => {
    return drills.filter(d => d.lessonId === lessonId);
  }, [drills]);

  const getQuizzesForLesson = useCallback((lessonId: string) => {
    return quizzes.filter(q => q.lessonId === lessonId);
  }, [quizzes]);

  const getDrillsForChapter = useCallback((chapterId: string) => {
    return drills.filter(d => d.chapterId === chapterId && !d.lessonId);
  }, [drills]);

  const getQuizzesForChapter = useCallback((chapterId: string) => {
    return quizzes.filter(q => q.chapterId === chapterId && !q.lessonId);
  }, [quizzes]);

  const getDrillsForVolume = useCallback((volumeId: string) => {
    return drills.filter(d => d.volumeId === volumeId && !d.chapterId && !d.lessonId);
  }, [drills]);

  const getQuizzesForVolume = useCallback((volumeId: string) => {
    return quizzes.filter(q => q.volumeId === volumeId && !q.chapterId && !q.lessonId);
  }, [quizzes]);

  const getUnassignedDrills = useCallback(() => {
    return drills.filter(d => !d.volumeId && !d.chapterId && !d.lessonId);
  }, [drills]);

  const getUnassignedQuizzes = useCallback(() => {
    return quizzes.filter(q => !q.volumeId && !q.chapterId && !q.lessonId);
  }, [quizzes]);

  const getModeColor = (mode: string) => {
    switch (mode) {
      case 'ACQUIRE': return 'text-blue-400 border-blue-400/30';
      case 'FORGE': return 'text-yellow-400 border-yellow-400/30';
      case 'PERFORM': return 'text-terminal-red border-terminal-red/30';
      default: return 'text-muted-foreground';
    }
  };

  // Statistics
  const totalChapters = useMemo(() => Object.values(chapters).flat().length, [chapters]);
  const totalLessons = useMemo(() => Object.values(lessons).flat().length, [lessons]);

  const loadVolumes = useCallback(async () => {
    setLoading(true);
    try {
      // Load volumes and additional data in parallel
      const [volumeData, drillsData, quizzesData, mediaData] = await Promise.all([
        getVolumes(undefined, selectedCourseId),
        getDrills({ courseId: selectedCourseId }),
        getQuizzes({ courseId: selectedCourseId }),
        getMediaAssets({ courseId: selectedCourseId }),
      ]);
      
      setVolumes(volumeData);
      setDrills(drillsData);
      setQuizzes(quizzesData);
      setMedia(mediaData);

      // Check URL params for initial state
      const volumeParam = searchParams.get("volume");
      if (volumeParam) {
        const volume = volumeData.find(
          (v) => v.volumeNumber === parseInt(volumeParam),
        );
        if (volume) {
          setExpandedVolumes(new Set([volume.id]));
          loadChapters(volume.id);
        }
      }

      // Check for action param
      const action = searchParams.get("action");
      if (action === "new-volume") {
        setVolumeEditorOpen(true);
      }
    } catch (error) {
      console.error("Error loading volumes:", error);
    } finally {
      setLoading(false);
    }
  }, [searchParams, selectedCourseId]);

  const loadChapters = async (volumeId: string) => {
    if (chapters[volumeId]) return;
    try {
      const chapterData = await getChapters(volumeId, undefined, selectedCourseId);
      setChapters((prev) => ({ ...prev, [volumeId]: chapterData }));
    } catch (error) {
      console.error("Error loading chapters:", error);
    }
  };

  const loadLessons = async (chapterId: string) => {
    if (lessons[chapterId]) return;
    try {
      const lessonData = await getLessons(chapterId, undefined, undefined, selectedCourseId);
      setLessons((prev) => ({ ...prev, [chapterId]: lessonData }));
    } catch (error) {
      console.error("Error loading lessons:", error);
    }
  };

  useEffect(() => {
    loadVolumes();
  }, [loadVolumes]);

  // Clear cache when course changes
  useEffect(() => {
    setChapters({});
    setLessons({});
    setExpandedVolumes(new Set());
    setExpandedChapters(new Set());
    setExpandedLessons(new Set());
    setDrills([]);
    setQuizzes([]);
    setMedia([]);
  }, [selectedCourseId]);

  const toggleVolume = (volumeId: string) => {
    const newExpanded = new Set(expandedVolumes);
    if (newExpanded.has(volumeId)) {
      newExpanded.delete(volumeId);
    } else {
      newExpanded.add(volumeId);
      loadChapters(volumeId);
    }
    setExpandedVolumes(newExpanded);
  };

  const toggleChapter = (chapterId: string) => {
    const newExpanded = new Set(expandedChapters);
    if (newExpanded.has(chapterId)) {
      newExpanded.delete(chapterId);
    } else {
      newExpanded.add(chapterId);
      loadLessons(chapterId);
    }
    setExpandedChapters(newExpanded);
  };

  const toggleLesson = (lessonId: string) => {
    const newExpanded = new Set(expandedLessons);
    if (newExpanded.has(lessonId)) {
      newExpanded.delete(lessonId);
    } else {
      newExpanded.add(lessonId);
    }
    setExpandedLessons(newExpanded);
  };

  // CRUD Handlers
  const handleSaveVolume = async (
    data: Omit<Volume, "id" | "createdAt" | "updatedAt" | "createdBy">,
  ) => {
    if (!appUser) return;
    if (editingVolume) {
      await updateVolume(editingVolume.id, data, appUser.id);
    } else {
      await createVolume({ ...data, courseId: selectedCourseId }, appUser.id);
    }
    loadVolumes();
    setEditingVolume(null);
  };

  const handleSaveChapter = async (
    data: Omit<Chapter, "id" | "createdAt" | "updatedAt" | "createdBy">,
  ) => {
    if (!appUser) return;
    if (editingChapter) {
      await updateChapter(editingChapter.id, data, appUser.id);
    } else {
      await createChapter({ ...data, courseId: selectedCourseId }, appUser.id);
    }
    // Reload chapters for this volume
    if (selectedVolumeId) {
      setChapters((prev) => ({
        ...prev,
        [selectedVolumeId]: undefined as any,
      }));
      loadChapters(selectedVolumeId);
    }
    setEditingChapter(null);
  };

  const handleSaveLesson = async (
    data: Omit<Lesson, "id" | "createdAt" | "updatedAt" | "createdBy">,
  ) => {
    if (!appUser) return;
    if (editingLesson) {
      await updateLesson(editingLesson.id, data, appUser.id);
    } else {
      await createLesson({ ...data, courseId: selectedCourseId }, appUser.id);
    }
    // Reload lessons for this chapter
    if (selectedChapterId) {
      setLessons((prev) => ({
        ...prev,
        [selectedChapterId]: undefined as any,
      }));
      loadLessons(selectedChapterId);
    }
    setEditingLesson(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget || !appUser) return;
    try {
      if (deleteTarget.type === "volume") {
        await deleteVolume(deleteTarget.id, appUser.id);
        loadVolumes();
      } else if (deleteTarget.type === "chapter") {
        await deleteChapter(deleteTarget.id, appUser.id);
        // Find parent volume and reload chapters
        const chapter = Object.values(chapters)
          .flat()
          .find((c) => c.id === deleteTarget.id);
        if (chapter) {
          setChapters((prev) => ({
            ...prev,
            [chapter.volumeId]: undefined as any,
          }));
          loadChapters(chapter.volumeId);
        }
      } else if (deleteTarget.type === "lesson") {
        await deleteLesson(deleteTarget.id, appUser.id);
        // Find parent chapter and reload lessons
        const lesson = Object.values(lessons)
          .flat()
          .find((l) => l.id === deleteTarget.id);
        if (lesson) {
          setLessons((prev) => ({
            ...prev,
            [lesson.chapterId]: undefined as any,
          }));
          loadLessons(lesson.chapterId);
        }
      }
    } catch (error) {
      console.error("Error deleting:", error);
    }
    setDeleteTarget(null);
    setDeleteDialogOpen(false);
  };

  // Expand/Collapse all
  const expandAll = async () => {
    setLoading(true);
    try {
      setExpandedVolumes(new Set(volumes.map((v) => v.id)));

      // Optimized: Fetch ALL chapters and lessons in parallel (with courseId filter)
      const [allChapters, allLessons] = await Promise.all([
        getChapters(undefined, undefined, selectedCourseId),
        getLessons(undefined, undefined, undefined, selectedCourseId),
      ]);

      // Distribute chapters to map
      const newChaptersMap: Record<string, Chapter[]> = {};
      volumes.forEach((vol) => {
        newChaptersMap[vol.id] = allChapters.filter(
          (c) => c.volumeId === vol.id,
        );
      });
      setChapters((prev) => ({ ...prev, ...newChaptersMap }));

      // Distribute lessons to map
      const newLessonsMap: Record<string, Lesson[]> = {};
      allChapters.forEach((ch) => {
        newLessonsMap[ch.id] = allLessons.filter((l) => l.chapterId === ch.id);
        setExpandedChapters((prev) => new Set([...prev, ch.id]));
      });
      setLessons((prev) => ({ ...prev, ...newLessonsMap }));
    } catch (error) {
      console.error("Error expanding all:", error);
    } finally {
      setLoading(false);
    }
  };

  const collapseAll = () => {
    setExpandedVolumes(new Set());
    setExpandedChapters(new Set());
    setExpandedLessons(new Set());
  };

  // Duplicate handlers
  const handleDuplicateVolume = async (volume: Volume) => {
    if (!appUser) return;
    const newVolume = {
      volumeNumber: volume.volumeNumber + 0.1, // Will need manual adjustment
      title: `${volume.title} (Copy)`,
      description: volume.description,
      cefrLevelStart: volume.cefrLevelStart,
      cefrLevelEnd: volume.cefrLevelEnd,
      estimatedWeeks: volume.estimatedWeeks,
      estimatedHoursPerDay: volume.estimatedHoursPerDay,
      objectives: volume.objectives,
      status: "draft" as ContentStatus,
      order: volume.order + 0.1,
      courseId: selectedCourseId,
    };
    await createVolume(newVolume, appUser.id);
    loadVolumes();
  };

  const handleDuplicateChapter = async (chapter: Chapter) => {
    if (!appUser) return;
    const newChapter = {
      volumeId: chapter.volumeId,
      chapterNumber: chapter.chapterNumber + 0.1,
      title: `${chapter.title} (Copy)`,
      description: chapter.description,
      contentPages: chapter.contentPages || [],
      estimatedMinutes: chapter.estimatedMinutes,
      objectives: chapter.objectives,
      status: "draft" as ContentStatus,
      order: chapter.order + 0.1,
      courseId: selectedCourseId,
    };
    await createChapter(newChapter, appUser.id);
    setChapters((prev) => ({ ...prev, [chapter.volumeId]: undefined as any }));
    loadChapters(chapter.volumeId);
  };

  const handleDuplicateLesson = async (lesson: Lesson) => {
    if (!appUser) return;
    const newLesson = {
      volumeId: lesson.volumeId,
      chapterId: lesson.chapterId,
      lessonNumber: lesson.lessonNumber + 0.1,
      title: `${lesson.title} (Copy)`,
      description: lesson.description,
      contentPages: lesson.contentPages || [],
      mode: lesson.mode,
      estimatedMinutes: lesson.estimatedMinutes,
      status: "draft" as ContentStatus,
      order: lesson.order + 0.1,
      resources: [],
      drills: [],
      quizzes: [],
      courseId: selectedCourseId,
    };
    await createLesson(newLesson, appUser.id);
    setLessons((prev) => ({ ...prev, [lesson.chapterId]: undefined as any }));
    loadLessons(lesson.chapterId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan">
            CURRICULUM MANAGEMENT
          </h1>
          <p className="font-mono text-xs sm:text-sm text-muted-foreground">
            Manage volumes, chapters, and lessons
          </p>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <Button
            onClick={loadVolumes}
            variant="outline"
            className="font-mono text-xs flex-1 sm:flex-none"
            disabled={loading}
          >
            <RefreshCw className={cn("mr-2 h-4 w-4", loading && "animate-spin")} />
            Refresh
          </Button>
          <Button asChild variant="outline" className="font-mono text-xs flex-1 sm:flex-none">
            <Link href="/admin/curriculum/trash">
              <Trash2 className="mr-2 h-4 w-4" />
              Trash
            </Link>
          </Button>
          <Button
            onClick={() => {
              setEditingVolume(null);
              setVolumeEditorOpen(true);
            }}
            className="font-mono text-xs w-full sm:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Volume
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 text-terminal-cyan shrink-0" />
              <div className="min-w-0">
                <p className="font-mono text-lg sm:text-2xl font-bold">{volumes.length}</p>
                <p className="font-mono text-[10px] sm:text-xs text-muted-foreground truncate">Volumes</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-400 shrink-0" />
              <div className="min-w-0">
                <p className="font-mono text-lg sm:text-2xl font-bold">{totalChapters}</p>
                <p className="font-mono text-[10px] sm:text-xs text-muted-foreground truncate">Chapters</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5 text-purple-400 shrink-0" />
              <div className="min-w-0">
                <p className="font-mono text-lg sm:text-2xl font-bold">{totalLessons}</p>
                <p className="font-mono text-[10px] sm:text-xs text-muted-foreground truncate">Lessons</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-orange-400 shrink-0" />
              <div className="min-w-0">
                <p className="font-mono text-lg sm:text-2xl font-bold">{drills.length}</p>
                <p className="font-mono text-[10px] sm:text-xs text-muted-foreground truncate">Drills</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-400 shrink-0" />
              <div className="min-w-0">
                <p className="font-mono text-lg sm:text-2xl font-bold">{quizzes.length}</p>
                <p className="font-mono text-[10px] sm:text-xs text-muted-foreground truncate">Quizzes</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 sm:h-5 sm:w-5 text-pink-400 shrink-0" />
              <div className="min-w-0">
                <p className="font-mono text-lg sm:text-2xl font-bold">{media.length}</p>
                <p className="font-mono text-[10px] sm:text-xs text-muted-foreground truncate">Media</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search volumes, chapters, lessons..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 font-mono text-sm"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute right-1 top-1/2 -translate-y-1/2"
              onClick={() => setSearchQuery("")}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={expandAll}
            className="font-mono text-xs"
          >
            <ChevronsUpDown className="mr-1 h-3 w-3" />
            Expand All
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={collapseAll}
            className="font-mono text-xs"
          >
            <ChevronsDownUp className="mr-1 h-3 w-3" />
            Collapse All
          </Button>
        </div>
      </div>

      {/* Tree View */}
      <Card className="py-3 sm:py-6">
        <CardHeader className="pb-3 px-3 sm:px-6">
          <CardTitle className="font-mono text-sm">
            CURRICULUM STRUCTURE
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 sm:px-6">
          <ScrollArea className="h-[60vh]">
            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : volumes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <BookOpen className="mb-4 h-12 w-12 text-muted-foreground" />
                <p className="font-mono text-sm text-muted-foreground">
                  No volumes created yet
                </p>
                <Button
                  variant="outline"
                  className="mt-4 font-mono text-xs"
                  onClick={() => setVolumeEditorOpen(true)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create First Volume
                </Button>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredVolumes.map((volume) => (
                  <div key={volume.id}>
                    {/* Volume Row */}
                    <div
                      className={cn(
                        "flex items-center justify-between rounded-md px-2 py-2 transition-colors hover:bg-accent gap-2",
                        expandedVolumes.has(volume.id) && "bg-accent/50",
                      )}
                    >
                      <div
                        className="flex flex-1 cursor-pointer items-center gap-2 min-w-0"
                        onClick={() => toggleVolume(volume.id)}
                      >
                        {expandedVolumes.has(volume.id) ? (
                          <ChevronDown className="h-4 w-4 text-terminal-cyan shrink-0" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0" />
                        )}
                        <BookOpen className="h-4 w-4 text-terminal-cyan shrink-0" />
                        <span className="font-mono text-xs sm:text-sm font-medium break-words leading-tight">
                          Vol {volume.volumeNumber}: {volume.title}
                        </span>
                        <Badge
                          variant="outline"
                          className="font-mono text-[10px] sm:text-xs shrink-0 hidden sm:inline-flex"
                        >
                          {volume.cefrLevelStart}→{volume.cefrLevelEnd}
                        </Badge>
                        <span className="hidden sm:inline-flex shrink-0">
                          {getStatusBadge(volume.status)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/admin/curriculum/volumes/${volume.id}`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button variant="ghost" size="icon-sm" className="shrink-0 hover:text-terminal-cyan">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </Link>
                        <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/admin/curriculum/volumes/${volume.id}`}
                            >
                              <ExternalLink className="mr-2 h-4 w-4" />
                              Open Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setPreviewItem({ type: "volume", data: volume });
                              setPreviewDialogOpen(true);
                            }}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            Preview
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedVolumeId(volume.id);
                              setEditingChapter(null);
                              setChapterEditorOpen(true);
                            }}
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Add Chapter
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => {
                              setEditingVolume(volume);
                              setVolumeEditorOpen(true);
                            }}
                          >
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDuplicateVolume(volume)}
                          >
                            <Copy className="mr-2 h-4 w-4" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => {
                              setDeleteTarget({
                                type: "volume",
                                id: volume.id,
                                title: volume.title,
                              });
                              setDeleteDialogOpen(true);
                            }}
                            className="text-terminal-red focus:text-terminal-red"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      </div>
                    </div>

                    {/* Chapters */}
                    {expandedVolumes.has(volume.id) && (
                      <div className="ml-1 sm:ml-6 border-l border-border pl-1 sm:pl-4">
                        {/* Volume-level drills/quizzes */}
                        {(() => {
                          const volumeDrills = getDrillsForVolume(volume.id);
                          const volumeQuizzes = getQuizzesForVolume(volume.id);
                          if (volumeDrills.length > 0 || volumeQuizzes.length > 0) {
                            return (
                              <div className="pl-2 py-2 bg-accent/20 rounded-md mb-2">
                                <p className="font-mono text-[10px] text-muted-foreground mb-1">Volume-level content:</p>
                                <div className="flex flex-wrap gap-1">
                                  {volumeDrills.map(drill => (
                                    <Link key={drill.id} href={`/admin/drills?edit=${drill.id}`}>
                                      <Badge variant="outline" className="font-mono text-[10px] hover:bg-accent cursor-pointer">
                                        <Zap className="mr-1 h-2 w-2 text-orange-400" />
                                        {drill.title || drill.type}
                                      </Badge>
                                    </Link>
                                  ))}
                                  {volumeQuizzes.map(quiz => (
                                    <Link key={quiz.id} href={`/admin/quizzes?edit=${quiz.id}`}>
                                      <Badge variant="outline" className="font-mono text-[10px] hover:bg-accent cursor-pointer">
                                        <HelpCircle className="mr-1 h-2 w-2 text-green-400" />
                                        {quiz.title}
                                      </Badge>
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            );
                          }
                          return null;
                        })()}
                        
                        {!chapters[volume.id] ? (
                          <div className="space-y-1 py-2">
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-full" />
                          </div>
                        ) : chapters[volume.id].length === 0 ? (
                          <div className="py-4 text-center">
                            <p className="font-mono text-xs text-muted-foreground">
                              No chapters yet
                            </p>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="mt-2 font-mono text-xs"
                              onClick={() => {
                                setSelectedVolumeId(volume.id);
                                setEditingChapter(null);
                                setChapterEditorOpen(true);
                              }}
                            >
                              <Plus className="mr-1 h-3 w-3" />
                              Add Chapter
                            </Button>
                          </div>
                        ) : (
                          chapters[volume.id].map((chapter) => (
                            <div key={chapter.id}>
                              {/* Chapter Row */}
                              <div
                                className={cn(
                                  "flex items-center justify-between rounded-md px-2 py-2 transition-colors hover:bg-accent gap-2",
                                  expandedChapters.has(chapter.id) &&
                                  "bg-accent/50",
                                )}
                              >
                                <div
                                  className="flex flex-1 cursor-pointer items-center gap-2 min-w-0"
                                  onClick={() => toggleChapter(chapter.id)}
                                >
                                  {expandedChapters.has(chapter.id) ? (
                                    <ChevronDown className="h-4 w-4 text-yellow-400 shrink-0" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4 shrink-0" />
                                  )}
                                  <FileText className="h-4 w-4 text-yellow-400 shrink-0 hidden sm:block" />
                                  <span className="font-mono text-xs sm:text-sm break-words leading-tight min-w-0">
                                    Ch {chapter.chapterNumber}: {chapter.title}
                                  </span>
                                  <span className="hidden sm:inline-flex shrink-0">
                                    {getStatusBadge(chapter.status)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Link
                                    href={`/admin/curriculum/chapters/${chapter.id}`}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Button variant="ghost" size="icon-sm" className="shrink-0 hover:text-yellow-400">
                                      <ExternalLink className="h-3 w-3" />
                                    </Button>
                                  </Link>
                                  <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon-sm"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem asChild>
                                      <Link
                                        href={`/admin/curriculum/chapters/${chapter.id}`}
                                      >
                                        <ExternalLink className="mr-2 h-4 w-4" />
                                        Open Details
                                      </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setPreviewItem({
                                          type: "chapter",
                                          data: chapter,
                                        });
                                        setPreviewDialogOpen(true);
                                      }}
                                    >
                                      <Eye className="mr-2 h-4 w-4" />
                                      Preview
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setSelectedVolumeId(volume.id);
                                        setSelectedChapterId(chapter.id);
                                        setEditingLesson(null);
                                        setLessonEditorOpen(true);
                                      }}
                                    >
                                      <Plus className="mr-2 h-4 w-4" />
                                      Add Lesson
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setSelectedVolumeId(volume.id);
                                        setEditingChapter(chapter);
                                        setChapterEditorOpen(true);
                                      }}
                                    >
                                      <Pencil className="mr-2 h-4 w-4" />
                                      Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleDuplicateChapter(chapter)
                                      }
                                    >
                                      <Copy className="mr-2 h-4 w-4" />
                                      Duplicate
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setDeleteTarget({
                                          type: "chapter",
                                          id: chapter.id,
                                          title: chapter.title,
                                        });
                                        setDeleteDialogOpen(true);
                                      }}
                                      className="text-terminal-red focus:text-terminal-red"
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                                </div>
                              </div>

                              {/* Lessons */}
                              {expandedChapters.has(chapter.id) && (
                                <div className="ml-1 sm:ml-6 border-l border-border pl-1 sm:pl-4">
                                  {/* Chapter-level drills/quizzes */}
                                  {(() => {
                                    const chapterDrills = getDrillsForChapter(chapter.id);
                                    const chapterQuizzes = getQuizzesForChapter(chapter.id);
                                    if (chapterDrills.length > 0 || chapterQuizzes.length > 0) {
                                      return (
                                        <div className="pl-2 py-2 bg-accent/20 rounded-md mb-2">
                                          <p className="font-mono text-[10px] text-muted-foreground mb-1">Chapter-level content:</p>
                                          <div className="flex flex-wrap gap-1">
                                            {chapterDrills.map(drill => (
                                              <Link key={drill.id} href={`/admin/drills?edit=${drill.id}`}>
                                                <Badge variant="outline" className="font-mono text-[10px] hover:bg-accent cursor-pointer">
                                                  <Zap className="mr-1 h-2 w-2 text-orange-400" />
                                                  {drill.title || drill.type}
                                                </Badge>
                                              </Link>
                                            ))}
                                            {chapterQuizzes.map(quiz => (
                                              <Link key={quiz.id} href={`/admin/quizzes?edit=${quiz.id}`}>
                                                <Badge variant="outline" className="font-mono text-[10px] hover:bg-accent cursor-pointer">
                                                  <HelpCircle className="mr-1 h-2 w-2 text-green-400" />
                                                  {quiz.title}
                                                </Badge>
                                              </Link>
                                            ))}
                                          </div>
                                        </div>
                                      );
                                    }
                                    return null;
                                  })()}
                                  
                                  {!lessons[chapter.id] ? (
                                    <div className="space-y-1 py-2">
                                      <Skeleton className="h-6 w-full" />
                                    </div>
                                  ) : lessons[chapter.id].length === 0 ? (
                                    <div className="py-4 text-center">
                                      <p className="font-mono text-xs text-muted-foreground">
                                        No lessons yet
                                      </p>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="mt-2 font-mono text-xs"
                                        onClick={() => {
                                          setSelectedVolumeId(volume.id);
                                          setSelectedChapterId(chapter.id);
                                          setEditingLesson(null);
                                          setLessonEditorOpen(true);
                                        }}
                                      >
                                        <Plus className="mr-1 h-3 w-3" />
                                        Add Lesson
                                      </Button>
                                    </div>
                                  ) : (
                                    lessons[chapter.id].map((lesson) => {
                                      const lessonDrills = getDrillsForLesson(lesson.id);
                                      const lessonQuizzes = getQuizzesForLesson(lesson.id);
                                      const hasContent = lessonDrills.length > 0 || lessonQuizzes.length > 0;
                                      const isLessonExpanded = expandedLessons.has(lesson.id);
                                      
                                      return (
                                        <div key={lesson.id} className={cn("border-l-2 ml-1", getModeColor(lesson.mode))}>
                                          <div
                                            className={cn(
                                              "flex items-center justify-between rounded-md px-2 py-1.5 transition-colors hover:bg-accent ml-1",
                                              isLessonExpanded && "bg-accent/50"
                                            )}
                                          >
                                            <div 
                                              className="flex flex-1 items-center gap-2 min-w-0 cursor-pointer"
                                              onClick={() => hasContent && toggleLesson(lesson.id)}
                                            >
                                              {hasContent ? (
                                                isLessonExpanded ? (
                                                  <ChevronDown className={cn("h-3 w-3 shrink-0", getModeColor(lesson.mode).split(' ')[0])} />
                                                ) : (
                                                  <ChevronRight className="h-3 w-3 shrink-0" />
                                                )
                                              ) : (
                                                <span className="w-3 shrink-0" />
                                              )}
                                              <GraduationCap className={cn("h-4 w-4 shrink-0 hidden sm:block", getModeColor(lesson.mode).split(' ')[0])} />
                                              <span className="font-mono text-xs break-words leading-tight min-w-0">
                                                L{lesson.lessonNumber}: {lesson.title}
                                              </span>
                                              <Badge
                                                variant="outline"
                                                className={cn(
                                                  "font-mono text-xs shrink-0",
                                                  getModeColor(lesson.mode)
                                                )}
                                              >
                                                {lesson.mode}
                                              </Badge>
                                              {lessonDrills.length > 0 && (
                                                <Badge variant="outline" className="font-mono text-[10px] py-0 text-orange-400 hidden sm:inline-flex">
                                                  {lessonDrills.length}
                                                  <Zap className="ml-0.5 h-2 w-2" />
                                                </Badge>
                                              )}
                                              {lessonQuizzes.length > 0 && (
                                                <Badge variant="outline" className="font-mono text-[10px] py-0 text-green-400 hidden sm:inline-flex">
                                                  {lessonQuizzes.length}
                                                  <HelpCircle className="ml-0.5 h-2 w-2" />
                                                </Badge>
                                              )}
                                              <span className="hidden sm:inline-flex shrink-0">
                                                {getStatusBadge(lesson.status)}
                                              </span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                              <Link
                                                href={`/admin/curriculum/lessons/${lesson.id}`}
                                                onClick={(e) => e.stopPropagation()}
                                              >
                                                <Button variant="ghost" size="icon-sm" className="h-5 w-5 shrink-0 hover:text-purple-400">
                                                  <ExternalLink className="h-2.5 w-2.5" />
                                                </Button>
                                              </Link>
                                              <DropdownMenu>
                                              <DropdownMenuTrigger asChild>
                                                <Button
                                                  variant="ghost"
                                                  size="icon-sm"
                                                  onClick={(e) => e.stopPropagation()}
                                                >
                                                  <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                              </DropdownMenuTrigger>
                                              <DropdownMenuContent align="end">
                                                <DropdownMenuItem asChild>
                                                  <Link
                                                    href={`/admin/curriculum/lessons/${lesson.id}`}
                                                  >
                                                    <ExternalLink className="mr-2 h-4 w-4" />
                                                    Open Details
                                                  </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                  onClick={() => {
                                                    setPreviewItem({
                                                      type: "lesson",
                                                      data: lesson,
                                                    });
                                                    setPreviewDialogOpen(true);
                                                  }}
                                                >
                                                  <Eye className="mr-2 h-4 w-4" />
                                                  Preview
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                  onClick={() => {
                                                    setSelectedVolumeId(volume.id);
                                                    setSelectedChapterId(
                                                      chapter.id,
                                                    );
                                                    setEditingLesson(lesson);
                                                    setLessonEditorOpen(true);
                                                  }}
                                                >
                                                  <Pencil className="mr-2 h-4 w-4" />
                                                  Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                  onClick={() =>
                                                    handleDuplicateLesson(lesson)
                                                  }
                                                >
                                                  <Copy className="mr-2 h-4 w-4" />
                                                  Duplicate
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                  onClick={() => {
                                                    setDeleteTarget({
                                                      type: "lesson",
                                                      id: lesson.id,
                                                      title: lesson.title,
                                                    });
                                                    setDeleteDialogOpen(true);
                                                  }}
                                                  className="text-terminal-red focus:text-terminal-red"
                                                >
                                                  <Trash2 className="mr-2 h-4 w-4" />
                                                  Delete
                                                </DropdownMenuItem>
                                              </DropdownMenuContent>
                                            </DropdownMenu>
                                            </div>
                                          </div>
                                          
                                          {/* Lesson Drills/Quizzes */}
                                          {isLessonExpanded && hasContent && (
                                            <div className="ml-6 pl-2 py-1 space-y-1">
                                              {lessonDrills.map(drill => (
                                                <div key={drill.id} className="flex items-center justify-between text-xs bg-orange-400/5 rounded px-2 py-1">
                                                  <div className="flex items-center gap-2 min-w-0">
                                                    <Zap className="h-3 w-3 text-orange-400 shrink-0" />
                                                    <span className="font-mono text-orange-400 truncate">{drill.title || `${drill.type} drill`}</span>
                                                    <Badge variant="outline" className="font-mono text-[10px] py-0 hidden sm:inline-flex">
                                                      {drill.type}
                                                    </Badge>
                                                    <span className="text-muted-foreground hidden sm:inline">
                                                      ({drill.items?.length || 0} items)
                                                    </span>
                                                  </div>
                                                  <Link href={`/admin/drills?edit=${drill.id}`}>
                                                    <Button variant="ghost" size="icon-sm" className="h-5 w-5 shrink-0">
                                                      <Eye className="h-2.5 w-2.5" />
                                                    </Button>
                                                  </Link>
                                                </div>
                                              ))}
                                              {lessonQuizzes.map(quiz => (
                                                <div key={quiz.id} className="flex items-center justify-between text-xs bg-green-400/5 rounded px-2 py-1">
                                                  <div className="flex items-center gap-2 min-w-0">
                                                    <HelpCircle className="h-3 w-3 text-green-400 shrink-0" />
                                                    <span className="font-mono text-green-400 truncate">{quiz.title}</span>
                                                    <Badge variant="outline" className="font-mono text-[10px] py-0 hidden sm:inline-flex">
                                                      {quiz.type}
                                                    </Badge>
                                                    <span className="text-muted-foreground hidden sm:inline">
                                                      ({quiz.questions?.length || 0} questions)
                                                    </span>
                                                  </div>
                                                  <Link href={`/admin/quizzes?edit=${quiz.id}`}>
                                                    <Button variant="ghost" size="icon-sm" className="h-5 w-5 shrink-0">
                                                      <Eye className="h-2.5 w-2.5" />
                                                    </Button>
                                                  </Link>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })
                                  )}
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            
            {/* Unassigned Content */}
            {(getUnassignedDrills().length > 0 || getUnassignedQuizzes().length > 0) && (
              <Card className="mt-4 border-dashed border-muted-foreground/30">
                <CardHeader className="pb-2 px-3 sm:px-4">
                  <CardTitle className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                    <span className="text-yellow-500">⚠</span>
                    UNASSIGNED CONTENT (Not linked to curriculum)
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3 sm:px-4 space-y-2">
                  {getUnassignedDrills().map(drill => (
                    <div key={drill.id} className="flex items-center justify-between text-xs bg-orange-400/10 rounded px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Zap className="h-3 w-3 text-orange-400 shrink-0" />
                        <span className="font-mono truncate">{drill.title || `${drill.type} drill`}</span>
                        <Badge variant="outline" className="font-mono text-[10px] py-0 hidden sm:inline-flex">
                          {drill.type}
                        </Badge>
                      </div>
                      <Link href={`/admin/drills?edit=${drill.id}`}>
                        <Button variant="outline" size="sm" className="font-mono text-xs h-6 shrink-0">
                          Assign
                        </Button>
                      </Link>
                    </div>
                  ))}
                  {getUnassignedQuizzes().map(quiz => (
                    <div key={quiz.id} className="flex items-center justify-between text-xs bg-green-400/10 rounded px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <HelpCircle className="h-3 w-3 text-green-400 shrink-0" />
                        <span className="font-mono truncate">{quiz.title}</span>
                        <Badge variant="outline" className="font-mono text-[10px] py-0 hidden sm:inline-flex">
                          {quiz.type}
                        </Badge>
                      </div>
                      <Link href={`/admin/quizzes?edit=${quiz.id}`}>
                        <Button variant="outline" size="sm" className="font-mono text-xs h-6 shrink-0">
                          Assign
                        </Button>
                      </Link>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Editors */}
      <VolumeEditor
        open={volumeEditorOpen}
        onOpenChange={setVolumeEditorOpen}
        onSave={handleSaveVolume}
        initialData={editingVolume || undefined}
      />

      {selectedVolumeId && (
        <ChapterEditor
          open={chapterEditorOpen}
          onOpenChange={setChapterEditorOpen}
          onSave={handleSaveChapter}
          initialData={editingChapter || undefined}
          volumeId={selectedVolumeId}
        />
      )}

      {selectedVolumeId && selectedChapterId && (
        <LessonEditor
          open={lessonEditorOpen}
          onOpenChange={setLessonEditorOpen}
          onSave={handleSaveLesson}
          initialData={editingLesson || undefined}
          volumeId={selectedVolumeId}
          chapterId={selectedChapterId}
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-mono text-terminal-red">
              MOVE TO TRASH
            </AlertDialogTitle>
            <AlertDialogDescription className="font-mono text-sm">
              Move{" "}
              <span className="font-bold">{deleteTarget?.title}</span>?
              {deleteTarget?.type === "volume" && (
                <span className="block mt-2 text-terminal-red">
                  This will also move all chapters and lessons within this volume.
                </span>
              )}
              {deleteTarget?.type === "chapter" && (
                <span className="block mt-2 text-terminal-red">
                  This will also move all lessons within this chapter.
                </span>
              )}
              <span className="block mt-2 text-muted-foreground">
                Items are permanently deleted after 30 days.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-mono text-xs">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-terminal-red font-mono text-xs hover:bg-terminal-red/90"
            >
              Move to trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Preview Dialog */}
      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-mono text-terminal-cyan flex items-center gap-2">
              {previewItem?.type === "volume" && (
                <BookOpen className="h-5 w-5" />
              )}
              {previewItem?.type === "chapter" && (
                <FileText className="h-5 w-5" />
              )}
              {previewItem?.type === "lesson" && (
                <GraduationCap className="h-5 w-5" />
              )}
              {previewItem?.type.toUpperCase()} PREVIEW
            </DialogTitle>
            <DialogDescription className="font-mono text-xs">
              Viewing content details
            </DialogDescription>
          </DialogHeader>

          {previewItem && (
            <div className="space-y-4">
              {/* Common fields */}
              <div className="space-y-2">
                <h3 className="font-mono text-lg font-bold">
                  {previewItem.data.title}
                </h3>
                {previewItem.data.description && (
                  <p className="font-mono text-sm text-muted-foreground">
                    {previewItem.data.description}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {getStatusBadge(previewItem.data.status)}
                  {previewItem.type === "volume" && (
                    <>
                      <Badge variant="outline" className="font-mono text-xs">
                        Vol {(previewItem.data as Volume).volumeNumber}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-xs">
                        {(previewItem.data as Volume).cefrLevelStart} →{" "}
                        {(previewItem.data as Volume).cefrLevelEnd}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-xs">
                        {(previewItem.data as Volume).estimatedWeeks} weeks
                      </Badge>
                    </>
                  )}
                  {previewItem.type === "chapter" && (
                    <>
                      <Badge variant="outline" className="font-mono text-xs">
                        Chapter {(previewItem.data as Chapter).chapterNumber}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-xs">
                        {(previewItem.data as Chapter).estimatedMinutes} min
                      </Badge>
                    </>
                  )}
                  {previewItem.type === "lesson" && (
                    <>
                      <Badge variant="outline" className="font-mono text-xs">
                        Lesson {(previewItem.data as Lesson).lessonNumber}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-mono text-xs",
                          (previewItem.data as Lesson).mode === "ACQUIRE" &&
                          "text-blue-400",
                          (previewItem.data as Lesson).mode === "FORGE" &&
                          "text-yellow-400",
                          (previewItem.data as Lesson).mode === "PERFORM" &&
                          "text-terminal-red",
                        )}
                      >
                        {(previewItem.data as Lesson).mode}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-xs">
                        {(previewItem.data as Lesson).estimatedMinutes} min
                      </Badge>
                    </>
                  )}
                </div>
              </div>

              <Separator />

              {/* Objectives for Volume and Chapter */}
              {(previewItem.type === "volume" ||
                previewItem.type === "chapter") &&
                (previewItem.data as Volume | Chapter).objectives?.length >
                0 && (
                  <>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="font-mono text-xs">
                          LEARNING OBJECTIVES
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="list-disc list-inside space-y-1">
                          {(previewItem.data as Volume | Chapter).objectives.map(
                            (obj, i) => (
                              <li key={i} className="font-mono text-sm">
                                {obj}
                              </li>
                            ),
                          )}
                        </ul>
                      </CardContent>
                    </Card>
                    <Separator />
                  </>
                )}

              {/* Content for Chapter and Lesson */}
              {(previewItem.type === "chapter" ||
                previewItem.type === "lesson") &&
                (previewItem.data as Chapter | Lesson).contentPages && 
                (previewItem.data as Chapter | Lesson).contentPages!.length > 0 && (
                  <>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="font-mono text-xs">
                          CONTENT PAGES
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {(previewItem.data as Chapter | Lesson).contentPages!.map((page, idx) => (
                            <div key={page.id} className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Badge variant="outline" className="font-mono text-xs">
                                {idx + 1}
                              </Badge>
                              <span>{page.label || `Page ${idx + 1}`}</span>
                              {page.estimatedMinutes && (
                                <span className="text-zinc-500">~{page.estimatedMinutes}m</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                    <Separator />
                  </>
                )}

              {/* Linked content for Lesson */}
              {previewItem.type === "lesson" && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="font-mono text-xs">
                      LINKED CONTENT
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="font-mono text-xs">
                      Drills: {(previewItem.data as Lesson).drills?.length || 0}
                    </Badge>
                    <Badge variant="outline" className="font-mono text-xs">
                      Quizzes:{" "}
                      {(previewItem.data as Lesson).quizzes?.length || 0}
                    </Badge>
                    <Badge variant="outline" className="font-mono text-xs">
                      Resources:{" "}
                      {(previewItem.data as Lesson).resources?.length || 0}
                    </Badge>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
