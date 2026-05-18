"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Copy,
  Book,
  Headphones,
  Globe,
  FileText,
  Tv,
  Gamepad2,
  GraduationCap,
  ExternalLink,
  Loader2,
  Eye,
  Clock,
  User,
} from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { DataTable, createSortableHeader } from "@/components/admin/data-table";
import {
  AdminFilters,
  FilterConfig,
  FilterStats,
} from "@/components/admin/admin-filters";
import { useAuth } from "@/lib/firebase/auth";
import {
  getResources,
  getVolumes,
  getChapters,
  getLessons,
  createResource,
  updateResource,
  deleteResource,
} from "@/lib/firebase/admin";
import type {
  ResourceItem,
  Volume,
  Chapter,
  Lesson,
  ResourceType,
  CEFRLevel,
  ContentStatus,
} from "@/types";
import { useAdminCourseStore } from "@/stores/admin-course-store";

const resourceTypeIcons: Record<ResourceType, React.ReactNode> = {
  book: <Book className="h-4 w-4" />,
  podcast: <Headphones className="h-4 w-4" />,
  website: <Globe className="h-4 w-4" />,
  article: <FileText className="h-4 w-4" />,
  video: <Tv className="h-4 w-4" />,
  youtube_video: <Tv className="h-4 w-4" />,
  game: <Gamepad2 className="h-4 w-4" />,
  course: <GraduationCap className="h-4 w-4" />,
  tool: <ExternalLink className="h-4 w-4" />,
  app: <Gamepad2 className="h-4 w-4" />,
  document: <FileText className="h-4 w-4" />,
};

const resourceTypeColors: Record<ResourceType, string> = {
  book: "text-amber-400",
  podcast: "text-purple-400",
  website: "text-blue-400",
  article: "text-green-400",
  video: "text-red-400",
  youtube_video: "text-red-400",
  game: "text-pink-400",
  course: "text-terminal-cyan",
  tool: "text-orange-400",
  app: "text-pink-400",
  document: "text-gray-400",
};

const cefrLevels: CEFRLevel[] = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"];

const contentStatusOptions: { value: ContentStatus; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

type ResourceFormData = Omit<
  ResourceItem,
  "id" | "createdAt" | "updatedAt" | "createdBy"
>;

interface ResourceEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: ResourceFormData) => Promise<void>;
  initialData?: ResourceItem;
  volumes: Volume[];
  existingTags: string[];
}

function ResourceEditor({
  open,
  onOpenChange,
  onSave,
  initialData,
  volumes,
  existingTags,
}: ResourceEditorProps) {
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<ResourceFormData>({
    title: "",
    description: "",
    type: "website",
    url: "",
    cefrLevel: "A1",
    isFree: true,
    isPremium: false,
    tags: [],
    order: 0,
    status: "draft",
  });
  const [tagInput, setTagInput] = useState("");

  // Curriculum linking state
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedVolumeId, setSelectedVolumeId] = useState<string>("");
  const [selectedChapterId, setSelectedChapterId] = useState<string>("");
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [loadingLessons, setLoadingLessons] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        description: initialData.description || "",
        type: initialData.type,
        url: initialData.url,
        cefrLevel: initialData.cefrLevel,
        isFree: initialData.isFree,
        isPremium: initialData.isPremium,
        tags: initialData.tags || [],
        volumeId: initialData.volumeId,
        chapterId: initialData.chapterId,
        lessonId: initialData.lessonId,
        thumbnailUrl: initialData.thumbnailUrl,
        order: initialData.order || 0,
        status: initialData.status || "draft",
      });
      setTagInput(initialData.tags?.join(", ") || "");
      setSelectedVolumeId(initialData.volumeId || "");
      setSelectedChapterId(initialData.chapterId || "");
      setSelectedLessonId(initialData.lessonId || "");
    } else {
      setFormData({
        title: "",
        description: "",
        type: "website",
        url: "",
        cefrLevel: "A1",
        isFree: true,
        isPremium: false,
        tags: [],
        order: 0,
        status: "draft",
      });
      setTagInput("");
      setSelectedVolumeId("");
      setSelectedChapterId("");
      setSelectedLessonId("");
      setChapters([]);
      setLessons([]);
    }
  }, [initialData, open]);

  // Load chapters when volume changes
  useEffect(() => {
    if (selectedVolumeId) {
      setLoadingChapters(true);
      getChapters(selectedVolumeId).then((data) => {
        setChapters(data);
        setLoadingChapters(false);
      });
      // Reset chapter when volume changes (unless it's initial load)
      if (selectedVolumeId !== initialData?.volumeId) {
        setSelectedChapterId("");
        setSelectedLessonId("");
        setLessons([]);
      }
    } else {
      setChapters([]);
      setSelectedChapterId("");
      setSelectedLessonId("");
      setLessons([]);
    }
  }, [selectedVolumeId, initialData?.volumeId]);

  // Load lessons when chapter changes
  useEffect(() => {
    if (selectedChapterId) {
      setLoadingLessons(true);
      getLessons(selectedChapterId).then((data) => {
        setLessons(data);
        setLoadingLessons(false);
      });
      // Reset lesson when chapter changes (unless it's initial load)
      if (selectedChapterId !== initialData?.chapterId) {
        setSelectedLessonId("");
      }
    } else {
      setLessons([]);
      setSelectedLessonId("");
    }
  }, [selectedChapterId, initialData?.chapterId]);

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.url.trim()) return;

    setSaving(true);
    try {
      const tags = tagInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      await onSave({
        ...formData,
        tags,
        thumbnailUrl: formData.thumbnailUrl?.trim()
          ? formData.thumbnailUrl.trim()
          : null,
        volumeId: selectedVolumeId || undefined,
        chapterId: selectedChapterId || undefined,
        lessonId: selectedLessonId || undefined,
      });
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  // Add tag from suggestions
  const addTag = (tag: string) => {
    const currentTags = tagInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (!currentTags.includes(tag)) {
      setTagInput(currentTags.length > 0 ? `${tagInput}, ${tag}` : tag);
    }
  };

  // Filter suggested tags
  const suggestedTags = existingTags
    .filter((tag) => !tagInput.toLowerCase().includes(tag.toLowerCase()))
    .slice(0, 10);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-mono text-terminal-cyan">
            {initialData ? "EDIT RESOURCE" : "ADD RESOURCE"}
          </DialogTitle>
          <DialogDescription className="font-mono text-xs">
            Add an external learning resource
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Curriculum Location (optional) */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label className="font-mono text-xs">Volume (optional)</Label>
              <Select
                value={selectedVolumeId || "global"}
                onValueChange={(v) =>
                  setSelectedVolumeId(v === "global" ? "" : v)
                }
              >
                <SelectTrigger className="font-mono text-sm">
                  <SelectValue placeholder="Global resource..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="global">Global (no volume)</SelectItem>
                  {volumes.map((vol) => (
                    <SelectItem key={vol.id} value={vol.id}>
                      <span className="truncate max-w-[180px] sm:max-w-[300px] block">
                        Vol {vol.volumeNumber}: {vol.title}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="font-mono text-xs">Chapter (optional)</Label>
              <Select
                value={selectedChapterId || "none"}
                onValueChange={(v) =>
                  setSelectedChapterId(v === "none" ? "" : v)
                }
                disabled={!selectedVolumeId || loadingChapters}
              >
                <SelectTrigger className="font-mono text-sm">
                  {loadingChapters ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Loading...
                    </div>
                  ) : (
                    <SelectValue placeholder="Select chapter..." />
                  )}
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No specific chapter</SelectItem>
                  {chapters.map((ch) => (
                    <SelectItem key={ch.id} value={ch.id}>
                      <span className="truncate max-w-[180px] sm:max-w-[300px] block">
                        Ch {ch.chapterNumber}: {ch.title}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="font-mono text-xs">Lesson (optional)</Label>
              <Select
                value={selectedLessonId || "none"}
                onValueChange={(v) =>
                  setSelectedLessonId(v === "none" ? "" : v)
                }
                disabled={!selectedChapterId || loadingLessons}
              >
                <SelectTrigger className="font-mono text-sm">
                  {loadingLessons ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Loading...
                    </div>
                  ) : (
                    <SelectValue placeholder="Select lesson..." />
                  )}
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No specific lesson</SelectItem>
                  {lessons.map((lesson) => (
                    <SelectItem key={lesson.id} value={lesson.id}>
                      <span className="truncate max-w-[180px] sm:max-w-[300px] block">
                        L{lesson.lessonNumber}: {lesson.title}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="font-mono text-xs">Title *</Label>
            <Input
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="Resource title"
              className="font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label className="font-mono text-xs">URL *</Label>
            <Input
              value={formData.url}
              onChange={(e) =>
                setFormData({ ...formData, url: e.target.value })
              }
              placeholder="https://..."
              className="font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label className="font-mono text-xs">Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Brief description of this resource"
              className="min-h-[60px] resize-none font-mono text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="font-mono text-xs">Type *</Label>
              <Select
                value={formData.type}
                onValueChange={(v) =>
                  setFormData({ ...formData, type: v as ResourceType })
                }
              >
                <SelectTrigger className="font-mono text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(resourceTypeIcons).map(([type, icon]) => (
                    <SelectItem key={type} value={type}>
                      <span className="flex items-center gap-2">
                        <span
                          className={resourceTypeColors[type as ResourceType]}
                        >
                          {icon}
                        </span>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-mono text-xs">CEFR Level *</Label>
              <Select
                value={formData.cefrLevel}
                onValueChange={(v) =>
                  setFormData({ ...formData, cefrLevel: v as CEFRLevel })
                }
              >
                <SelectTrigger className="font-mono text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {cefrLevels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="font-mono text-xs">Thumbnail URL</Label>
            <Input
              value={formData.thumbnailUrl || ""}
              onChange={(e) =>
                setFormData({ ...formData, thumbnailUrl: e.target.value })
              }
              placeholder="https://..."
              className="font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label className="font-mono text-xs">Tags (comma separated)</Label>
            <Input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="grammar, vocabulary, listening"
              className="font-mono text-sm"
              list="resource-tag-suggestions"
            />
            <datalist id="resource-tag-suggestions">
              {existingTags.map((tag) => (
                <option key={tag} value={tag} />
              ))}
            </datalist>
            {suggestedTags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                <span className="font-mono text-xs text-muted-foreground">
                  Existing:
                </span>
                {suggestedTags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="cursor-pointer hover:bg-terminal-cyan/20 font-mono text-xs"
                    onClick={() => addTag(tag)}
                  >
                    + {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isFree}
                onChange={(e) =>
                  setFormData({ ...formData, isFree: e.target.checked })
                }
                className="h-4 w-4 rounded border-border"
              />
              <Label className="font-mono text-xs">Free Resource</Label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isPremium}
                onChange={(e) =>
                  setFormData({ ...formData, isPremium: e.target.checked })
                }
                className="h-4 w-4 rounded border-border"
              />
              <Label className="font-mono text-xs">Premium/Recommended</Label>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="font-mono text-xs">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(v) =>
                setFormData({ ...formData, status: v as ContentStatus })
              }
            >
              <SelectTrigger className="font-mono text-sm w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {contentStatusOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
            className="font-mono text-xs"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving || !formData.title.trim() || !formData.url.trim()}
            className="font-mono text-xs"
          >
            {saving ? "Saving..." : "Save Resource"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function ResourcesPage() {
  const { appUser } = useAuth();
  const { selectedCourseId } = useAdminCourseStore();

  const [loading, setLoading] = useState(true);
  const [resources, setResources] = useState<ResourceItem[]>([]);

  // Curriculum structure
  const [volumes, setVolumes] = useState<Volume[]>([]);
  const [allChapters, setAllChapters] = useState<Chapter[]>([]);
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);

  // Filters
  const [filterType, setFilterType] = useState<string>("all");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [filterVolume, setFilterVolume] = useState<string>("all");
  const [filterChapter, setFilterChapter] = useState<string>("all");
  const [filterLesson, setFilterLesson] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Derived state for filters
  const filterChapters = useMemo(
    () =>
      filterVolume !== "all"
        ? allChapters.filter((c) => c.volumeId === filterVolume)
        : [],
    [filterVolume, allChapters],
  );

  const filterLessons = useMemo(
    () =>
      filterChapter !== "all"
        ? allLessons.filter((l) => l.chapterId === filterChapter)
        : [],
    [filterChapter, allLessons],
  );

  const filteredResources = useMemo(() => {
    if (!searchQuery.trim()) return resources;
    const query = searchQuery.toLowerCase();
    return resources.filter(
      (resource) =>
        resource.title.toLowerCase().includes(query) ||
        (resource.description &&
          resource.description.toLowerCase().includes(query)),
    );
  }, [resources, searchQuery]);

  const clearAllFilters = () => {
    setFilterType("all");
    setFilterLevel("all");
    setFilterVolume("all");
    setFilterChapter("all");
    setFilterLesson("all");
    setSearchQuery("");
  };

  const filterConfigs: FilterConfig[] = useMemo(
    () => [
      {
        id: "volume",
        label: "Volume",
        placeholder: "All Volumes",
        options: volumes.map((v) => ({ value: v.id, label: v.title })),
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
        options: filterChapters.map((c) => ({ value: c.id, label: c.title })),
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
        options: filterLessons.map((l) => ({ value: l.id, label: l.title })),
        value: filterLesson,
        onChange: setFilterLesson,
        disabled: filterChapter === "all",
        dependsOn: "chapter",
      },
      {
        id: "type",
        label: "Type",
        placeholder: "All Types",
        options: Object.keys(resourceTypeIcons).map((t) => ({
          value: t,
          label: t.charAt(0).toUpperCase() + t.slice(1).replace("_", " "),
        })),
        value: filterType,
        onChange: setFilterType,
      },
      {
        id: "level",
        label: "Level",
        placeholder: "All Levels",
        options: cefrLevels.map((l) => ({ value: l, label: l })),
        value: filterLevel,
        onChange: setFilterLevel,
      },
    ],
    [
      volumes,
      filterChapters,
      filterLessons,
      filterVolume,
      filterChapter,
      filterLesson,
      filterType,
      filterLevel,
    ],
  );

  // Dialogs
  const [editorOpen, setEditorOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<ResourceItem | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<ResourceItem | null>(null);

  // Preview dialog
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewResource, setPreviewResource] = useState<ResourceItem | null>(
    null,
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (!selectedCourseId) {
        setResources([]);
        setVolumes([]);
        setAllChapters([]);
        setAllLessons([]);
        return;
      }
      const [resourcesData, volumesData, chaptersData, lessonsData] =
        await Promise.all([
          getResources({
            courseId: selectedCourseId,
            type:
              filterType !== "all" ? (filterType as ResourceType) : undefined,
            cefrLevel:
              filterLevel !== "all" ? (filterLevel as CEFRLevel) : undefined,
            volumeId: filterVolume !== "all" ? filterVolume : undefined,
            chapterId: filterChapter !== "all" ? filterChapter : undefined,
            lessonId: filterLesson !== "all" ? filterLesson : undefined,
          }),
          getVolumes(undefined, selectedCourseId),
          getChapters(undefined, undefined, selectedCourseId),
          getLessons(undefined, undefined, undefined, selectedCourseId),
        ]);
      setResources(resourcesData);
      setVolumes(volumesData);
      setAllChapters(chaptersData);
      setAllLessons(lessonsData);
    } catch (error) {
      console.error("Error loading resources:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedCourseId, filterType, filterLevel, filterVolume, filterChapter, filterLesson]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Reset filters when course changes
  useEffect(() => {
    setFilterType("all");
    setFilterLevel("all");
    setFilterVolume("all");
    setFilterChapter("all");
    setFilterLesson("all");
    setSearchQuery("");
  }, [selectedCourseId]);

  // Collect all existing tags for autocomplete
  const existingTags = [
    ...new Set(resources.flatMap((r) => r.tags || [])),
  ].sort();

  const handleSaveResource = async (data: ResourceFormData) => {
    if (!appUser) return;
    if (!selectedCourseId) return;
    if (editingResource) {
      await updateResource(
        editingResource.id,
        { ...data, courseId: selectedCourseId },
        appUser.id,
      );
    } else {
      await createResource({ ...data, courseId: selectedCourseId }, appUser.id);
    }
    loadData();
    setEditingResource(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget || !appUser) return;
    await deleteResource(deleteTarget.id, appUser.id);
    setDeleteTarget(null);
    setDeleteDialogOpen(false);
    loadData();
  };

  const handleDuplicateResource = async (resource: ResourceItem) => {
    if (!appUser) return;
    if (!selectedCourseId) return;
    const {
      id: _id,
      createdAt: _createdAt,
      updatedAt: _updatedAt,
      createdBy: _createdBy,
      ...rest
    } = resource;

    await createResource(
      {
        ...rest,
        title: `${resource.title} (Copy)`,
        status: "draft",
        order: 0,
        courseId: selectedCourseId,
      },
      appUser.id,
    );
    loadData();
  };

  const columns: ColumnDef<ResourceItem>[] = [
    {
      accessorKey: "title",
      header: createSortableHeader("Resource"),
      cell: ({ row }) => (
        <div
          className="flex items-center gap-2 cursor-pointer hover:text-terminal-cyan transition-colors"
          onClick={() =>
            window.open(row.original.url, "_blank", "noopener,noreferrer")
          }
        >
          <span className={resourceTypeColors[row.original.type]}>
            {resourceTypeIcons[row.original.type]}
          </span>
          <div className="min-w-0">
            <p className="font-medium line-clamp-1 break-words max-w-[150px] sm:max-w-[300px] whitespace-normal">
              {row.original.title}
            </p>
            {row.original.description && (
              <p className="max-w-[150px] sm:max-w-[300px] line-clamp-2 break-words text-xs text-muted-foreground whitespace-normal">
                {row.original.description}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => (
        <Badge
          variant="outline"
          className={`font-mono text-xs ${resourceTypeColors[row.original.type]}`}
        >
          {row.original.type}
        </Badge>
      ),
    },
    {
      accessorKey: "cefrLevel",
      header: "Level",
      cell: ({ row }) => (
        <Badge variant="secondary" className="font-mono text-xs">
          {row.original.cefrLevel}
        </Badge>
      ),
    },
    {
      accessorKey: "isFree",
      header: "Price",
      cell: ({ row }) => (
        <span
          className={`font-mono text-xs ${
            row.original.isFree ? "text-terminal-green" : "text-yellow-400"
          }`}
        >
          {row.original.isFree ? "FREE" : "PAID"}
        </span>
      ),
    },
    {
      accessorKey: "isPremium",
      header: "Featured",
      cell: ({ row }) =>
        row.original.isPremium ? (
          <Badge className="bg-gradient-to-r from-amber-500 to-yellow-500 font-mono text-xs text-black">
            PREMIUM
          </Badge>
        ) : null,
    },
    {
      accessorKey: "url",
      header: "Link",
      cell: ({ row }) => (
        <a
          href={row.original.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-terminal-cyan hover:underline"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      ),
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
                setPreviewResource(row.original);
                setPreviewOpen(true);
              }}
            >
              <Eye className="mr-2 h-4 w-4" />
              Preview
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setEditingResource(row.original);
                setEditorOpen(true);
              }}
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                handleDuplicateResource(row.original);
              }}
            >
              <Copy className="mr-2 h-4 w-4" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href={row.original.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Open Link
              </a>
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

  // Stats by type
  const getTypeCounts = () => {
    const counts: Record<string, number> = {};
    resources.forEach((r) => {
      counts[r.type] = (counts[r.type] || 0) + 1;
    });
    return counts;
  };

  const typeCounts = getTypeCounts();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan">
            RESOURCE LIBRARY
          </h1>
          <p className="font-mono text-xs sm:text-sm text-muted-foreground">
            External learning resources curated by level
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingResource(null);
            setEditorOpen(true);
          }}
          className="font-mono text-xs w-full sm:w-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Resource
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4 lg:grid-cols-8">
        {Object.entries(resourceTypeIcons).map(([type, icon]) => (
          <Card
            key={type}
            className={`cursor-pointer transition-colors ${
              filterType === type ? "border-terminal-cyan" : ""
            }`}
            onClick={() => setFilterType(filterType === type ? "all" : type)}
          >
            <CardContent className="flex items-center gap-3 p-3">
              <span className={resourceTypeColors[type as ResourceType]}>
                {icon}
              </span>
              <div>
                <p className="font-mono text-lg font-bold">
                  {typeCounts[type] || 0}
                </p>
                <p className="font-mono text-xs capitalize text-muted-foreground">
                  {type}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <AdminFilters
        filters={filterConfigs}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onClearAll={clearAllFilters}
        actions={
          <FilterStats
            total={resources.length}
            filtered={filteredResources.length}
            label="resources"
          />
        }
      />

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-terminal-cyan" />
        </div>
      ) : (
        <Card>
          <CardContent className="p-4 sm:p-6">
            <DataTable columns={columns} data={filteredResources} />
          </CardContent>
        </Card>
      )}

      {/* Resource Editor */}
      <ResourceEditor
        open={editorOpen}
        onOpenChange={setEditorOpen}
        onSave={handleSaveResource}
        initialData={editingResource || undefined}
        volumes={volumes}
        existingTags={existingTags}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-mono text-terminal-red">
              DELETE RESOURCE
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
      <Dialog
        open={previewOpen}
        onOpenChange={(open) => {
          setPreviewOpen(open);
          if (!open) setTimeout(() => setPreviewResource(null), 150);
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          {previewResource ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 font-mono text-terminal-cyan">
                  <span className={resourceTypeColors[previewResource.type]}>
                    {resourceTypeIcons[previewResource.type]}
                  </span>
                  {previewResource.title}
                </DialogTitle>
                <DialogDescription className="font-mono text-xs">
                  Resource Details
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Thumbnail */}
                {previewResource.thumbnailUrl && (
                  <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border">
                    <img
                      src={previewResource.thumbnailUrl}
                      alt={previewResource.title}
                      className="object-cover w-full h-full"
                    />
                  </div>
                )}

                {/* Description */}
                {previewResource.description && (
                  <div className="space-y-1">
                    <Label className="font-mono text-xs text-muted-foreground">
                      Description
                    </Label>
                    <p className="font-mono text-sm">
                      {previewResource.description}
                    </p>
                  </div>
                )}

                {/* Meta info */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="font-mono text-xs text-muted-foreground">
                      Type
                    </Label>
                    <Badge
                      variant="outline"
                      className={`${resourceTypeColors[previewResource.type]} font-mono text-xs`}
                    >
                      {previewResource.type}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <Label className="font-mono text-xs text-muted-foreground">
                      Level
                    </Label>
                    <Badge variant="secondary" className="font-mono text-xs">
                      {previewResource.cefrLevel || "N/A"}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <Label className="font-mono text-xs text-muted-foreground">
                      Price
                    </Label>
                    <span
                      className={`font-mono text-xs ${previewResource.isFree ? "text-terminal-green" : "text-yellow-400"}`}
                    >
                      {previewResource.isFree ? "FREE" : "PAID"}
                    </span>
                  </div>
                  {previewResource.isPremium && (
                    <div className="space-y-1">
                      <Label className="font-mono text-xs text-muted-foreground">
                        Featured
                      </Label>
                      <Badge className="bg-gradient-to-r from-amber-500 to-yellow-500 font-mono text-xs text-black">
                        PREMIUM
                      </Badge>
                    </div>
                  )}
                </div>

                {/* Duration/Author */}
                {(previewResource.duration || previewResource.author) && (
                  <div className="grid grid-cols-2 gap-4">
                    {previewResource.duration && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="font-mono text-xs">
                          {previewResource.duration}
                        </span>
                      </div>
                    )}
                    {previewResource.author && (
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-mono text-xs">
                          {previewResource.author}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Tags */}
                {previewResource.tags && previewResource.tags.length > 0 && (
                  <div className="space-y-1">
                    <Label className="font-mono text-xs text-muted-foreground">
                      Tags
                    </Label>
                    <div className="flex flex-wrap gap-1">
                      {previewResource.tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="font-mono text-xs"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* URL */}
                <div className="space-y-1">
                  <Label className="font-mono text-xs text-muted-foreground">
                    URL
                  </Label>
                  <a
                    href={previewResource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-terminal-cyan hover:underline font-mono text-xs break-all"
                  >
                    <ExternalLink className="h-3 w-3 flex-shrink-0" />
                    {previewResource.url}
                  </a>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setPreviewOpen(false)}
                  className="font-mono text-xs"
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    setPreviewOpen(false);
                    setEditingResource(previewResource);
                    setTimeout(() => {
                      setPreviewResource(null);
                      setEditorOpen(true);
                    }, 150);
                  }}
                  className="font-mono text-xs"
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </Button>
                <Button asChild className="font-mono text-xs">
                  <a
                    href={previewResource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Open Link
                  </a>
                </Button>
              </DialogFooter>
            </>
          ) : (
            <DialogHeader>
              <DialogTitle className="font-mono text-terminal-cyan">
                Loading...
              </DialogTitle>
            </DialogHeader>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
