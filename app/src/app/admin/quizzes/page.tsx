"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  HelpCircle,
  Filter,
  Wand2,
  Copy,
  Loader2,
  Eye,
  X,
  FileText,
  Link,
  Search,
  Upload,
  RotateCcw,
} from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable, createSortableHeader } from "@/components/admin/data-table";
import { QuizBuilder } from "@/components/admin/quiz-builder";
import { QuizPreview } from "@/components/admin/quiz-preview";
import { QuizAIGenerator } from "@/components/admin/quiz-ai-generator";
import {
  AI_GENERATABLE_QUESTION_TYPES,
  QUESTION_TYPE_OPTIONS,
  QUIZ_TYPE_OPTIONS,
  normalizeQuizType,
  suggestTimePerQuestionBucket,
} from "@/components/admin/shared";
import { useAuth } from "@/lib/firebase/auth";
import { buildClientAIContext } from "@/lib/ai/client-context";
import {
  getQuizzes,
  getVolumes,
  getChapters,
  getLessons,
  createQuiz,
  updateQuiz,
  deleteQuiz,
} from "@/lib/firebase/admin";
import type {
  Quiz,
  Volume,
  Chapter,
  Lesson,
  QuizType,
  ContentStatus,
  QuizQuestion,
} from "@/types";
import { useAdminCourseStore } from "@/stores/admin-course-store";

const quizTypeLabels: Record<QuizType, string> = {
  fixed: "Fixed",
  adaptive: "Adaptive",
  placement: "Placement",
  gate: "Gate Test",
  initial: "Initial Assessment",
  final: "Final Exam",
  chapter_test: "Chapter Test",
  lesson_quiz: "Lesson Quiz",
};

const quizTypeColors: Record<QuizType, string> = {
  fixed: "text-blue-400",
  adaptive: "text-purple-400",
  placement: "text-terminal-cyan",
  gate: "text-terminal-red",
  initial: "text-yellow-400",
  final: "text-orange-400",
  chapter_test: "text-green-400",
  lesson_quiz: "text-pink-400",
};

export default function QuizzesPage() {
  const { appUser, user } = useAuth();
  const { selectedCourseId } = useAdminCourseStore();
  const searchParams = useSearchParams();

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [volumes, setVolumes] = useState<Volume[]>([]);
  const [allChapters, setAllChapters] = useState<Chapter[]>([]);
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);

  // Filters
  const [filterVolume, setFilterVolume] = useState<string>("all");
  const [filterChapter, setFilterChapter] = useState<string>("all");
  const [filterLesson, setFilterLesson] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Active filters calculation
  const activeFilterCount = [
    filterVolume !== "all",
    filterChapter !== "all",
    filterLesson !== "all",
    filterType !== "all",
    filterStatus !== "all",
    searchQuery.trim() !== "",
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  // Filter quizzes client-side for search
  const filteredQuizzes = useMemo(() => {
    if (!searchQuery.trim()) return quizzes;
    const query = searchQuery.toLowerCase();
    return quizzes.filter(
      (quiz) =>
        quiz.title.toLowerCase().includes(query) ||
        quiz.description?.toLowerCase().includes(query),
    );
  }, [quizzes, searchQuery]);

  const clearAllFilters = () => {
    setFilterVolume("all");
    setFilterChapter("all");
    setFilterLesson("all");
    setFilterType("all");
    setFilterStatus("all");
    setSearchQuery("");
  };

  // Derived state for filters
  const filteredChapters =
    filterVolume !== "all"
      ? allChapters.filter((c) => c.volumeId === filterVolume)
      : [];

  const filteredLessons =
    filterChapter !== "all"
      ? allLessons.filter((l) => l.chapterId === filterChapter)
      : [];

  // Dialogs
  const [builderOpen, setBuilderOpen] = useState(false);
  const [aiGeneratorOpen, setAiGeneratorOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Quiz | null>(null);

  // Preview state
  const [quizPreviewOpen, setQuizPreviewOpen] = useState(false);
  const [previewQuiz, setPreviewQuiz] = useState<Quiz | null>(null);

  const useSharedAIGenerator = true;

  // AI Generator state (legacy inline dialog; kept for compatibility)
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiTopics, setAiTopics] = useState("");
  const [aiQuestionCount, setAiQuestionCount] = useState(10);
  const [aiDifficulty, setAiDifficulty] = useState<1 | 2 | 3 | 4 | 5>(2);
  const [aiTimePerQuestion, setAiTimePerQuestion] = useState<number>(30);
  const [aiTimeTouched, setAiTimeTouched] = useState(false);
  const [aiPointsPerQuestion, setAiPointsPerQuestion] = useState<number>(10);
  const [aiShuffleQuestions, setAiShuffleQuestions] = useState(true);
  const [aiShuffleOptions, setAiShuffleOptions] = useState(true);
  const [aiSpeedBonus, setAiSpeedBonus] = useState(true);
  const [aiStreakBonus, setAiStreakBonus] = useState(false);
  const [aiPassingScore, setAiPassingScore] = useState<number>(70);
  const [aiMaxAttempts, setAiMaxAttempts] = useState<number | undefined>(undefined);
  const [aiShowFeedback, setAiShowFeedback] = useState(true);
  const [aiShowLeaderboard, setAiShowLeaderboard] = useState(true);
  const [aiLiveMode, setAiLiveMode] = useState(false);
  const [aiSelectedTypes, setAiSelectedTypes] = useState<string[]>(AI_GENERATABLE_QUESTION_TYPES);
  const [generatingAi, setGeneratingAi] = useState(false);

  const [aiSourceType, setAiSourceType] = useState<"prompt" | "document" | "text" | "url">("prompt");
  const [aiTextContent, setAiTextContent] = useState("");
  const [aiUrl, setAiUrl] = useState("");
  const [aiDocumentFile, setAiDocumentFile] = useState<File | null>(null);
  const [extractingContent, setExtractingContent] = useState(false);

  const [aiVolume, setAiVolume] = useState<string>("");
  const [aiChapter, setAiChapter] = useState<string>("");
  const [aiLesson, setAiLesson] = useState<string>("");
  const [aiQuizType, setAiQuizType] = useState<QuizType>("fixed");

  const aiChapters = aiVolume ? allChapters.filter((c) => c.volumeId === aiVolume) : [];
  const aiLessons = aiChapter ? allLessons.filter((l) => l.chapterId === aiChapter) : [];

  useEffect(() => {
    if (!aiGeneratorOpen) return;
    setAiTimeTouched(false);
  }, [aiGeneratorOpen]);

  useEffect(() => {
    if (!aiGeneratorOpen) return;
    if (aiTimeTouched) return;
    setAiTimePerQuestion(suggestTimePerQuestionBucket(aiSelectedTypes as any));
  }, [aiGeneratorOpen, aiSelectedTypes, aiTimeTouched]);

  // Load structure once based on initial load
  useEffect(() => {
    const loadStructure = async () => {
      try {
        const [volumesData, chaptersData, lessonsData] = await Promise.all([
          getVolumes(undefined, selectedCourseId),
          getChapters(undefined, undefined, selectedCourseId),
          getLessons(undefined, undefined, undefined, selectedCourseId),
        ]);
        setVolumes(volumesData);
        setAllChapters(chaptersData);
        setAllLessons(lessonsData);
      } catch (error) {
        console.error("Error loading structure:", error);
      }
    };
    loadStructure();
  }, [selectedCourseId]);

  // Handle URL params for volume and action
  useEffect(() => {
    const urlVolumeId = searchParams.get("volumeId");
    const urlChapterId = searchParams.get("chapterId");
    const urlLessonId = searchParams.get("lessonId");
    const action = searchParams.get("action");

    if (urlVolumeId) {
      setFilterVolume(urlVolumeId);
    }
    if (urlChapterId) {
      setFilterChapter(urlChapterId);
    }
    if (urlLessonId) {
      setFilterLesson(urlLessonId);
    }
    if (action === "new") {
      setBuilderOpen(true);
    }
  }, [searchParams]);

  const loadData = useCallback(async () => {
    try {
      const quizzesData = await getQuizzes({
        courseId: selectedCourseId,
        volumeId: filterVolume !== "all" ? filterVolume : undefined,
        chapterId: filterChapter !== "all" ? filterChapter : undefined,
        lessonId: filterLesson !== "all" ? filterLesson : undefined,
        type: filterType !== "all" ? filterType : undefined,
        status:
          filterStatus !== "all" ? (filterStatus as ContentStatus) : undefined,
      });
      setQuizzes(quizzesData);
    } catch (error) {
      console.error("Error loading quizzes:", error);
    }
  }, [selectedCourseId, filterVolume, filterChapter, filterLesson, filterType, filterStatus]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Reset filters when course changes
  useEffect(() => {
    setFilterVolume("all");
    setFilterChapter("all");
    setFilterLesson("all");
    setFilterType("all");
    setFilterStatus("all");
    setSearchQuery("");
  }, [selectedCourseId]);

  const handleSaveQuiz = async (
    data: Omit<Quiz, "id" | "createdAt" | "updatedAt" | "createdBy">,
  ) => {
    if (!appUser) return;
    if (editingQuiz) {
      await updateQuiz(
        editingQuiz.id,
        { ...data, courseId: selectedCourseId },
        appUser.id,
      );
    } else {
      await createQuiz({ ...data, courseId: selectedCourseId }, appUser.id);
    }
    loadData();
    setEditingQuiz(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget || !appUser) return;
    await deleteQuiz(deleteTarget.id, appUser.id);
    setDeleteTarget(null);
    setDeleteDialogOpen(false);
    loadData();
  };

  const handleGenerateWithAI = async () => {
    if (!appUser) return;

    let contentToUse = "";
    let promptToUse = aiPrompt;

    switch (aiSourceType) {
      case "prompt":
        if (!aiPrompt.trim()) return;
        contentToUse = aiPrompt;
        break;
      case "text":
        if (!aiTextContent.trim()) return;
        contentToUse = aiTextContent;
        promptToUse = `Generate a quiz based on the following content:\n\n${aiTextContent}`;
        break;
      case "document":
        if (!aiDocumentFile) return;
        setExtractingContent(true);
        try {
          const idToken = await user?.getIdToken();
          if (!idToken) throw new Error("Not authenticated");

          const formData = new FormData();
          formData.append("file", aiDocumentFile);
          const extractRes = await fetch("/api/admin/extract-document", {
            method: "POST",
            headers: { Authorization: `Bearer ${idToken}` },
            body: formData,
          });
          const extractData = await extractRes.json();
          if (!extractData.content) {
            throw new Error("Failed to extract document content");
          }
          contentToUse = extractData.content;
          promptToUse = `Generate a quiz based on the following document content:\n\n${extractData.content}`;
        } catch (error) {
          console.error("Error extracting document:", error);
          alert("Failed to extract document content. Please try again.");
          setExtractingContent(false);
          return;
        } finally {
          setExtractingContent(false);
        }
        break;
      case "url":
        if (!aiTextContent.trim()) {
          alert("Please extract the URL content first.");
          return;
        }
        contentToUse = aiTextContent;
        promptToUse = `Generate a quiz based on the following content from ${aiUrl}:\n\n${aiTextContent}`;
        break;
    }

    setGeneratingAi(true);
    try {
      const idToken = await user?.getIdToken();
      if (!idToken) throw new Error("Not authenticated");

      const response = await fetch("/api/admin/generate-quiz", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          prompt: promptToUse,
          topics: aiTopics
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          questionCount: aiQuestionCount,
          difficulty: aiDifficulty,
          questionTypes: aiSelectedTypes,
          timePerQuestion: aiTimePerQuestion,
          pointsPerQuestion: aiPointsPerQuestion,
          speedBonusEnabled: aiSpeedBonus,
          aiContext: buildClientAIContext({
            appUser,
            courseId: selectedCourseId,
            screenType: "quiz",
          }),
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({} as any));
        const reason = error?.reason ? ` (${error.reason})` : "";
        const debugMsg = error?.debug?.message ? ` - ${error.debug.message}` : "";
        throw new Error(`${error?.error || "Failed to generate quiz"}${reason}${debugMsg}`);
      }

      const { questions, title } = await response.json();

      await createQuiz(
        {
          title: title || `AI Generated: ${contentToUse.slice(0, 50)}`,
          description: `Generated from ${aiSourceType}: ${contentToUse.slice(0, 100)}...`,
          type: aiQuizType,
          questions: questions as QuizQuestion[],
          passingScore: aiPassingScore,
          maxAttempts: aiMaxAttempts,
          shuffleQuestions: aiShuffleQuestions,
          shuffleOptions: aiShuffleOptions,
          showFeedback: aiShowFeedback,
          status: "draft",
          isAIGenerated: true,
          aiPrompt: promptToUse,
          defaultQuestionTime: aiTimePerQuestion,
          speedBonusEnabled: aiSpeedBonus,
          streakBonusEnabled: aiStreakBonus,
          showLeaderboard: aiShowLeaderboard,
          liveMode: aiLiveMode,
          order: 0,
          courseId: selectedCourseId,
          volumeId: aiVolume && aiVolume !== "none" ? aiVolume : undefined,
          chapterId: aiChapter && aiChapter !== "none" ? aiChapter : undefined,
          lessonId: aiLesson && aiLesson !== "none" ? aiLesson : undefined,
        },
        appUser.id,
      );

      setAiGeneratorOpen(false);
      setAiPrompt("");
      setAiTextContent("");
      setAiUrl("");
      setAiDocumentFile(null);
      setAiTopics("");
      setAiVolume("");
      setAiChapter("");
      setAiLesson("");
      setAiQuizType("fixed");
      setAiPassingScore(70);
      setAiMaxAttempts(undefined);
      setAiShowFeedback(true);
      setAiShowLeaderboard(true);
      setAiLiveMode(false);
      setAiSelectedTypes(AI_GENERATABLE_QUESTION_TYPES);
      loadData();
    } catch (error) {
      console.error("Error generating quiz:", error);
      alert("Failed to generate quiz. Please try again.");
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleDuplicate = async (quiz: Quiz) => {
    if (!appUser) return;
    const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, createdBy: _createdBy, ...rest } = quiz;
    const duplicate: Omit<Quiz, "id" | "createdAt" | "updatedAt" | "createdBy"> = {
      ...rest,
      title: `${quiz.title} (Copy)`,
      status: "draft",
      courseId: selectedCourseId,
    };
    await createQuiz(duplicate, appUser.id);
    loadData();
  };

  const getVolumeName = (volumeId?: string) => {
    if (!volumeId || volumeId === "undefined" || volumeId === "none")
      return "Global";
    const volume = volumes.find((v) => v.id === volumeId);
    if (!volume) return "Not found";
    // Use volumeNumber, or order as fallback, or '?' if neither exists
    const volNum = volume.volumeNumber ?? volume.order ?? "?";
    return `Vol ${volNum}`;
  };

  const columns: ColumnDef<Quiz>[] = [
    {
      accessorKey: "title",
      header: createSortableHeader("Title"),
      cell: ({ row }) => (
        <div className="flex items-center gap-2 min-w-0">
          <HelpCircle
            className={`h-4 w-4 flex-shrink-0 ${
              quizTypeColors[normalizeQuizType(row.original.type)]
            }`}
          />
          <span
            className="font-medium line-clamp-1 break-words cursor-pointer hover:text-terminal-cyan transition-colors"
            onClick={() => {
              setPreviewQuiz(row.original);
              setQuizPreviewOpen(true);
            }}
            title={row.original.title}
          >
            {row.original.title}
          </span>
          {row.original.isAIGenerated && (
            <Badge
              variant="secondary"
              className="font-mono text-xs flex-shrink-0"
            >
              <Wand2 className="mr-1 h-3 w-3" />
              AI
            </Badge>
          )}
        </div>
      ),
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => {
        const type = normalizeQuizType(row.original.type);
        return (
          <Badge
            variant="outline"
            className={`font-mono text-xs ${quizTypeColors[type]}`}
          >
            {quizTypeLabels[type]}
          </Badge>
        );
      },
    },
    {
      accessorKey: "volumeId",
      header: "Volume",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {getVolumeName(row.original.volumeId)}
        </span>
      ),
    },
    {
      accessorKey: "questions",
      header: "Questions",
      cell: ({ row }) => (
        <span className="font-mono text-xs">
          {row.original.questions.length}
        </span>
      ),
    },
    {
      accessorKey: "passingScore",
      header: "Pass %",
      cell: ({ row }) => (
        <span className="font-mono text-xs">{row.original.passingScore}%</span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <Badge
            variant="outline"
            className={`font-mono text-xs ${
              status === "published"
                ? "text-terminal-green"
                : status === "draft"
                  ? "text-yellow-400"
                  : "text-muted-foreground"
            }`}
          >
            {status}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm">
              •••
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => {
                setPreviewQuiz(row.original);
                setQuizPreviewOpen(true);
              }}
            >
              <Eye className="mr-2 h-4 w-4" />
              Preview
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setEditingQuiz(row.original);
                setBuilderOpen(true);
              }}
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDuplicate(row.original)}>
              <Copy className="mr-2 h-4 w-4" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setDeleteTarget(row.original);
                setDeleteDialogOpen(true);
              }}
              className="text-terminal-red focus:text-terminal-red"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan">
            QUIZ MANAGEMENT
          </h1>
          <p className="font-mono text-xs sm:text-sm text-muted-foreground">
            Build quizzes manually or generate with AI
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={() => setAiGeneratorOpen(true)}
            className="font-mono text-xs w-full sm:w-auto"
          >
            <Wand2 className="mr-2 h-4 w-4" />
            Generate with AI
          </Button>
          <Button
            onClick={() => {
              setEditingQuiz(null);
              setBuilderOpen(true);
            }}
            className="font-mono text-xs w-full sm:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Quiz
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 font-mono text-sm">
              <Filter className="h-4 w-4" />
              FILTERS
              {activeFilterCount > 0 && (
                <Badge
                  variant="secondary"
                  className="font-mono text-xs h-5 px-1.5 bg-terminal-cyan/20 text-terminal-cyan"
                >
                  {activeFilterCount}
                </Badge>
              )}
            </CardTitle>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={`font-mono text-xs h-7 px-2 gap-1 ${
                hasActiveFilters
                  ? "text-terminal-red hover:text-terminal-red hover:bg-terminal-red/10"
                  : "text-muted-foreground"
              }`}
              onClick={clearAllFilters}
              disabled={!hasActiveFilters}
            >
              <RotateCcw className="h-3 w-3" />
              Clear All
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filters Row */}
          <div className="flex flex-col gap-3">
            {/* Search */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search quizzes by title or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-8 font-mono text-sm h-9"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 hover:bg-transparent"
                  onClick={() => setSearchQuery("")}
                >
                  <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                </Button>
              )}
            </div>

            {/* Filter Dropdowns */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              <Select
                value={filterVolume}
                onValueChange={(v) => {
                  setFilterVolume(v);
                  setFilterChapter("all");
                  setFilterLesson("all");
                }}
              >
                <SelectTrigger
                  className={`font-mono text-sm w-full h-9 ${filterVolume !== "all" ? "border-terminal-cyan/50 bg-terminal-cyan/5" : ""}`}
                >
                  <SelectValue placeholder="All Volumes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Volumes</SelectItem>
                  {volumes.map((vol) => (
                    <SelectItem key={vol.id} value={vol.id}>
                      Vol {vol.volumeNumber}: {vol.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={filterChapter}
                onValueChange={(v) => {
                  setFilterChapter(v);
                  setFilterLesson("all");
                }}
                disabled={filterVolume === "all"}
              >
                <SelectTrigger
                  className={`font-mono text-sm w-full h-9 ${filterChapter !== "all" ? "border-terminal-cyan/50 bg-terminal-cyan/5" : ""}`}
                >
                  <SelectValue placeholder="All Chapters" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Chapters</SelectItem>
                  {filteredChapters.map((ch) => (
                    <SelectItem key={ch.id} value={ch.id}>
                      Ch {ch.chapterNumber}: {ch.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={filterLesson}
                onValueChange={setFilterLesson}
                disabled={filterChapter === "all"}
              >
                <SelectTrigger
                  className={`font-mono text-sm w-full h-9 ${filterLesson !== "all" ? "border-terminal-cyan/50 bg-terminal-cyan/5" : ""}`}
                >
                  <SelectValue placeholder="All Lessons" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Lessons</SelectItem>
                  {filteredLessons.map((lesson) => (
                    <SelectItem key={lesson.id} value={lesson.id}>
                      L{lesson.lessonNumber}: {lesson.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger
                  className={`font-mono text-sm w-full h-9 ${filterType !== "all" ? "border-terminal-cyan/50 bg-terminal-cyan/5" : ""}`}
                >
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {Object.entries(quizTypeLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger
                  className={`font-mono text-sm w-full h-9 ${filterStatus !== "all" ? "border-terminal-cyan/50 bg-terminal-cyan/5" : ""}`}
                >
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filter Badges */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">
                Active:
              </span>
              {searchQuery.trim() && (
                <Badge
                  variant="secondary"
                  className="font-mono text-xs py-0.5 px-2 gap-1 bg-terminal-cyan/10 text-terminal-cyan border-terminal-cyan/30 hover:bg-terminal-cyan/20 cursor-pointer group"
                  onClick={() => setSearchQuery("")}
                >
                  <span className="text-muted-foreground">Search:</span>
                  <span className="truncate max-w-[100px]">
                    {searchQuery.length > 15
                      ? `${searchQuery.slice(0, 15)}...`
                      : searchQuery}
                  </span>
                  <X className="h-3 w-3 ml-1 opacity-50 group-hover:opacity-100" />
                </Badge>
              )}
              {filterVolume !== "all" && (
                <Badge
                  variant="secondary"
                  className="font-mono text-xs py-0.5 px-2 gap-1 bg-terminal-cyan/10 text-terminal-cyan border-terminal-cyan/30 hover:bg-terminal-cyan/20 cursor-pointer group"
                  onClick={() => {
                    setFilterVolume("all");
                    setFilterChapter("all");
                    setFilterLesson("all");
                  }}
                >
                  <span className="text-muted-foreground">Vol:</span>
                  <span>
                    {volumes.find((v) => v.id === filterVolume)?.volumeNumber}
                  </span>
                  <X className="h-3 w-3 ml-1 opacity-50 group-hover:opacity-100" />
                </Badge>
              )}
              {filterChapter !== "all" && (
                <Badge
                  variant="secondary"
                  className="font-mono text-xs py-0.5 px-2 gap-1 bg-terminal-cyan/10 text-terminal-cyan border-terminal-cyan/30 hover:bg-terminal-cyan/20 cursor-pointer group"
                  onClick={() => {
                    setFilterChapter("all");
                    setFilterLesson("all");
                  }}
                >
                  <span className="text-muted-foreground">Ch:</span>
                  <span>
                    {
                      allChapters.find((c) => c.id === filterChapter)
                        ?.chapterNumber
                    }
                  </span>
                  <X className="h-3 w-3 ml-1 opacity-50 group-hover:opacity-100" />
                </Badge>
              )}
              {filterLesson !== "all" && (
                <Badge
                  variant="secondary"
                  className="font-mono text-xs py-0.5 px-2 gap-1 bg-terminal-cyan/10 text-terminal-cyan border-terminal-cyan/30 hover:bg-terminal-cyan/20 cursor-pointer group"
                  onClick={() => setFilterLesson("all")}
                >
                  <span className="text-muted-foreground">L:</span>
                  <span>
                    {
                      allLessons.find((l) => l.id === filterLesson)
                        ?.lessonNumber
                    }
                  </span>
                  <X className="h-3 w-3 ml-1 opacity-50 group-hover:opacity-100" />
                </Badge>
              )}
              {filterType !== "all" && (
                <Badge
                  variant="secondary"
                  className="font-mono text-xs py-0.5 px-2 gap-1 bg-terminal-cyan/10 text-terminal-cyan border-terminal-cyan/30 hover:bg-terminal-cyan/20 cursor-pointer group"
                  onClick={() => setFilterType("all")}
                >
                  <span className="text-muted-foreground">Type:</span>
                  <span>{quizTypeLabels[filterType as QuizType]}</span>
                  <X className="h-3 w-3 ml-1 opacity-50 group-hover:opacity-100" />
                </Badge>
              )}
              {filterStatus !== "all" && (
                <Badge
                  variant="secondary"
                  className="font-mono text-xs py-0.5 px-2 gap-1 bg-terminal-cyan/10 text-terminal-cyan border-terminal-cyan/30 hover:bg-terminal-cyan/20 cursor-pointer group"
                  onClick={() => setFilterStatus("all")}
                >
                  <span className="text-muted-foreground">Status:</span>
                  <span className="capitalize">{filterStatus}</span>
                  <X className="h-3 w-3 ml-1 opacity-50 group-hover:opacity-100" />
                </Badge>
              )}
            </div>
          )}

          {/* Results count */}
          <div className="flex items-center justify-between text-xs font-mono text-muted-foreground border-t border-border pt-3">
            <span>
              {filteredQuizzes.length === quizzes.length ? (
                <>{quizzes.length} quizzes</>
              ) : (
                <>
                  <span className="text-terminal-cyan font-medium">
                    {filteredQuizzes.length}
                  </span>{" "}
                  of {quizzes.length} quizzes
                </>
              )}
            </span>
            {hasActiveFilters && (
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-xs text-muted-foreground hover:text-terminal-cyan"
                onClick={clearAllFilters}
              >
                Show all
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardContent className="pt-6">
          <DataTable
            columns={columns}
            data={filteredQuizzes}
            searchKey="title"
            searchPlaceholder="Search quizzes..."
          />
        </CardContent>
      </Card>

      {/* Quiz Builder */}
      <QuizBuilder
        open={builderOpen}
        onOpenChange={setBuilderOpen}
        onSave={handleSaveQuiz}
        initialData={editingQuiz || undefined}
        volumeId={filterVolume !== "all" ? filterVolume : undefined}
      />

      {useSharedAIGenerator && (
        <QuizAIGenerator
          open={aiGeneratorOpen}
          onOpenChange={setAiGeneratorOpen}
          onSuccess={loadData}
          volumes={volumes.length ? volumes : undefined}
          chapters={allChapters.length ? allChapters : undefined}
          lessons={allLessons.length ? allLessons : undefined}
          courseId={selectedCourseId}
        />
      )}

      {!useSharedAIGenerator && (
        <>
          {/* AI Generator Dialog */}
          <Dialog open={aiGeneratorOpen} onOpenChange={setAiGeneratorOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-mono text-terminal-cyan">
              <Wand2 className="h-5 w-5" />
              GENERATE QUIZ WITH AI
            </DialogTitle>
            <DialogDescription className="font-mono text-xs">
              Describe what you want to test and AI will generate questions
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Curriculum Location (Required) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="font-mono text-xs text-terminal-cyan">
                  CURRICULUM LOCATION{" "}
                  <span className="text-terminal-red">*</span>
                </Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="font-mono text-xs h-6 px-2 text-muted-foreground hover:text-terminal-red"
                  onClick={() => {
                    setAiVolume("");
                    setAiChapter("");
                    setAiLesson("");
                  }}
                  disabled={!aiVolume && !aiChapter && !aiLesson}
                >
                  <X className="h-3 w-3 mr-1" />
                  Clear
                </Button>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <Select
                  value={aiVolume || "none"}
                  onValueChange={(v) => {
                    setAiVolume(v === "none" ? "" : v);
                    setAiChapter("");
                    setAiLesson("");
                  }}
                >
                  <SelectTrigger className="font-mono text-xs">
                    <SelectValue placeholder="Select Volume" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Select Volume...</SelectItem>
                    {volumes.map((vol) => (
                      <SelectItem key={vol.id} value={vol.id}>
                        Vol {vol.volumeNumber}: {vol.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={aiChapter || "none"}
                  onValueChange={(v) => {
                    setAiChapter(v === "none" ? "" : v);
                    setAiLesson("");
                  }}
                  disabled={!aiVolume}
                >
                  <SelectTrigger className="font-mono text-xs">
                    <SelectValue placeholder="Select Chapter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Chapter</SelectItem>
                    {aiChapters.map((ch) => (
                      <SelectItem key={ch.id} value={ch.id}>
                        Ch {ch.chapterNumber}: {ch.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={aiLesson || "none"}
                  onValueChange={(v) => setAiLesson(v === "none" ? "" : v)}
                  disabled={!aiChapter}
                >
                  <SelectTrigger className="font-mono text-xs">
                    <SelectValue placeholder="Select Lesson" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Lesson</SelectItem>
                    {aiLessons.map((l) => (
                      <SelectItem key={l.id} value={l.id}>
                        L{l.lessonNumber}: {l.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Quiz Type Selection */}
            <div className="space-y-2">
              <Label className="font-mono text-xs text-terminal-cyan">
                QUIZ TYPE
              </Label>
              <Select
                value={aiQuizType}
                onValueChange={(v) => setAiQuizType(normalizeQuizType(v, "fixed"))}
              >
                <SelectTrigger className="font-mono text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {QUIZ_TYPE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="font-mono text-xs text-muted-foreground">
                Initial = antes del volumen, Final = después del volumen
              </p>
            </div>

            <div className="space-y-3">
              <Label className="font-mono text-xs text-terminal-cyan">
                QUIZ SETTINGS
              </Label>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="font-mono text-[10px] text-muted-foreground">
                    Passing Score (%)
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={aiPassingScore}
                    onChange={(e) =>
                      setAiPassingScore(parseInt(e.target.value) || 70)
                    }
                    className="font-mono text-xs h-8"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="font-mono text-[10px] text-muted-foreground">
                    Max Attempts
                  </Label>
                  <Input
                    type="number"
                    min={1}
                    value={aiMaxAttempts || ""}
                    onChange={(e) =>
                      setAiMaxAttempts(
                        e.target.value ? parseInt(e.target.value) : undefined,
                      )
                    }
                    placeholder="Unlimited"
                    className="font-mono text-xs h-8"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="ai-show-feedback"
                    checked={aiShowFeedback}
                    onCheckedChange={(c) => setAiShowFeedback(!!c)}
                  />
                  <label
                    htmlFor="ai-show-feedback"
                    className="font-mono text-xs cursor-pointer"
                  >
                    Show Feedback After
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="ai-show-leaderboard"
                    checked={aiShowLeaderboard}
                    onCheckedChange={(c) => setAiShowLeaderboard(!!c)}
                  />
                  <label
                    htmlFor="ai-show-leaderboard"
                    className="font-mono text-xs cursor-pointer"
                  >
                    Show Leaderboard
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="ai-live-mode"
                    checked={aiLiveMode}
                    onCheckedChange={(c) => setAiLiveMode(!!c)}
                  />
                  <label
                    htmlFor="ai-live-mode"
                    className="font-mono text-xs cursor-pointer"
                  >
                    Live Mode
                  </label>
                </div>
              </div>
            </div>

            {/* AI Question Types Selection */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="font-mono text-xs text-terminal-cyan">
                  TIPOS DE PREGUNTAS A GENERAR
                </Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="font-mono text-xs h-6 px-2"
                    onClick={() => setAiSelectedTypes(AI_GENERATABLE_QUESTION_TYPES)}
                  >
                    Todos
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="font-mono text-xs h-6 px-2"
                    onClick={() => setAiSelectedTypes([])}
                  >
                    Ninguno
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {QUESTION_TYPE_OPTIONS.map((type) => (
                  <div key={type.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`ai-type-${type.value}`}
                      checked={aiSelectedTypes.includes(type.value)}
                      disabled={!type.aiGeneratable}
                      onCheckedChange={(checked) => {
                        if (!type.aiGeneratable) return;
                        if (checked) {
                          setAiSelectedTypes([...aiSelectedTypes, type.value]);
                        } else {
                          setAiSelectedTypes(
                            aiSelectedTypes.filter((t) => t !== type.value),
                          );
                        }
                      }}
                    />
                    <label
                      htmlFor={`ai-type-${type.value}`}
                      className={`font-mono text-xs ${type.aiGeneratable ? "cursor-pointer" : "text-muted-foreground"}`}
                    >
                      {type.label}
                      {!type.aiGeneratable && (
                        <span className="ml-1 text-[10px]">(no AI)</span>
                      )}
                    </label>
                  </div>
                ))}
              </div>
              <p className="font-mono text-xs text-muted-foreground opacity-70">
                ⚠️ Audio Response y Hotspot requieren subir media manualmente.
              </p>
            </div>

            {/* Time Per Question */}
            <div className="space-y-2">
              <Label className="font-mono text-xs text-terminal-cyan">
                TIEMPO POR PREGUNTA (segundos)
              </Label>
              <div className="flex gap-2 flex-wrap">
                {[5, 10, 15, 20, 30, 45].map((time) => (
                  <Button
                    key={time}
                    type="button"
                    variant={aiTimePerQuestion === time ? "default" : "outline"}
                    size="sm"
                    className="font-mono text-xs"
                    onClick={() => {
                      setAiTimeTouched(true);
                      setAiTimePerQuestion(time);
                    }}
                  >
                    {time}s
                  </Button>
                ))}
                <Input
                  type="number"
                  min={5}
                  max={300}
                  value={aiTimePerQuestion}
                  onChange={(e) => {
                    setAiTimeTouched(true);
                    setAiTimePerQuestion(parseInt(e.target.value) || 30);
                  }}
                  className="w-20 font-mono text-xs h-8"
                  placeholder="Custom"
                />
              </div>
              <p className="font-mono text-xs text-muted-foreground">
                Todas las preguntas generadas tendrán este tiempo límite
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                Estimado total: {Math.round((aiQuestionCount * aiTimePerQuestion) / 60)} min
              </p>
            </div>

            <div className="space-y-4">
              {/* Curriculum Location */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="font-mono text-xs text-terminal-cyan">
                    CURRICULUM LOCATION (Optional)
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="font-mono text-xs h-6 px-2 text-muted-foreground hover:text-terminal-red"
                    onClick={() => {
                      setAiVolume("");
                      setAiChapter("");
                      setAiLesson("");
                    }}
                    disabled={!aiVolume && !aiChapter && !aiLesson}
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear
                  </Button>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <Select
                    value={aiVolume || "none"}
                    onValueChange={(v) => {
                      setAiVolume(v === "none" ? "" : v);
                      setAiChapter("");
                      setAiLesson("");
                    }}
                  >
                    <SelectTrigger className="font-mono text-xs">
                      <SelectValue placeholder="Select Volume" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Volume</SelectItem>
                      {volumes.map((vol) => (
                        <SelectItem key={vol.id} value={vol.id}>
                          Vol {vol.volumeNumber}: {vol.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={aiChapter || "none"}
                    onValueChange={(v) => {
                      setAiChapter(v === "none" ? "" : v);
                      setAiLesson("");
                    }}
                    disabled={!aiVolume}
                  >
                    <SelectTrigger className="font-mono text-xs">
                      <SelectValue placeholder="Select Chapter" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Chapter</SelectItem>
                      {aiChapters.map((ch) => (
                        <SelectItem key={ch.id} value={ch.id}>
                          Ch {ch.chapterNumber}: {ch.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={aiLesson || "none"}
                    onValueChange={(v) => setAiLesson(v === "none" ? "" : v)}
                    disabled={!aiChapter}
                  >
                    <SelectTrigger className="font-mono text-xs">
                      <SelectValue placeholder="Select Lesson" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Lesson</SelectItem>
                      {aiLessons.map((l) => (
                        <SelectItem key={l.id} value={l.id}>
                          L{l.lessonNumber}: {l.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Source Type Tabs */}
              <div className="space-y-3">
                <Label className="font-mono text-xs text-terminal-cyan">
                  CONTENT SOURCE
                </Label>
                <Tabs
                  value={aiSourceType}
                  onValueChange={(v) =>
                    setAiSourceType(v as typeof aiSourceType)
                  }
                >
                  <TabsList className="grid w-full grid-cols-4 h-8">
                    <TabsTrigger
                      value="prompt"
                      className="font-mono text-xs gap-1"
                    >
                      <Wand2 className="h-3 w-3" />
                      Prompt
                    </TabsTrigger>
                    <TabsTrigger
                      value="text"
                      className="font-mono text-xs gap-1"
                    >
                      <FileText className="h-3 w-3" />
                      Text
                    </TabsTrigger>
                    <TabsTrigger
                      value="document"
                      className="font-mono text-xs gap-1"
                    >
                      <Upload className="h-3 w-3" />
                      File
                    </TabsTrigger>
                    <TabsTrigger
                      value="url"
                      className="font-mono text-xs gap-1"
                    >
                      <Link className="h-3 w-3" />
                      URL
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="prompt" className="mt-3 space-y-2">
                    <Textarea
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="e.g., Create a quiz about present perfect tense usage with 'already', 'yet', and 'just'"
                      className="min-h-[100px] resize-none font-mono text-sm"
                    />
                    <p className="font-mono text-xs text-muted-foreground">
                      Describe the topic and AI will generate relevant
                      questions.
                    </p>
                  </TabsContent>

                  <TabsContent value="text" className="mt-3 space-y-2">
                    <Textarea
                      value={aiTextContent}
                      onChange={(e) => setAiTextContent(e.target.value)}
                      placeholder="Paste your text content here. The AI will analyze it and generate quiz questions based on the key concepts..."
                      className="min-h-[150px] resize-none font-mono text-sm"
                    />
                    <p className="font-mono text-xs text-muted-foreground">
                      Paste article, notes, or any text. AI will extract key
                      concepts and create questions.
                    </p>
                  </TabsContent>

                  <TabsContent value="document" className="mt-3 space-y-2">
                    <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 text-center hover:border-terminal-cyan/50 transition-colors">
                      <input
                        type="file"
                        accept=".pdf,.docx,.doc,.txt"
                        className="hidden"
                        id="ai-document-upload"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setAiDocumentFile(file);
                        }}
                      />
                      <label
                        htmlFor="ai-document-upload"
                        className="cursor-pointer"
                      >
                        <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                        <p className="font-mono text-sm text-muted-foreground">
                          {aiDocumentFile
                            ? aiDocumentFile.name
                            : "Click to upload PDF, DOCX, or TXT"}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground mt-1">
                          Max 5MB
                        </p>
                      </label>
                      {aiDocumentFile && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="mt-2 font-mono text-xs text-terminal-red"
                          onClick={() => setAiDocumentFile(null)}
                        >
                          <X className="h-3 w-3 mr-1" />
                          Remove
                        </Button>
                      )}
                    </div>
                    <p className="font-mono text-xs text-muted-foreground">
                      Upload a document and AI will extract content to generate
                      questions.
                    </p>
                  </TabsContent>

                  <TabsContent value="url" className="mt-3 space-y-2">
                    <div className="flex gap-2">
                      <Input
                        value={aiUrl}
                        onChange={(e) => setAiUrl(e.target.value)}
                        placeholder="https://example.com/article"
                        className="font-mono text-sm"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="font-mono text-xs shrink-0"
                        disabled={!aiUrl || extractingContent}
                        onClick={async () => {
                          if (!aiUrl) return;
                          setExtractingContent(true);
                          try {
                            const idToken = await user?.getIdToken();
                            if (!idToken)
                              throw new Error("Not authenticated");
                            const res = await fetch("/api/admin/extract-url", {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${idToken}`,
                              },
                              body: JSON.stringify({ url: aiUrl }),
                            });
                            const data = await res.json();
                            if (data.content) {
                              setAiTextContent(data.content);
                              setAiSourceType("text");
                            }
                          } catch (error) {
                            console.error("Error extracting URL:", error);
                          } finally {
                            setExtractingContent(false);
                          }
                        }}
                      >
                        {extractingContent ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          "Extract"
                        )}
                      </Button>
                    </div>
                    <p className="font-mono text-xs text-muted-foreground">
                      Enter a URL and click Extract to fetch the content for
                      quiz generation.
                    </p>
                  </TabsContent>
                </Tabs>
              </div>

              <div className="space-y-2">
                <Label className="font-mono text-xs">
                  Topics (comma separated)
                </Label>
                <Input
                  value={aiTopics}
                  onChange={(e) => setAiTopics(e.target.value)}
                  placeholder="present perfect, time expressions, grammar"
                  className="font-mono text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="font-mono text-xs">
                    Number of Questions
                  </Label>
                  <Select
                    value={String(aiQuestionCount)}
                    onValueChange={(v) => setAiQuestionCount(parseInt(v))}
                  >
                    <SelectTrigger className="font-mono text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[5, 10, 15, 20, 25, 30].map((n) => (
                        <SelectItem key={n} value={String(n)}>
                          {n} questions
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-mono text-xs">Difficulty Level</Label>
                  <Select
                    value={String(aiDifficulty)}
                    onValueChange={(v) =>
                      setAiDifficulty(parseInt(v) as 1 | 2 | 3 | 4 | 5)
                    }
                  >
                    <SelectTrigger className="font-mono text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5].map((d) => (
                        <SelectItem key={d} value={String(d)}>
                          Level {d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Points per question */}
              <div className="space-y-2">
                <Label className="font-mono text-xs">Puntos por Pregunta</Label>
                <div className="flex gap-2 flex-wrap">
                  {[5, 10, 15, 20, 25, 50].map((pts) => (
                    <Button
                      key={pts}
                      type="button"
                      variant={
                        aiPointsPerQuestion === pts ? "default" : "outline"
                      }
                      size="sm"
                      className="font-mono text-xs"
                      onClick={() => setAiPointsPerQuestion(pts)}
                    >
                      {pts} pts
                    </Button>
                  ))}
                </div>
              </div>

              {/* Shuffle & Gamification Options */}
              <div className="space-y-2">
                <Label className="font-mono text-xs">Opciones de Quiz</Label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="ai-shuffle-questions"
                      checked={aiShuffleQuestions}
                      onCheckedChange={(checked) =>
                        setAiShuffleQuestions(!!checked)
                      }
                    />
                    <label
                      htmlFor="ai-shuffle-questions"
                      className="font-mono text-xs cursor-pointer"
                    >
                      Shuffle Questions
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="ai-shuffle-options"
                      checked={aiShuffleOptions}
                      onCheckedChange={(checked) =>
                        setAiShuffleOptions(!!checked)
                      }
                    />
                    <label
                      htmlFor="ai-shuffle-options"
                      className="font-mono text-xs cursor-pointer"
                    >
                      Shuffle Options
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="ai-speed-bonus"
                      checked={aiSpeedBonus}
                      onCheckedChange={(checked) => setAiSpeedBonus(!!checked)}
                    />
                    <label
                      htmlFor="ai-speed-bonus"
                      className="font-mono text-xs cursor-pointer"
                    >
                      Speed Bonus 🚀
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="ai-streak-bonus"
                      checked={aiStreakBonus}
                      onCheckedChange={(checked) => setAiStreakBonus(!!checked)}
                    />
                    <label
                      htmlFor="ai-streak-bonus"
                      className="font-mono text-xs cursor-pointer"
                    >
                      Streak Bonus 🔥
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAiGeneratorOpen(false)}
              disabled={generatingAi || extractingContent}
              className="font-mono text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={handleGenerateWithAI}
              disabled={
                generatingAi ||
                extractingContent ||
                (aiSourceType === "prompt" && !aiPrompt.trim()) ||
                (aiSourceType === "text" && !aiTextContent.trim()) ||
                (aiSourceType === "document" && !aiDocumentFile) ||
                (aiSourceType === "url" && !aiTextContent.trim())
              }
              className="font-mono text-xs"
            >
              {generatingAi || extractingContent ? (
                <>
                  <Wand2 className="mr-2 h-4 w-4 animate-spin" />
                  {extractingContent ? "Extracting..." : "Generating..."}
                </>
              ) : (
                <>
                  <Wand2 className="mr-2 h-4 w-4" />
                  Generate Quiz
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
        </>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-mono text-terminal-red">
              DELETE QUIZ
            </AlertDialogTitle>
            <AlertDialogDescription className="font-mono text-sm">
              Are you sure you want to delete{" "}
              <span className="font-bold">{deleteTarget?.title}</span>? This
              action cannot be undone.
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
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Preview Dialog */}
      <QuizPreview
        open={quizPreviewOpen}
        onOpenChange={setQuizPreviewOpen}
        quiz={previewQuiz}
      />
    </div>
  );
}
