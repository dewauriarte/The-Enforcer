"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
    Plus,
    Pencil,
    Trash2,
    Zap,
    Loader2,
    Wand2,
    Copy,
    Eye,
    X,
    FileText,
    Link,
    Upload,
} from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { DrillPreview } from "@/components/admin/drill-preview";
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
import {
    AdminFilters,
    FilterConfig,
    FilterStats,
} from "@/components/admin/admin-filters";
import { DrillCreator } from "@/components/admin/drill-creator";
import { DrillAIGenerator } from "@/components/admin/drill-ai-generator";
import { useAuth } from "@/lib/firebase/auth";
import {
    getDrills,
    getVolumes,
    getChapters,
    getLessons,
    createDrill,
    updateDrill,
    deleteDrill,
} from "@/lib/firebase/admin";
import type {
    Drill,
    Volume,
    Chapter,
    Lesson,
    DrillType,
    ContentStatus,
    ErrorCategory,
} from "@/types";
import { useAdminCourseStore } from "@/stores/admin-course-store";

const drillTypeLabels: Record<DrillType, string> = {
    minimal_pairs: "Minimal Pairs",
    fill_gap: "Fill Gap",
    pattern_drill: "Pattern Drill",
    translation: "Translation",
    shadowing: "Shadowing",
    error_correction: "Error Correction",
    ordering: "Ordering",
    matching: "Matching",
    dictation: "Dictation",
    substitution_drill: "Substitution Drill",
    transformation_drill: "Transformation Drill",
    backward_buildup: "Backward Buildup",
    expansion_drill: "Expansion Drill",
    chain_drill: "Chain Drill",
    speed_drill: "Speed Drill",
    multiple_choice: "Multiple Choice",
    free_response: "Free Response",
    speaking: "Speaking",
    true_false: "True/False",
};

const drillTypeColors: Record<DrillType, string> = {
    minimal_pairs: "text-pink-400",
    fill_gap: "text-blue-400",
    pattern_drill: "text-yellow-400",
    translation: "text-green-400",
    shadowing: "text-purple-400",
    speaking: "text-cyan-400",
    error_correction: "text-terminal-red",
    ordering: "text-orange-400",
    matching: "text-cyan-400",
    dictation: "text-terminal-cyan",
    substitution_drill: "text-lime-400",
    transformation_drill: "text-rose-400",
    backward_buildup: "text-amber-400",
    expansion_drill: "text-emerald-400",
    chain_drill: "text-violet-400",
    speed_drill: "text-red-400",
    multiple_choice: "text-sky-400",
    free_response: "text-fuchsia-400",
    true_false: "text-indigo-400",
};

export default function DrillsPage() {
    const { appUser } = useAuth();
    const { selectedCourseId } = useAdminCourseStore();
    const searchParams = useSearchParams();

    const [drills, setDrills] = useState<Drill[]>([]);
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

    // Filter drills client-side for search
    const filteredDrills = useMemo(() => {
        if (!searchQuery.trim()) return drills;
        const query = searchQuery.toLowerCase();
        return drills.filter(
            (drill) =>
                drill.title.toLowerCase().includes(query) ||
                drill.instructions?.toLowerCase().includes(query),
        );
    }, [drills, searchQuery]);

    const clearAllFilters = () => {
        setFilterVolume("all");
        setFilterChapter("all");
        setFilterLesson("all");
        setFilterType("all");
        setFilterStatus("all");
        setSearchQuery("");
    };

    // Dialogs
    const [creatorOpen, setCreatorOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [editingDrill, setEditingDrill] = useState<Drill | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Drill | null>(null);

    // Preview dialog
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewDrill, setPreviewDrill] = useState<Drill | null>(null);

    // AI Generator state
    const [aiGeneratorOpen, setAiGeneratorOpen] = useState(false);

    // Derived state for filters
    const filteredChapters = useMemo(
        () =>
            filterVolume !== "all"
                ? allChapters.filter((c) => c.volumeId === filterVolume)
                : [],
        [filterVolume, allChapters],
    );

    const filteredLessons = useMemo(
        () =>
            filterChapter !== "all"
                ? allLessons.filter((l) => l.chapterId === filterChapter)
                : [],
        [filterChapter, allLessons],
    );

    const filterConfigs: FilterConfig[] = useMemo(
        () => [
            {
                id: "volume",
                label: "Volume",
                placeholder: "All Volumes",
                options: volumes.map((v) => ({
                    value: v.id,
                    label: `Vol ${v.volumeNumber}: ${v.title}`,
                })),
                value: filterVolume,
                onChange: (value) => {
                    setFilterVolume(value);
                    setFilterChapter("all");
                    setFilterLesson("all");
                },
            },
            {
                id: "chapter",
                label: "Chapter",
                placeholder: "All Chapters",
                options: filteredChapters.map((c) => ({
                    value: c.id,
                    label: `Ch ${c.chapterNumber}: ${c.title}`,
                })),
                value: filterChapter,
                onChange: (value) => {
                    setFilterChapter(value);
                    setFilterLesson("all");
                },
                disabled: filterVolume === "all",
                dependsOn: "volume",
            },
            {
                id: "lesson",
                label: "Lesson",
                placeholder: "All Lessons",
                options: filteredLessons.map((l) => ({
                    value: l.id,
                    label: `L${l.lessonNumber}: ${l.title}`,
                })),
                value: filterLesson,
                onChange: setFilterLesson,
                disabled: filterChapter === "all",
                dependsOn: "chapter",
            },
            {
                id: "type",
                label: "Type",
                placeholder: "All Types",
                options: Object.entries(drillTypeLabels).map(([value, label]) => ({
                    value,
                    label,
                    options: [],
                })).map(opt => ({ value: opt.value, label: opt.label })),
                value: filterType,
                onChange: setFilterType,
            },
            {
                id: "status",
                label: "Status",
                placeholder: "All Status",
                options: [
                    { value: "published", label: "Published" },
                    { value: "draft", label: "Draft" },
                    { value: "archived", label: "Archived" },
                ],
                value: filterStatus,
                onChange: setFilterStatus,
            },
        ],
        [
            volumes,
            filteredChapters,
            filteredLessons,
            filterVolume,
            filterChapter,
            filterLesson,
            filterType,
            filterStatus,
        ],
    );

    // Load structure once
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
            setCreatorOpen(true);
        }
    }, [searchParams]);

    const loadData = useCallback(async () => {
        try {
            const drillsData = await getDrills({
                courseId: selectedCourseId,
                volumeId: filterVolume !== "all" ? filterVolume : undefined,
                chapterId: filterChapter !== "all" ? filterChapter : undefined,
                lessonId: filterLesson !== "all" ? filterLesson : undefined,
                type: filterType !== "all" ? filterType : undefined,
                status:
                    filterStatus !== "all" ? (filterStatus as ContentStatus) : undefined,
            });
            setDrills(drillsData);
        } catch (error) {
            console.error("Error loading drills:", error);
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

    const handleSaveDrill = async (
        data: Omit<Drill, "id" | "createdAt" | "updatedAt" | "createdBy">,
    ) => {
        if (!appUser) return;
        if (editingDrill) {
            await updateDrill(editingDrill.id, { ...data, courseId: selectedCourseId }, appUser.id);
        } else {
            await createDrill({ ...data, courseId: selectedCourseId }, appUser.id);
        }
        loadData();
        setEditingDrill(null);
    };

    const handleDelete = async () => {
        if (!deleteTarget || !appUser) return;
        await deleteDrill(deleteTarget.id, appUser.id);
        setDeleteTarget(null);
        setDeleteDialogOpen(false);
        loadData();
    };

    const handleDuplicate = async (drill: Drill) => {
        if (!appUser) return;
        const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, createdBy: _createdBy, ...rest } = drill;
        const duplicate: Omit<Drill, "id" | "createdAt" | "updatedAt" | "createdBy"> = {
            ...rest,
            title: `${drill.title} (Copy)`,
            status: "draft",
            courseId: selectedCourseId,
        };
        await createDrill(duplicate, appUser.id);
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

    const columns: ColumnDef<Drill>[] = [
        {
            accessorKey: "title",
            header: createSortableHeader("Title"),
            cell: ({ row }) => (
                <div className="flex items-center gap-2">
                    <Zap className={`h-4 w-4 ${drillTypeColors[row.original.type]}`} />
                    <span
                        className="font-medium cursor-pointer hover:text-terminal-cyan transition-colors"
                        onClick={() => {
                            setPreviewDrill(row.original);
                            setPreviewOpen(true);
                        }}
                    >
                        {row.original.title}
                    </span>
                </div>
            ),
        },
        {
            accessorKey: "type",
            header: "Type",
            cell: ({ row }) => (
                <Badge
                    variant="outline"
                    className={`font-mono text-xs ${drillTypeColors[row.original.type]}`}
                >
                    {drillTypeLabels[row.original.type]}
                </Badge>
            ),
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
            accessorKey: "difficulty",
            header: "Difficulty",
            cell: ({ row }) => (
                <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className={`h-2 w-2 rounded-full ${i < row.original.difficulty ? "bg-terminal-cyan" : "bg-muted"
                                }`}
                        />
                    ))}
                </div>
            ),
        },
        {
            accessorKey: "items",
            header: "Items",
            cell: ({ row }) => (
                <span className="font-mono text-xs">{row.original.items.length}</span>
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
                        className={`font-mono text-xs ${status === "published"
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
                            <span className="sr-only">Actions</span>
                            •••
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem
                            onClick={() => {
                                setEditingDrill(row.original);
                                setCreatorOpen(true);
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
                                setPreviewDrill(row.original);
                                setPreviewOpen(true);
                            }}
                        >
                            <Eye className="mr-2 h-4 w-4" />
                            Preview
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
                        DRILL BANK
                    </h1>
                    <p className="font-mono text-xs sm:text-sm text-muted-foreground">
                        Create and manage targeted practice drills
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
                            setEditingDrill(null);
                            setCreatorOpen(true);
                        }}
                        className="font-mono text-xs w-full sm:w-auto"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        New Drill
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <AdminFilters
                filters={filterConfigs}
                searchValue={searchQuery}
                onSearchChange={setSearchQuery}
                onClearAll={clearAllFilters}
                searchPlaceholder="Search drills by title or instructions..."
                actions={
                    <FilterStats
                        total={drills.length}
                        filtered={filteredDrills.length}
                        label="drills"
                    />
                }
            />

            {/* Data Table */}
            <Card>
                <CardContent className="pt-6">
                    <DataTable
                        columns={columns}
                        data={filteredDrills}
                        searchKey="title"
                        searchPlaceholder="Search drills..."
                    />
                </CardContent>
            </Card>

            {/* Drill Creator */}
            <DrillCreator
                open={creatorOpen}
                onOpenChange={setCreatorOpen}
                onSave={handleSaveDrill}
                initialData={editingDrill || undefined}
                volumeId={filterVolume !== "all" ? filterVolume : undefined}
                courseId={selectedCourseId}
            />

            {/* Delete Confirmation */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="font-mono text-terminal-red">
                            DELETE DRILL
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

            {/* AI Generator Dialog (Updated) */}
            <DrillAIGenerator
                open={aiGeneratorOpen}
                onOpenChange={setAiGeneratorOpen}
                onSuccess={() => {
                    loadData();
                }}
                volumes={volumes.length ? volumes : undefined}
                chapters={allChapters.length ? allChapters : undefined}
                lessons={allLessons.length ? allLessons : undefined}
                courseId={selectedCourseId}
            />

            <DrillPreview
                open={previewOpen}
                onOpenChange={(open) => {
                    setPreviewOpen(open);
                    if (!open) setTimeout(() => setPreviewDrill(null), 150);
                }}
                drill={previewDrill}
            />
        </div>
    );
}
