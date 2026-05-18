"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Loader2, Copy, RotateCcw, AlertTriangle, Sparkles, Check, X, Eye, MoreHorizontal, Mic, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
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
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildClientAIContext } from '@/lib/ai/client-context';
import { useAuth } from "@/lib/firebase/auth";
import { useAdminCourseStore } from "@/stores/admin-course-store";
import {
    createPerformTask,
    deletePerformTask,
    duplicatePerformTask,
    getChapters,
    getLessons,
    getPerformTasks,
    getVolumes,
    updatePerformTask,
} from "@/lib/firebase/admin";
import type { CEFRLevel, Chapter, ContentStatus, Lesson, PerformTask, PerformTaskType, Volume } from "@/types";
import { toast } from "sonner";

// ============================================================
// TYPES
// ============================================================

type Draft = {
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    type: PerformTaskType;
    title: string;
    prompt: string;
    instructions?: string;
    cefrLevel: CEFRLevel;
    timeLimit: number;
    minWords?: number;
    maxWords?: number;
    targetWpm?: number;
    rubric?: string[];
    topic?: string;
    difficulty: 1 | 2 | 3 | 4 | 5;
    status: ContentStatus;
    order: number;
};

type GeneratedTask = {
    id: string;
    type: PerformTaskType;
    title: string;
    prompt: string;
    instructions?: string;
    rubric?: string[];
    cefrLevel: CEFRLevel;
    timeLimit: number;
    difficulty: number;
    topic?: string;
    minWords?: number;
    maxWords?: number;
    targetWpm?: number;
};

// ============================================================
// CONSTANTS
// ============================================================

const TOPICS = [
    { value: "travel", label: "Travel & Transport" },
    { value: "food", label: "Food & Restaurant" },
    { value: "work", label: "Work & Business" },
    { value: "daily_life", label: "Daily Life" },
    { value: "shopping", label: "Shopping" },
    { value: "health", label: "Health & Body" },
    { value: "entertainment", label: "Entertainment" },
    { value: "technology", label: "Technology" },
    { value: "education", label: "Education" },
    { value: "relationships", label: "Relationships" },
];

const CEFR_LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const toDifficulty = (value: unknown): 1 | 2 | 3 | 4 | 5 => {
    const n = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(n)) return 2;
    const clamped = Math.max(1, Math.min(5, Math.round(n)));
    return clamped as 1 | 2 | 3 | 4 | 5;
};

const emptyDraft = (): Draft => ({
    type: "writing",
    title: "",
    prompt: "",
    instructions: "",
    cefrLevel: "A1",
    timeLimit: 120,
    minWords: 30,
    maxWords: 80,
    targetWpm: 60,
    rubric: [],
    topic: "",
    difficulty: 2,
    status: "draft",
    order: 1,
});

// ============================================================
// COMPONENT
// ============================================================

export default function AdminPerformTasksPage() {
    const { user, appUser } = useAuth();
    const { selectedCourseId } = useAdminCourseStore();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [volumes, setVolumes] = useState<Volume[]>([]);
    const [chapters, setChapters] = useState<Chapter[]>([]);
    const [lessons, setLessons] = useState<Lesson[]>([]);

    const [filterVolume, setFilterVolume] = useState<string>("all");
    const [filterChapter, setFilterChapter] = useState<string>("all");
    const [filterLesson, setFilterLesson] = useState<string>("all");
    const [filterType, setFilterType] = useState<PerformTaskType | "all">("all");
    const [filterStatus, setFilterStatus] = useState<ContentStatus | "all">("all");

    const [tasks, setTasks] = useState<PerformTask[]>([]);

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<PerformTask | null>(null);
    const [draft, setDraft] = useState<Draft>(emptyDraft);

    // Delete confirmation dialog
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState<PerformTask | null>(null);

    // AI Generation
    const [aiDialogOpen, setAiDialogOpen] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [generatedTasks, setGeneratedTasks] = useState<GeneratedTask[]>([]);
    const [aiConfig, setAiConfig] = useState({
        type: "writing" as PerformTaskType,
        cefrLevel: "A1" as CEFRLevel,
        topic: "daily_life",
        count: 5,
        customPrompt: "",
        volumeId: "" as string,
        chapterId: "" as string,
        lessonId: "" as string,
        difficulty: 2 as 1 | 2 | 3 | 4 | 5,
    });

    // Preview
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewTask, setPreviewTask] = useState<PerformTask | null>(null);

    const filteredChapters = useMemo(() => {
        if (filterVolume === "all") return chapters;
        return chapters.filter((c) => c.volumeId === filterVolume);
    }, [chapters, filterVolume]);

    const filteredLessons = useMemo(() => {
        if (filterChapter !== "all") return lessons.filter((l) => l.chapterId === filterChapter);
        if (filterVolume !== "all") {
            const chapterIds = new Set(filteredChapters.map((c) => c.id));
            return lessons.filter((l) => chapterIds.has(l.chapterId));
        }
        return lessons;
    }, [lessons, filterChapter, filterVolume, filteredChapters]);

    useEffect(() => {
        async function loadStructure() {
            try {
                const [v, c, l] = await Promise.all([
                    getVolumes(undefined, selectedCourseId),
                    getChapters(undefined, undefined, selectedCourseId),
                    getLessons(undefined, undefined, undefined, selectedCourseId),
                ]);
                setVolumes(v);
                setChapters(c);
                setLessons(l);
            } catch {
                toast.error("Failed to load curriculum");
            }
        }
        void loadStructure();
    }, [selectedCourseId]);

    const reloadTasks = async () => {
        try {
            setLoading(true);
            const data = await getPerformTasks({
                courseId: selectedCourseId,
                volumeId: filterVolume !== "all" ? filterVolume : undefined,
                chapterId: filterChapter !== "all" ? filterChapter : undefined,
                lessonId: filterLesson !== "all" ? filterLesson : undefined,
                type: filterType !== "all" ? filterType : undefined,
                status: filterStatus !== "all" ? filterStatus : undefined,
            });
            setTasks(data);
        } catch {
            toast.error("Failed to load perform tasks");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void reloadTasks();
    }, [filterVolume, filterChapter, filterLesson, filterType, filterStatus, selectedCourseId]);

    // ============================================================
    // CRUD HANDLERS
    // ============================================================

    const openCreate = () => {
        setEditing(null);
        setDraft(emptyDraft());
        setOpen(true);
    };

    const openEdit = (task: PerformTask) => {
        setEditing(task);
        setDraft({
            volumeId: task.volumeId,
            chapterId: task.chapterId,
            lessonId: task.lessonId,
            type: task.type,
            title: task.title,
            prompt: task.prompt,
            instructions: task.instructions || "",
            cefrLevel: task.cefrLevel,
            timeLimit: task.timeLimit,
            minWords: task.minWords,
            maxWords: task.maxWords,
            targetWpm: task.targetWpm,
            rubric: task.rubric || [],
            topic: task.topic || "",
            difficulty: task.difficulty,
            status: task.status,
            order: task.order,
        });
        setOpen(true);
    };

    const handleSave = async () => {
        if (!appUser) return;
        if (!draft.title.trim() || !draft.prompt.trim()) {
            toast.error("Title and prompt are required");
            return;
        }
        setSaving(true);
        try {
            const payload: any = {
                ...draft,
                courseId: selectedCourseId,
                instructions: String(draft.instructions || "").trim() || undefined,
                rubric: (draft.rubric || []).filter(Boolean),
                topic: String(draft.topic || "").trim() || undefined,
                volumeId: draft.volumeId || undefined,
                chapterId: draft.chapterId || undefined,
                lessonId: draft.lessonId || undefined,
                minWords: draft.type === "writing" ? draft.minWords : undefined,
                maxWords: draft.type === "writing" ? draft.maxWords : undefined,
                targetWpm: draft.type === "speaking" ? draft.targetWpm : undefined,
            };

            if (editing) {
                await updatePerformTask(editing.id, payload, appUser.id);
                toast.success("Updated successfully");
            } else {
                // Auto-calculate order for new tasks
                payload.order = tasks.length + 1;
                await createPerformTask(payload, appUser.id);
                toast.success("Created successfully");
            }
            setOpen(false);
            await reloadTasks();
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "Error saving");
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = (task: PerformTask) => {
        setTaskToDelete(task);
        setDeleteDialogOpen(true);
    };

    const handleDelete = async () => {
        if (!appUser || !taskToDelete) return;
        try {
            await deletePerformTask(taskToDelete.id, appUser.id);
            toast.success("Deleted (can be restored within 30 days)");
            setDeleteDialogOpen(false);
            setTaskToDelete(null);
            await reloadTasks();
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "Error deleting");
        }
    };

    const handleDuplicate = async (task: PerformTask) => {
        if (!appUser) return;
        try {
            await duplicatePerformTask(task.id, appUser.id);
            toast.success("Task duplicated");
            await reloadTasks();
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "Error duplicating");
        }
    };

    // Get location label for a task
    const getLocationLabel = (task: PerformTask) => {
        if (task.lessonId) {
            const lesson = lessons.find(l => l.id === task.lessonId);
            return lesson ? `L${lesson.lessonNumber}: ${lesson.title}` : `lesson:${task.lessonId.slice(0, 8)}`;
        }
        if (task.chapterId) {
            const chapter = chapters.find(c => c.id === task.chapterId);
            return chapter ? `Ch${chapter.chapterNumber}: ${chapter.title}` : `chapter:${task.chapterId.slice(0, 8)}`;
        }
        if (task.volumeId) {
            const volume = volumes.find(v => v.id === task.volumeId);
            return volume ? `Vol${volume.volumeNumber}: ${volume.title}` : `volume:${task.volumeId.slice(0, 8)}`;
        }
        return "Global";
    };

    // ============================================================
    // AI GENERATION HANDLERS
    // ============================================================

    const openAiDialog = () => {
        setAiDialogOpen(true);
    };

    useEffect(() => {
        try {
            const key = `admin-perform-generated-${selectedCourseId}`;
            const raw = sessionStorage.getItem(key);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length) {
                setGeneratedTasks(parsed);
            }
        } catch {}
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedCourseId]);

    useEffect(() => {
        try {
            const key = `admin-perform-generated-${selectedCourseId}`;
            if (generatedTasks.length) {
                sessionStorage.setItem(key, JSON.stringify(generatedTasks));
            } else {
                sessionStorage.removeItem(key);
            }
        } catch {}
    }, [generatedTasks, selectedCourseId]);

    const handleGenerate = async () => {
        if (!user) {
            toast.error("You must be logged in");
            return;
        }
        setGenerating(true);
        try {
            const token = await user.getIdToken(true);
            const response = await fetch('/api/admin/generate-perform', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    ...aiConfig,
                    aiContext: buildClientAIContext({
                        appUser,
                        courseId: selectedCourseId,
                        screenType: 'perform',
                    }),
                }),
            });

            if (!response.ok) {
                const error = await response.json();
                const reason = error?.reason ? ` (${error.reason})` : "";
                const debugMsg = error?.debug?.message ? ` - ${error.debug.message}` : "";
                throw new Error(`${error.error || 'Generation failed'}${reason}${debugMsg}`);
            }

            const data = await response.json();
            setGeneratedTasks(data.tasks || []);
            toast.success(`Generated ${data.tasks?.length || 0} tasks`);
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'Generation failed');
        } finally {
            setGenerating(false);
        }
    };

    const removeGeneratedTask = (id: string) => {
        setGeneratedTasks(prev => prev.filter(task => task.id !== id));
    };

    const saveGeneratedTask = async (task: GeneratedTask) => {
        if (!appUser) return;
        try {
            const payload = {
                ...task,
                courseId: selectedCourseId,
                status: 'draft' as ContentStatus,
                order: tasks.length + 1,
                difficulty: toDifficulty(task.difficulty),
                volumeId: aiConfig.volumeId || undefined,
                chapterId: aiConfig.chapterId || undefined,
                lessonId: aiConfig.lessonId || undefined,
            };
            delete (payload as any).id;
            await createPerformTask(payload, appUser.id);
            toast.success("Task saved");
            removeGeneratedTask(task.id);
            await reloadTasks();
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "Error saving");
        }
    };

    const saveAllGenerated = async () => {
        if (!appUser || generatedTasks.length === 0) return;
        setSaving(true);
        let saved = 0;
        try {
            for (let i = 0; i < generatedTasks.length; i++) {
                const task = generatedTasks[i];
                const payload = {
                    ...task,
                    courseId: selectedCourseId,
                    status: 'draft' as ContentStatus,
                    order: tasks.length + i + 1,
                    difficulty: toDifficulty(task.difficulty),
                    volumeId: aiConfig.volumeId || undefined,
                    chapterId: aiConfig.chapterId || undefined,
                    lessonId: aiConfig.lessonId || undefined,
                };
                delete (payload as any).id;
                await createPerformTask(payload, appUser.id);
                saved++;
            }
            toast.success(`Saved ${saved} tasks`);
            setGeneratedTasks([]);
            setAiDialogOpen(false);
            await reloadTasks();
        } catch (e) {
            toast.error(`Saved ${saved} tasks, then error: ${e instanceof Error ? e.message : 'Unknown'}`);
        } finally {
            setSaving(false);
        }
    };

    // ============================================================
    // RENDER
    // ============================================================

    return (
        <div className="space-y-6 font-mono">
            {/* Header */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                    <h1 className="text-xl font-bold text-[#00f3ff] tracking-wider">PERFORM TASKS</h1>
                    <p className="text-xs text-zinc-500">Speaking & Writing tasks with Gemini AI evaluation</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button 
                        onClick={openAiDialog} 
                        className="bg-purple-600/20 text-purple-400 border border-purple-500/30 hover:bg-purple-600/30 rounded-none"
                    >
                        <Sparkles className="w-4 h-4 mr-2" />
                        Generate with AI
                    </Button>
                    <Button 
                        onClick={openCreate} 
                        className="bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/30 hover:bg-[#00f3ff]/30 rounded-none"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        New Task
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-white">FILTERS</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-5">
                    <div className="space-y-2">
                        <Label className="text-xs">Volume</Label>
                        <Select value={filterVolume} onValueChange={(v) => {
                            setFilterVolume(v);
                            setFilterChapter("all");
                            setFilterLesson("all");
                        }}>
                            <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All</SelectItem>
                                {volumes.map((v) => (
                                    <SelectItem key={v.id} value={v.id}>
                                        Vol {v.volumeNumber}: {v.title}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-xs">Chapter</Label>
                        <Select value={filterChapter} onValueChange={(v) => {
                            setFilterChapter(v);
                            setFilterLesson("all");
                        }} disabled={filterVolume === "all"}>
                            <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All</SelectItem>
                                {filteredChapters.map((c) => (
                                    <SelectItem key={c.id} value={c.id}>
                                        Ch {c.chapterNumber}: {c.title}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-xs">Lesson</Label>
                        <Select value={filterLesson} onValueChange={setFilterLesson} disabled={filterChapter === "all"}>
                            <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All</SelectItem>
                                {filteredLessons.map((l) => (
                                    <SelectItem key={l.id} value={l.id}>
                                        L{l.lessonNumber}: {l.title}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-xs">Type</Label>
                        <Select value={filterType} onValueChange={(v) => setFilterType(v as any)}>
                            <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All</SelectItem>
                                <SelectItem value="speaking">speaking</SelectItem>
                                <SelectItem value="writing">writing</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-xs">Status</Label>
                        <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as any)}>
                            <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All</SelectItem>
                                <SelectItem value="draft">draft</SelectItem>
                                <SelectItem value="published">published</SelectItem>
                                <SelectItem value="archived">archived</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Tasks List */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-white flex items-center justify-between">
                        <span>TASKS</span>
                        <Badge variant="outline" className="font-mono text-xs">
                            {tasks.length} items
                        </Badge>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    {loading ? (
                        <div className="flex items-center gap-2 text-zinc-500 text-sm">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Loading...
                        </div>
                    ) : tasks.length === 0 ? (
                        <div className="text-zinc-500 text-sm py-8 text-center">
                            No tasks found. Create one manually or generate with AI.
                        </div>
                    ) : (
                        tasks.map((t) => (
                            <div 
                                key={t.id} 
                                className="flex items-start justify-between gap-3 border border-zinc-800 rounded-lg p-3 bg-zinc-950/30 hover:border-[#00f3ff]/30 transition-colors cursor-pointer group"
                                onClick={() => {
                                    setPreviewTask(t);
                                    setPreviewOpen(true);
                                }}
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        {t.type === "speaking" ? (
                                            <Mic className="h-4 w-4 text-cyan-400 flex-shrink-0" />
                                        ) : (
                                            <FileText className="h-4 w-4 text-purple-400 flex-shrink-0" />
                                        )}
                                        <span className="text-sm text-white font-semibold truncate group-hover:text-[#00f3ff] transition-colors">
                                            {t.title}
                                        </span>
                                        <Badge variant={t.type === "speaking" ? "default" : "secondary"} className="text-[10px]">
                                            {t.type}
                                        </Badge>
                                        <Badge 
                                            variant="outline" 
                                            className={`text-[10px] ${
                                                t.status === "published" ? "border-green-500/50 text-green-400" :
                                                t.status === "archived" ? "border-orange-500/50 text-orange-400" :
                                                "border-zinc-600 text-zinc-400"
                                            }`}
                                        >
                                            {t.status}
                                        </Badge>
                                        <Badge variant="outline" className="text-[10px] border-[#00f3ff]/50 text-[#00f3ff]">
                                            {t.cefrLevel}
                                        </Badge>
                                    </div>
                                    <div className="text-xs text-zinc-500 mt-1 line-clamp-2">{t.prompt}</div>
                                    <div className="flex items-center gap-3 text-[10px] text-zinc-600 mt-2">
                                        <span>{getLocationLabel(t)}</span>
                                        <span>order:{t.order}</span>
                                        <span>time:{t.timeLimit}s</span>
                                        <span>diff:{t.difficulty}</span>
                                        {t.rubric && t.rubric.length > 0 && (
                                            <span className="text-[#00f3ff]">{t.rubric.length} rubric points</span>
                                        )}
                                    </div>
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                            <MoreHorizontal className="h-4 w-4" />
                                            <span className="sr-only">Actions</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                                        <DropdownMenuItem onClick={() => {
                                            setPreviewTask(t);
                                            setPreviewOpen(true);
                                        }}>
                                            <Eye className="mr-2 h-4 w-4" />
                                            Preview
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => openEdit(t)}>
                                            <Pencil className="mr-2 h-4 w-4" />
                                            Edit
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleDuplicate(t)}>
                                            <Copy className="mr-2 h-4 w-4" />
                                            Duplicate
                                        </DropdownMenuItem>
                                        <DropdownMenuItem 
                                            onClick={() => confirmDelete(t)}
                                            className="text-red-400 focus:text-red-400"
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            {/* ============================================================ */}
            {/* DELETE CONFIRMATION DIALOG */}
            {/* ============================================================ */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 font-mono">
                            <AlertTriangle className="h-5 w-5 text-yellow-500" />
                            Confirm Delete
                        </AlertDialogTitle>
                        <AlertDialogDescription className="space-y-2">
                            <p>Are you sure you want to delete this task?</p>
                            {taskToDelete && (
                                <div className="p-3 bg-zinc-900 rounded border border-zinc-800 mt-2">
                                    <p className="font-semibold text-white">{taskToDelete.title}</p>
                                    <p className="text-xs text-zinc-500 mt-1">{taskToDelete.type} · {taskToDelete.cefrLevel}</p>
                                </div>
                            )}
                            <p className="text-xs text-zinc-500 mt-2">
                                The task will be soft-deleted and can be restored within 30 days.
                            </p>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="font-mono text-xs">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="font-mono text-xs bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* ============================================================ */}
            {/* CREATE/EDIT DIALOG */}
            {/* ============================================================ */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="font-mono text-sm">
                            {editing ? "EDIT PERFORM TASK" : "NEW PERFORM TASK"}
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            {editing ? "Modify existing task" : "Create a new speaking or writing task"}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                            <Label className="text-xs">Type</Label>
                            <Select value={draft.type} onValueChange={(v) => setDraft((d) => ({ ...d, type: v as any }))}>
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="speaking">speaking</SelectItem>
                                    <SelectItem value="writing">writing</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">CEFR Level</Label>
                            <Select value={draft.cefrLevel} onValueChange={(v) => setDraft((d) => ({ ...d, cefrLevel: v as any }))}>
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {CEFR_LEVELS.map(level => (
                                        <SelectItem key={level} value={level}>{level}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Status</Label>
                            <Select value={draft.status} onValueChange={(v) => setDraft((d) => ({ ...d, status: v as any }))}>
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="draft">draft</SelectItem>
                                    <SelectItem value="published">published</SelectItem>
                                    <SelectItem value="archived">archived</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="text-xs">Title *</Label>
                            <Input value={draft.title} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} className="font-mono text-xs" placeholder="e.g., Self Introduction" />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Topic</Label>
                            <Select value={draft.topic || ""} onValueChange={(v) => setDraft((d) => ({ ...d, topic: v }))}>
                                <SelectTrigger className="font-mono text-xs"><SelectValue placeholder="Select topic..." /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="">None</SelectItem>
                                    {TOPICS.map(t => (
                                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                            <Label className="text-xs">Volume (optional)</Label>
                            <Select value={draft.volumeId || "none"} onValueChange={(v) => {
                                setDraft((d) => ({ ...d, volumeId: v === "none" ? undefined : v, chapterId: undefined, lessonId: undefined }));
                            }}>
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None (Global)</SelectItem>
                                    {volumes.map((v) => (
                                        <SelectItem key={v.id} value={v.id}>
                                            Vol {v.volumeNumber}: {v.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Chapter</Label>
                            <Select value={draft.chapterId || "none"} onValueChange={(v) => {
                                setDraft((d) => ({ ...d, chapterId: v === "none" ? undefined : v, lessonId: undefined }));
                            }} disabled={!draft.volumeId}>
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None</SelectItem>
                                    {chapters.filter((c) => !draft.volumeId || c.volumeId === draft.volumeId).map((c) => (
                                        <SelectItem key={c.id} value={c.id}>
                                            Ch {c.chapterNumber}: {c.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Lesson</Label>
                            <Select value={draft.lessonId || "none"} onValueChange={(v) => {
                                setDraft((d) => ({ ...d, lessonId: v === "none" ? undefined : v }));
                            }} disabled={!draft.chapterId}>
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None</SelectItem>
                                    {lessons.filter((l) => !draft.chapterId || l.chapterId === draft.chapterId).map((l) => (
                                        <SelectItem key={l.id} value={l.id}>
                                            L{l.lessonNumber}: {l.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="text-xs">Time Limit (seconds)</Label>
                            <Input value={String(draft.timeLimit)} onChange={(e) => setDraft((d) => ({ ...d, timeLimit: Number(e.target.value) || 60 }))} className="font-mono text-xs" inputMode="numeric" />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Difficulty (1-5)</Label>
                            <Select value={String(draft.difficulty)} onValueChange={(v) => setDraft((d) => ({ ...d, difficulty: Number(v) as any }))}>
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">1 - Very Easy</SelectItem>
                                    <SelectItem value="2">2 - Easy</SelectItem>
                                    <SelectItem value="3">3 - Medium</SelectItem>
                                    <SelectItem value="4">4 - Hard</SelectItem>
                                    <SelectItem value="5">5 - Very Hard</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-xs">Prompt *</Label>
                        <Textarea value={draft.prompt} onChange={(e) => setDraft((d) => ({ ...d, prompt: e.target.value }))} className="min-h-[140px] font-mono text-xs" placeholder="The prompt the user will see. Clearly describe what they should do." />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-xs">Instructions (optional)</Label>
                        <Textarea value={draft.instructions || ""} onChange={(e) => setDraft((d) => ({ ...d, instructions: e.target.value }))} className="min-h-[80px] font-mono text-xs" placeholder="Additional instructions or tips for the user" />
                    </div>

                    {draft.type === "writing" ? (
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label className="text-xs">Min Words</Label>
                                <Input value={String(draft.minWords || "")} onChange={(e) => setDraft((d) => ({ ...d, minWords: Number(e.target.value) || undefined }))} className="font-mono text-xs" inputMode="numeric" placeholder="e.g., 50" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs">Max Words</Label>
                                <Input value={String(draft.maxWords || "")} onChange={(e) => setDraft((d) => ({ ...d, maxWords: Number(e.target.value) || undefined }))} className="font-mono text-xs" inputMode="numeric" placeholder="e.g., 150" />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <Label className="text-xs">Target WPM (words per minute)</Label>
                            <Input value={String(draft.targetWpm || "")} onChange={(e) => setDraft((d) => ({ ...d, targetWpm: Number(e.target.value) || undefined }))} className="font-mono text-xs" inputMode="numeric" placeholder="e.g., 100" />
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label className="text-xs">Rubric (evaluation criteria, one per line)</Label>
                        <Textarea
                            value={(draft.rubric || []).join("\n")}
                            onChange={(e) => setDraft((d) => ({ ...d, rubric: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) }))}
                            className="min-h-[90px] font-mono text-xs"
                            placeholder="Use present tense correctly&#10;Include at least 3 specific examples&#10;Maintain coherent paragraph structure"
                        />
                        {draft.rubric && draft.rubric.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                                {draft.rubric.map((r, i) => (
                                    <Badge key={i} variant="outline" className="text-[10px]">
                                        {i + 1}. {r.slice(0, 30)}{r.length > 30 ? "..." : ""}
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setOpen(false)} className="font-mono text-xs">
                            Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={saving || !user} className="font-mono text-xs bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/30 hover:bg-[#00f3ff]/30">
                            {saving ? (
                                <>
                                    <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                "Save"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ============================================================ */}
            {/* AI GENERATION DIALOG */}
            {/* ============================================================ */}
            <Dialog open={aiDialogOpen} onOpenChange={setAiDialogOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="font-mono text-sm flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-purple-400" />
                            GENERATE WITH AI
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            Configure parameters and let AI generate perform tasks for you
                        </DialogDescription>
                    </DialogHeader>

                    {/* Generation Config */}
                    {generatedTasks.length === 0 && (
                        <div className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-4">
                                <div className="space-y-2">
                                    <Label className="text-xs">Task Type</Label>
                                    <Select value={aiConfig.type} onValueChange={(v) => setAiConfig(c => ({ ...c, type: v as PerformTaskType }))}>
                                        <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="speaking">speaking</SelectItem>
                                            <SelectItem value="writing">writing</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs">CEFR Level</Label>
                                    <Select value={aiConfig.cefrLevel} onValueChange={(v) => setAiConfig(c => ({ ...c, cefrLevel: v as CEFRLevel }))}>
                                        <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {CEFR_LEVELS.map(level => (
                                                <SelectItem key={level} value={level}>{level}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs">Topic</Label>
                                    <Select value={aiConfig.topic} onValueChange={(v) => setAiConfig(c => ({ ...c, topic: v }))}>
                                        <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {TOPICS.map(t => (
                                                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs">Quantity (1-20)</Label>
                                    <Input 
                                        type="number" 
                                        value={aiConfig.count} 
                                        onChange={(e) => setAiConfig(c => ({ ...c, count: Math.min(20, Math.max(1, parseInt(e.target.value) || 1)) }))}
                                        className="font-mono text-xs"
                                        min={1}
                                        max={20}
                                    />
                                </div>
                            </div>

                            {/* Volume / Chapter / Lesson Assignment */}
                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="space-y-2">
                                    <Label className="text-xs">Volume (optional)</Label>
                                    <Select 
                                        value={aiConfig.volumeId || "none"} 
                                        onValueChange={(v) => setAiConfig(c => ({ 
                                            ...c, 
                                            volumeId: v === "none" ? "" : v, 
                                            chapterId: "", 
                                            lessonId: "" 
                                        }))}
                                    >
                                        <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">None (Global)</SelectItem>
                                            {volumes.map((v) => (
                                                <SelectItem key={v.id} value={v.id}>
                                                    Vol {v.volumeNumber}: {v.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs">Chapter</Label>
                                    <Select 
                                        value={aiConfig.chapterId || "none"} 
                                        onValueChange={(v) => setAiConfig(c => ({ 
                                            ...c, 
                                            chapterId: v === "none" ? "" : v, 
                                            lessonId: "" 
                                        }))}
                                        disabled={!aiConfig.volumeId}
                                    >
                                        <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">None</SelectItem>
                                            {chapters.filter((c) => !aiConfig.volumeId || c.volumeId === aiConfig.volumeId).map((c) => (
                                                <SelectItem key={c.id} value={c.id}>
                                                    Ch {c.chapterNumber}: {c.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs">Lesson</Label>
                                    <Select 
                                        value={aiConfig.lessonId || "none"} 
                                        onValueChange={(v) => setAiConfig(c => ({ 
                                            ...c, 
                                            lessonId: v === "none" ? "" : v 
                                        }))}
                                        disabled={!aiConfig.chapterId}
                                    >
                                        <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">None</SelectItem>
                                            {lessons.filter((l) => !aiConfig.chapterId || l.chapterId === aiConfig.chapterId).map((l) => (
                                                <SelectItem key={l.id} value={l.id}>
                                                    L{l.lessonNumber}: {l.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {/* Difficulty */}
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label className="text-xs">Difficulty (1-5)</Label>
                                    <Select 
                                        value={String(aiConfig.difficulty)} 
                                        onValueChange={(v) => setAiConfig(c => ({ ...c, difficulty: Number(v) as 1 | 2 | 3 | 4 | 5 }))}
                                    >
                                        <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1">1 - Very Easy</SelectItem>
                                            <SelectItem value="2">2 - Easy</SelectItem>
                                            <SelectItem value="3">3 - Medium</SelectItem>
                                            <SelectItem value="4">4 - Hard</SelectItem>
                                            <SelectItem value="5">5 - Very Hard</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-zinc-500">Note</Label>
                                    <p className="text-[10px] text-zinc-500 mt-1">
                                        AI will generate tasks targeting the selected difficulty level. CEFR level affects vocabulary and grammar complexity.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs">Custom Instructions (optional)</Label>
                                <Textarea
                                    value={aiConfig.customPrompt}
                                    onChange={(e) => setAiConfig(c => ({ ...c, customPrompt: e.target.value }))}
                                    className="min-h-[80px] font-mono text-xs"
                                    placeholder="e.g., Focus on business English, include formal register..."
                                />
                            </div>

                            <div className="flex justify-end">
                                <Button 
                                    onClick={handleGenerate} 
                                    disabled={generating}
                                    className="bg-purple-600/20 text-purple-400 border border-purple-500/30 hover:bg-purple-600/30"
                                >
                                    {generating ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="h-4 w-4 mr-2" />
                                            Generate {aiConfig.count} Tasks
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Generated Tasks Preview */}
                    {generatedTasks.length > 0 && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-zinc-400">
                                    {generatedTasks.length} tasks generated - Review and save
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button 
                                        variant="outline" 
                                        size="sm"
                                        onClick={() => setGeneratedTasks([])}
                                        className="font-mono text-xs"
                                    >
                                        <RotateCcw className="h-3 w-3 mr-1" />
                                        Generate New
                                    </Button>
                                    <Button 
                                        size="sm"
                                        onClick={saveAllGenerated}
                                        disabled={saving}
                                        className="font-mono text-xs bg-green-600/20 text-green-400 border border-green-500/30 hover:bg-green-600/30"
                                    >
                                        {saving ? (
                                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                        ) : (
                                            <Check className="h-3 w-3 mr-1" />
                                        )}
                                        Save All ({generatedTasks.length})
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-3 max-h-[400px] overflow-y-auto">
                                {generatedTasks.map((task, idx) => (
                                    <div 
                                        key={task.id} 
                                        className="border border-zinc-800 rounded-lg p-4 bg-zinc-950/30"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Badge variant="outline" className="text-[10px] rounded-sm">#{idx + 1}</Badge>
                                                    <Badge variant={task.type === "speaking" ? "default" : "secondary"} className="text-[10px]">
                                                        {task.type}
                                                    </Badge>
                                                    <Badge variant="outline" className="text-[10px] border-[#00f3ff]/50 text-[#00f3ff]">
                                                        {task.cefrLevel}
                                                    </Badge>
                                                    <span className="text-[10px] text-zinc-500">
                                                        {task.timeLimit}s · diff:{task.difficulty}
                                                    </span>
                                                </div>
                                                <div className="text-sm text-white font-semibold mb-1">{task.title}</div>
                                                <div className="text-xs text-zinc-400 mb-2">{task.prompt}</div>
                                                {task.rubric && task.rubric.length > 0 && (
                                                    <div className="flex flex-wrap gap-1">
                                                        {task.rubric.map((r, i) => (
                                                            <Badge key={i} variant="outline" className="text-[9px] text-zinc-500">
                                                                {r.slice(0, 25)}{r.length > 25 ? "..." : ""}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    onClick={() => saveGeneratedTask(task)}
                                                    className="font-mono text-xs h-8 w-8 p-0 text-green-400 hover:text-green-300"
                                                    title="Save this task"
                                                >
                                                    <Check className="h-3 w-3" />
                                                </Button>
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    onClick={() => removeGeneratedTask(task.id)}
                                                    className="font-mono text-xs h-8 w-8 p-0 text-red-400 hover:text-red-300"
                                                    title="Remove this task"
                                                >
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setAiDialogOpen(false)} className="font-mono text-xs">
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ============================================================ */}
            {/* PREVIEW DIALOG */}
            {/* ============================================================ */}
            <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="font-mono text-sm flex items-center gap-2">
                            {previewTask?.type === "speaking" ? (
                                <Mic className="h-5 w-5 text-cyan-400" />
                            ) : (
                                <FileText className="h-5 w-5 text-purple-400" />
                            )}
                            {previewTask?.title || "Task Preview"}
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            Preview of {previewTask?.type} task
                        </DialogDescription>
                    </DialogHeader>
                    
                    {previewTask && (
                        <div className="space-y-4">
                            {/* Badges */}
                            <div className="flex flex-wrap gap-2">
                                <Badge variant={previewTask.type === "speaking" ? "default" : "secondary"}>
                                    {previewTask.type}
                                </Badge>
                                <Badge variant="outline" className="border-[#00f3ff]/50 text-[#00f3ff]">
                                    {previewTask.cefrLevel}
                                </Badge>
                                <Badge 
                                    variant="outline" 
                                    className={
                                        previewTask.status === "published" ? "border-green-500/50 text-green-400" :
                                        previewTask.status === "archived" ? "border-orange-500/50 text-orange-400" :
                                        "border-zinc-600 text-zinc-400"
                                    }
                                >
                                    {previewTask.status}
                                </Badge>
                                <Badge variant="outline">
                                    Difficulty: {previewTask.difficulty}/5
                                </Badge>
                            </div>

                            {/* Prompt */}
                            <div className="space-y-2">
                                <Label className="text-xs text-zinc-400">PROMPT</Label>
                                <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg">
                                    <p className="text-sm text-white whitespace-pre-wrap">{previewTask.prompt}</p>
                                </div>
                            </div>

                            {/* Instructions */}
                            {previewTask.instructions && (
                                <div className="space-y-2">
                                    <Label className="text-xs text-zinc-400">INSTRUCTIONS</Label>
                                    <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-lg">
                                        <p className="text-sm text-zinc-300 whitespace-pre-wrap">{previewTask.instructions}</p>
                                    </div>
                                </div>
                            )}

                            {/* Task Details */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="p-3 bg-zinc-900/50 rounded-lg text-center">
                                    <p className="text-2xl font-bold text-[#00f3ff]">{previewTask.timeLimit}s</p>
                                    <p className="text-[10px] text-zinc-500">Time Limit</p>
                                </div>
                                {previewTask.type === "writing" ? (
                                    <>
                                        <div className="p-3 bg-zinc-900/50 rounded-lg text-center">
                                            <p className="text-2xl font-bold text-purple-400">{previewTask.minWords || "-"}</p>
                                            <p className="text-[10px] text-zinc-500">Min Words</p>
                                        </div>
                                        <div className="p-3 bg-zinc-900/50 rounded-lg text-center">
                                            <p className="text-2xl font-bold text-purple-400">{previewTask.maxWords || "-"}</p>
                                            <p className="text-[10px] text-zinc-500">Max Words</p>
                                        </div>
                                    </>
                                ) : (
                                    <div className="p-3 bg-zinc-900/50 rounded-lg text-center">
                                        <p className="text-2xl font-bold text-cyan-400">{previewTask.targetWpm || "-"}</p>
                                        <p className="text-[10px] text-zinc-500">Target WPM</p>
                                    </div>
                                )}
                                <div className="p-3 bg-zinc-900/50 rounded-lg text-center">
                                    <p className="text-2xl font-bold text-zinc-300">{previewTask.order}</p>
                                    <p className="text-[10px] text-zinc-500">Order</p>
                                </div>
                            </div>

                            {/* Rubric */}
                            {previewTask.rubric && previewTask.rubric.length > 0 && (
                                <div className="space-y-2">
                                    <Label className="text-xs text-zinc-400">RUBRIC ({previewTask.rubric.length} criteria)</Label>
                                    <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-lg space-y-2">
                                        {previewTask.rubric.map((criterion, i) => (
                                            <div key={i} className="flex items-start gap-2">
                                                <span className="text-[#00f3ff] font-mono text-xs">{i + 1}.</span>
                                                <span className="text-sm text-zinc-300">{criterion}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Location & Topic */}
                            <div className="flex flex-wrap gap-4 text-xs text-zinc-500 border-t border-zinc-800 pt-4">
                                <span>Location: {getLocationLabel(previewTask)}</span>
                                {previewTask.topic && <span>Topic: {previewTask.topic}</span>}
                                <span>ID: {previewTask.id.slice(0, 8)}...</span>
                            </div>
                        </div>
                    )}

                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setPreviewOpen(false)} className="font-mono text-xs">
                            Close
                        </Button>
                        <Button 
                            onClick={() => {
                                if (previewTask) {
                                    openEdit(previewTask);
                                    setPreviewOpen(false);
                                }
                            }} 
                            className="font-mono text-xs bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/30 hover:bg-[#00f3ff]/30"
                        >
                            <Pencil className="h-3 w-3 mr-2" />
                            Edit Task
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
