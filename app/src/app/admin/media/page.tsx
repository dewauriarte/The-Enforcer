"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Grid,
  List,
  Image,
  FileAudio,
  Video,
  FileText,
  Link2,
  Youtube,
  Trash2,
  Download,
  Eye,
  Pencil,
  Filter,
  Copy,
  ExternalLink,
  X,
  Loader2,
  Upload,
  RefreshCw,
  RotateCcw,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MediaUploader } from "@/components/admin/media-uploader";
import { useAuth } from "@/lib/firebase/auth";
import {
  getMediaAssets,
  deleteMediaAsset,
  updateMediaAsset,
  uploadMedia,
  createExternalMedia,
  getVolumes,
  getChapters,
  getLessons,
  replaceMediaFile,
} from "@/lib/firebase/admin";
import type { MediaAsset, MediaType, Volume, Chapter, Lesson } from "@/types";
import { useAdminCourseStore } from "@/stores/admin-course-store";
import { MediaDeleteDialog, MediaEditDialog, MediaPreviewDialog } from "./_components";

const mediaTypeIcons: Record<MediaType, React.ReactNode> = {
  image: <Image className="h-5 w-5" />,
  audio: <FileAudio className="h-5 w-5" />,
  video: <Video className="h-5 w-5" />,
  document: <FileText className="h-5 w-5" />,
  youtube: <Youtube className="h-5 w-5" />,
  external_link: <Link2 className="h-5 w-5" />,
};

const mediaTypeColors: Record<MediaType, string> = {
  image: "text-green-400",
  audio: "text-blue-400",
  video: "text-purple-400",
  document: "text-yellow-400",
  youtube: "text-red-400",
  external_link: "text-terminal-cyan",
};

const mediaTypeLabels: Record<MediaType, string> = {
  image: "Images",
  audio: "Audio",
  video: "Video",
  document: "Documents",
  youtube: "YouTube",
  external_link: "External Links",
};

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function extractYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  return match ? match[1] : null;
}

export default function MediaLibraryPage() {
  const { appUser } = useAuth();
  const { selectedCourseId } = useAdminCourseStore();
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [filteredMedia, setFilteredMedia] = useState<MediaAsset[]>([]);

  // View state
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterTagsInput, setFilterTagsInput] = useState("");

  // Curriculum filters
  const [volumes, setVolumes] = useState<Volume[]>([]);
  const [allChapters, setAllChapters] = useState<Chapter[]>([]);
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);
  const [filterVolume, setFilterVolume] = useState<string>("all");
  const [filterChapter, setFilterChapter] = useState<string>("all");
  const [filterLesson, setFilterLesson] = useState<string>("all");

  // Derived state for filters
  const chapters =
    filterVolume !== "all"
      ? allChapters.filter((c) => c.volumeId === filterVolume)
      : [];

  const lessons =
    filterChapter !== "all"
      ? allLessons.filter((l) => l.chapterId === filterChapter)
      : [];

  const filterTags = useMemo(
    () =>
      filterTagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [filterTagsInput],
  );

  // Active filters calculation
  const activeFilterCount = [
    filterVolume !== "all",
    filterChapter !== "all",
    filterLesson !== "all",
    filterType !== "all",
    searchQuery.trim() !== "",
    filterTags.length > 0,
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  const clearAllFilters = () => {
    setFilterVolume("all");
    setFilterChapter("all");
    setFilterLesson("all");
    setFilterType("all");
    setSearchQuery("");
    setFilterTagsInput("");
  };

  // Uploader state from URL params
  const [uploaderVolumeId, setUploaderVolumeId] = useState<string | undefined>(
    undefined,
  );
  const [uploaderChapterId, setUploaderChapterId] = useState<
    string | undefined
  >(undefined);
  const [uploaderLessonId, setUploaderLessonId] = useState<string | undefined>(
    undefined,
  );

  // Dialogs
  const [uploaderOpen, setUploaderOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [editingAsset, setEditingAsset] = useState<MediaAsset | null>(null);

  // Edit form state
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editTagInput, setEditTagInput] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const [editNewFile, setEditNewFile] = useState<File | null>(null);
  const [editFilePreview, setEditFilePreview] = useState<string | null>(null);

  // Get all unique tags from media
  const allTags = [...new Set(media.flatMap((m) => m.tags || []))];

  // Handle URL params for opening uploader with pre-filled curriculum
  useEffect(() => {
    const action = searchParams.get("action");
    const volumeId = searchParams.get("volumeId");
    const chapterId = searchParams.get("chapterId");
    const lessonId = searchParams.get("lessonId");

    if (action === "new") {
      setUploaderVolumeId(volumeId || undefined);
      setUploaderChapterId(chapterId || undefined);
      setUploaderLessonId(lessonId || undefined);
      setUploaderOpen(true);
    }
  }, [searchParams]);

  // Load structure on mount
  useEffect(() => {
    const loadStructure = async () => {
      try {
        if (!selectedCourseId) {
          setVolumes([]);
          setAllChapters([]);
          setAllLessons([]);
          return;
        }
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

  // Clear filters when parent changes
  const handleVolumeFilterChange = (volId: string) => {
    setFilterVolume(volId);
    setFilterChapter("all");
    setFilterLesson("all");
  };

  const handleChapterFilterChange = (chapId: string) => {
    setFilterChapter(chapId);
    setFilterLesson("all");
  };

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      if (!selectedCourseId) {
        setMedia([]);
        setFilteredMedia([]);
        return;
      }
      const filters: {
        courseId?: string;
        type?: string;
        volumeId?: string;
        chapterId?: string;
        lessonId?: string;
        tags?: string[];
      } = {
        courseId: selectedCourseId,
      };

      if (filterType !== "all") filters.type = filterType;
      if (filterVolume !== "all") filters.volumeId = filterVolume;
      if (filterChapter !== "all") filters.chapterId = filterChapter;
      if (filterLesson !== "all") filters.lessonId = filterLesson;
      if (filterTags.length > 0) filters.tags = filterTags;

      const data = await getMediaAssets(filters);
      setMedia(data);
    } catch (error) {
      console.error("Error loading media:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedCourseId, filterType, filterVolume, filterChapter, filterLesson, filterTags]);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  // Reset filters when course changes
  useEffect(() => {
    setFilterVolume("all");
    setFilterChapter("all");
    setFilterLesson("all");
    setFilterType("all");
    setSearchQuery("");
    setFilterTagsInput("");
  }, [selectedCourseId]);

  useEffect(() => {
    let filtered = media;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (m) =>
          m.name.toLowerCase().includes(query) ||
          m.description?.toLowerCase().includes(query) ||
          m.tags?.some((t) => t.toLowerCase().includes(query)),
      );
    }
    setFilteredMedia(filtered);
  }, [media, searchQuery]);

  const handleUpload = async (
    file: File | null,
    metadata: Partial<MediaAsset>,
  ) => {
    if (!appUser) return;
    if (!selectedCourseId) return;

    try {
      if (file) {
        // Upload file to storage and create document
        await uploadMedia(
          file,
          {
            ...(metadata as Omit<
              MediaAsset,
              "id" | "url" | "createdAt" | "updatedAt" | "fileSize" | "mimeType"
            >),
            courseId: selectedCourseId,
          },
          appUser.id,
        );
      } else {
        // External link (YouTube or URL)
        await createExternalMedia(
          {
            ...(metadata as Omit<
              MediaAsset,
              "id" | "createdAt" | "updatedAt" | "createdBy"
            >),
            courseId: selectedCourseId,
          },
          appUser.id,
        );
      }

      loadMedia();
    } catch (error) {
      console.error("Error uploading media:", error);
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || !appUser) return;
    await deleteMediaAsset(deleteTarget.id, appUser.id);
    setDeleteTarget(null);
    setDeleteDialogOpen(false);
    loadMedia();
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
  };

  const handleDuplicateMedia = async (asset: MediaAsset) => {
    if (!appUser) return;
    if (!selectedCourseId) return;
    const {
      id: _id,
      createdAt: _createdAt,
      updatedAt: _updatedAt,
      createdBy: _createdBy,
      ...rest
    } = asset;

    await createExternalMedia(
      {
        ...rest,
        name: `${asset.name} (Copy)`,
        status: "draft",
        order: 0,
        courseId: selectedCourseId,
        tags: asset.tags || [],
      },
      appUser.id,
    );
    loadMedia();
  };

  const openPreview = (asset: MediaAsset) => {
    setPreviewAsset(asset);
    setPreviewOpen(true);
  };

  const openEditDialog = (asset: MediaAsset) => {
    setEditingAsset(asset);
    setEditName(asset.name);
    setEditDescription(asset.description || "");
    setEditTags(asset.tags || []);
    setEditTagInput("");
    setEditUrl(asset.url || "");
    setEditNewFile(null);
    setEditFilePreview(null);
    setEditDialogOpen(true);
  };

  const handleEditFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditNewFile(file);
      // Create preview for images
      if (file.type.startsWith("image/")) {
        const url = URL.createObjectURL(file);
        setEditFilePreview(url);
      } else {
        setEditFilePreview(null);
      }
    }
  };

  const handleClearNewFile = () => {
    setEditNewFile(null);
    if (editFilePreview) {
      URL.revokeObjectURL(editFilePreview);
      setEditFilePreview(null);
    }
  };

  const handleAddEditTag = () => {
    if (editTagInput.trim() && !editTags.includes(editTagInput.trim())) {
      setEditTags([...editTags, editTagInput.trim()]);
      setEditTagInput("");
    }
  };

  const handleRemoveEditTag = (tagToRemove: string) => {
    setEditTags(editTags.filter((t) => t !== tagToRemove));
  };

  const handleSaveEdit = async () => {
    if (!editingAsset || !appUser || !editName.trim()) return;
    if (!selectedCourseId) return;

    setEditSaving(true);
    try {
      // If there's a new file, replace it first
      if (editNewFile) {
        await replaceMediaFile(editingAsset.id, editNewFile, appUser.id);
      }

      const updateData: Partial<MediaAsset> = {
        name: editName.trim(),
        courseId: selectedCourseId,
      };

      updateData.description = editDescription.trim() ? editDescription.trim() : null;
      updateData.tags = editTags;

      // Only allow URL changes for external types (not when replacing file)
      if (
        !editNewFile &&
        (editingAsset.type === "youtube" ||
          editingAsset.type === "external_link") &&
        editUrl.trim()
      ) {
        updateData.url = editUrl.trim();
      }

      await updateMediaAsset(editingAsset.id, updateData, appUser.id);

      // Cleanup
      if (editFilePreview) {
        URL.revokeObjectURL(editFilePreview);
      }
      setEditNewFile(null);
      setEditFilePreview(null);
      setEditDialogOpen(false);
      setEditingAsset(null);
      loadMedia();
    } catch (error) {
      console.error("Error updating media:", error);
    } finally {
      setEditSaving(false);
    }
  };

  const getTypeCounts = () => {
    const counts: Record<string, number> = { all: media.length };
    media.forEach((m) => {
      counts[m.type] = (counts[m.type] || 0) + 1;
    });
    return counts;
  };

  const typeCounts = getTypeCounts();

  const renderGridItem = (asset: MediaAsset) => (
    <Card
      key={asset.id}
      className="group overflow-hidden cursor-pointer transition-transform hover:scale-[1.02]"
      onClick={() => openPreview(asset)}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-black/20">
        {asset.type === "image" ? (
          <img
            src={asset.url}
            alt={asset.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : asset.type === "youtube" ? (
          <img
            src={
              asset.thumbnailUrl ||
              `https://img.youtube.com/vi/${extractYouTubeId(asset.url)}/mqdefault.jpg`
            }
            alt={asset.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className={mediaTypeColors[asset.type]}>
              {mediaTypeIcons[asset.type]}
            </span>
          </div>
        )}

        {/* Overlay Actions */}
        <div
          className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-white hover:bg-white/20"
            onClick={(e) => {
              e.stopPropagation();
              openEditDialog(asset);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-white hover:bg-white/20"
            onClick={(e) => {
              e.stopPropagation();
              handleCopyUrl(asset.url);
            }}
          >
            <Copy className="h-4 w-4" />
          </Button>
          {(asset.type === "youtube" || asset.type === "external_link") && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-white hover:bg-white/20"
              asChild
              onClick={(e) => e.stopPropagation()}
            >
              <a href={asset.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-terminal-red hover:bg-terminal-red/20"
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(asset);
              setDeleteDialogOpen(true);
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Info */}
      <CardContent className="p-3">
        <p className="font-mono text-sm font-medium line-clamp-2 break-words">
          {asset.name}
        </p>
        <div className="mt-1 flex items-center justify-between">
          <Badge
            variant="outline"
            className={`text-xs ${mediaTypeColors[asset.type]}`}
          >
            {asset.type}
          </Badge>
          {asset.size && (
            <span className="font-mono text-xs text-muted-foreground">
              {formatBytes(asset.size)}
            </span>
          )}
        </div>
        {asset.tags && asset.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {asset.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const renderListItem = (asset: MediaAsset) => (
    <div
      key={asset.id}
      className="flex items-center gap-4 border-b border-border px-4 py-3 hover:bg-muted/30 cursor-pointer"
      onClick={() => openPreview(asset)}
    >
      {/* Thumbnail */}
      <div className="h-10 w-10 flex-shrink-0 rounded overflow-hidden bg-black/20">
        {asset.type === "image" ? (
          <img
            src={asset.url}
            alt={asset.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center ${mediaTypeColors[asset.type]}`}
          >
            {mediaTypeIcons[asset.type]}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-mono text-sm font-medium truncate sm:whitespace-normal sm:break-words sm:line-clamp-2">
          {asset.name}
        </p>
        {asset.description && (
          <p className="font-mono text-xs text-muted-foreground truncate sm:whitespace-normal sm:break-words sm:line-clamp-2">
            {asset.description}
          </p>
        )}
      </div>

      {/* Type */}
      <div className="hidden sm:flex w-24 items-center">
        <Badge
          variant="outline"
          className={`text-xs ${mediaTypeColors[asset.type]}`}
        >
          {asset.type}
        </Badge>
      </div>

      {/* Size */}
      <div className="hidden md:block w-20 text-right font-mono text-xs text-muted-foreground">
        {asset.fileSize ? formatBytes(asset.fileSize) : "-"}
      </div>

      {/* Date */}
      <div className="hidden lg:block w-24 text-right font-mono text-xs text-muted-foreground">
        {formatDate(asset.createdAt)}
      </div>

      {/* Actions */}
      <div
        className="w-10 flex justify-end"
        onClick={(e) => e.stopPropagation()}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm">
              •••
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => openEditDialog(asset)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDuplicateMedia(asset)}>
              <Copy className="mr-2 h-4 w-4" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleCopyUrl(asset.url)}>
              <Copy className="mr-2 h-4 w-4" />
              Copy URL
            </DropdownMenuItem>
            {asset.type !== "youtube" && asset.type !== "external_link" && (
              <DropdownMenuItem asChild>
                <a
                  href={asset.url}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </a>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              onClick={() => {
                setDeleteTarget(asset);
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
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan">
            MEDIA LIBRARY
          </h1>
          <p className="font-mono text-xs sm:text-sm text-muted-foreground">
            Manage images, audio, video, and external resources
          </p>
        </div>
        <Button
          onClick={() => setUploaderOpen(true)}
          className="font-mono text-xs w-full sm:w-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Upload Media
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
        <Card
          className={`cursor-pointer transition-colors ${
            filterType === "all" ? "border-terminal-cyan" : ""
          }`}
          onClick={() => setFilterType("all")}
        >
          <CardContent className="flex items-center gap-3 p-4">
            <Grid className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="font-mono text-lg font-bold">
                {typeCounts.all || 0}
              </p>
              <p className="font-mono text-xs text-muted-foreground">All</p>
            </div>
          </CardContent>
        </Card>
        {Object.entries(mediaTypeLabels).map(([type, label]) => (
          <Card
            key={type}
            className={`cursor-pointer transition-colors ${
              filterType === type ? "border-terminal-cyan" : ""
            }`}
            onClick={() => setFilterType(type)}
          >
            <CardContent className="flex items-center gap-3 p-4">
              <span className={mediaTypeColors[type as MediaType]}>
                {mediaTypeIcons[type as MediaType]}
              </span>
              <div>
                <p className="font-mono text-lg font-bold">
                  {typeCounts[type] || 0}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  {label}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Curriculum Filters */}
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
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className={`font-mono text-xs h-7 px-2 gap-1 ${hasActiveFilters ? "text-terminal-red hover:text-terminal-red hover:bg-terminal-red/10" : "text-muted-foreground"}`}
                onClick={clearAllFilters}
                disabled={!hasActiveFilters}
              >
                <RotateCcw className="h-3 w-3" />
                Clear All
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filters Row */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search media..."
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

              {/* View Mode Toggle */}
              <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-md shrink-0">
                <Button
                  variant={viewMode === "grid" ? "secondary" : "ghost"}
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setViewMode("grid")}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "secondary" : "ghost"}
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Filter Dropdowns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <Select
                value={filterVolume}
                onValueChange={handleVolumeFilterChange}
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
                onValueChange={handleChapterFilterChange}
                disabled={filterVolume === "all"}
              >
                <SelectTrigger
                  className={`font-mono text-sm w-full h-9 ${filterChapter !== "all" ? "border-terminal-cyan/50 bg-terminal-cyan/5" : ""}`}
                >
                  <SelectValue placeholder="All Chapters" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Chapters</SelectItem>
                  {chapters.map((ch) => (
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
                  {lessons.map((lesson, index) => (
                    <SelectItem key={lesson.id} value={lesson.id}>
                      Lesson {lesson.lessonNumber || index + 1}: {lesson.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">
                Tags (comma-separated)
              </Label>
              <Input
                type="text"
                placeholder="e.g. listening, pronunciation"
                value={filterTagsInput}
                onChange={(e) => setFilterTagsInput(e.target.value)}
                className={`font-mono text-sm h-9 ${filterTagsInput.trim() ? "border-terminal-cyan/50 bg-terminal-cyan/5" : ""}`}
              />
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
                  <span className="truncate max-w-[100px]">{searchQuery}</span>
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
                  <span>{mediaTypeLabels[filterType as MediaType]}</span>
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
              {filterTags.length > 0 && (
                <Badge
                  variant="secondary"
                  className="font-mono text-xs py-0.5 px-2 gap-1 bg-terminal-cyan/10 text-terminal-cyan border-terminal-cyan/30 hover:bg-terminal-cyan/20 cursor-pointer group"
                  onClick={() => setFilterTagsInput("")}
                >
                  <span className="text-muted-foreground">Tags:</span>
                  <span className="truncate max-w-[160px]">
                    {filterTags.join(", ")}
                  </span>
                  <X className="h-3 w-3 ml-1 opacity-50 group-hover:opacity-100" />
                </Badge>
              )}
            </div>
          )}

          {/* Results count */}
          <div className="flex items-center justify-between text-xs font-mono text-muted-foreground border-t border-border pt-3">
            <span>
              {filteredMedia.length === media.length ? (
                <>{media.length} items</>
              ) : (
                <>
                  <span className="text-terminal-cyan font-medium">
                    {filteredMedia.length}
                  </span>{" "}
                  of {media.length} items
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

      {/* Content */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <p className="font-mono text-muted-foreground">
                Loading media...
              </p>
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center gap-4">
              <Image className="h-16 w-16 text-muted-foreground" />
              <p className="font-mono text-muted-foreground">No media found</p>
              <Button
                variant="ghost"
                onClick={() => setUploaderOpen(true)}
                className="font-mono text-xs"
              >
                <Plus className="mr-2 h-4 w-4" />
                Upload your first media
              </Button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filteredMedia.map(renderGridItem)}
            </div>
          ) : (
            <div className="rounded-md border border-border overflow-hidden divide-y divide-border">
              {/* List header */}
              <div className="flex items-center gap-4 bg-muted/50 px-4 py-2">
                <div className="w-10" />
                <div className="flex-1 font-mono text-xs font-medium text-muted-foreground">
                  Name
                </div>
                <div className="hidden sm:block w-24 font-mono text-xs font-medium text-muted-foreground">
                  Type
                </div>
                <div className="hidden md:block w-20 text-right font-mono text-xs font-medium text-muted-foreground">
                  Size
                </div>
                <div className="hidden lg:block w-24 text-right font-mono text-xs font-medium text-muted-foreground">
                  Date
                </div>
                <div className="w-10" />
              </div>
              <ScrollArea className="h-[500px]">
                {filteredMedia.map(renderListItem)}
              </ScrollArea>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Media Uploader */}
      <MediaUploader
        open={uploaderOpen}
        onOpenChange={(open) => {
          setUploaderOpen(open);
          if (!open) {
            // Clear URL params when closing
            setUploaderVolumeId(undefined);
            setUploaderChapterId(undefined);
            setUploaderLessonId(undefined);
          }
        }}
        onUpload={handleUpload}
        existingTags={allTags}
        volumeId={uploaderVolumeId}
        chapterId={uploaderChapterId}
        lessonId={uploaderLessonId}
      />

      <MediaPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        asset={previewAsset}
      />

      <MediaEditDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        editingAsset={editingAsset}
        editName={editName}
        setEditName={setEditName}
        editUrl={editUrl}
        setEditUrl={setEditUrl}
        editDescription={editDescription}
        setEditDescription={setEditDescription}
        editTags={editTags}
        setEditTags={setEditTags}
        editTagInput={editTagInput}
        setEditTagInput={setEditTagInput}
        allTags={allTags}
        editNewFile={editNewFile}
        editFilePreview={editFilePreview}
        onEditFileSelect={handleEditFileSelect}
        onClearNewFile={handleClearNewFile}
        editSaving={editSaving}
        onSave={handleSaveEdit}
        onCancel={() => setEditDialogOpen(false)}
        mediaTypeColors={mediaTypeColors}
        mediaTypeIcons={mediaTypeIcons}
        formatBytes={formatBytes}
      />

      <MediaDeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        targetName={deleteTarget?.name}
        onConfirm={handleDelete}
      />
    </div>
  );
}
