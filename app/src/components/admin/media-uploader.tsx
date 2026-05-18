'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Upload, X, FileImage, FileAudio, FileVideo, File, Link, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { getVolumes, getChapters, getLessons } from '@/lib/firebase/admin';
import type { MediaType, MediaAsset, Volume, Chapter, Lesson, ContentStatus } from '@/types';

export interface MediaUploaderProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUpload?: (file: File | null, metadata: Partial<MediaAsset>) => Promise<void>;
    onUploadComplete?: (asset: Partial<MediaAsset>) => Promise<void>;
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    existingTags?: string[];
    initialData?: Partial<MediaAsset>;
}

const mediaTypeIcons: Record<MediaType, React.ComponentType<{ className?: string }>> = {
    image: FileImage,
    audio: FileAudio,
    video: FileVideo,
    document: File,
    youtube: Link,
    external_link: Link,
};

const acceptedFileTypes: Record<string, string[]> = {
    image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    audio: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm'],
    video: ['video/mp4', 'video/webm', 'video/ogg'],
    document: ['application/pdf', 'text/plain', 'text/markdown'],
};

const contentStatusOptions: { value: ContentStatus; label: string }[] = [
    { value: 'draft', label: 'Draft' },
    { value: 'published', label: 'Published' },
    { value: 'archived', label: 'Archived' },
];

export function MediaUploader({
    open,
    onOpenChange,
    onUpload,
    onUploadComplete,
    volumeId,
    chapterId,
    lessonId,
    existingTags = [],
    initialData,
}: MediaUploaderProps) {
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [dragOver, setDragOver] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const [mediaType, setMediaType] = useState<MediaType>('image');
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [externalUrl, setExternalUrl] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState('');
    const [status, setStatus] = useState<ContentStatus>((initialData?.status as ContentStatus) || 'draft');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Curriculum linking state
    const [volumes, setVolumes] = useState<Volume[]>([]);
    const [allChapters, setAllChapters] = useState<Chapter[]>([]);
    const [allLessons, setAllLessons] = useState<Lesson[]>([]);
    const [selectedVolumeId, setSelectedVolumeId] = useState<string>(volumeId || '');
    const [selectedChapterId, setSelectedChapterId] = useState<string>(chapterId || '');
    const [selectedLessonId, setSelectedLessonId] = useState<string>(lessonId || '');

    // Derived state for filtering
    const chapters = selectedVolumeId
        ? allChapters.filter(c => c.volumeId === selectedVolumeId)
        : [];

    const lessons = selectedChapterId
        ? allLessons.filter(l => l.chapterId === selectedChapterId)
        : [];

    const isExternalType = mediaType === 'youtube' || mediaType === 'external_link';

    // Load structure on mount
    useEffect(() => {
        const loadStructure = async () => {
            try {
                const [volumesData, chaptersData, lessonsData] = await Promise.all([
                    getVolumes(),
                    getChapters(),
                    getLessons()
                ]);
                setVolumes(volumesData);
                setAllChapters(chaptersData);
                setAllLessons(lessonsData);
            } catch (error) {
                console.error('Error loading structure:', error);
            }
        };
        loadStructure();
    }, []);

    // Reset or populate form when dialog opens
    useEffect(() => {
        if (open) {
            setUploadError(null);

            if (initialData) {
                // Edit mode
                setName(initialData.name || '');
                setDescription(initialData.description || '');
                setMediaType(initialData.type || 'image');
                setTags(initialData.tags || []);
                setExternalUrl(initialData.url || '');
                setStatus((initialData.status as ContentStatus) || 'draft');
                setSelectedVolumeId(initialData.volumeId || volumeId || '');
                setSelectedChapterId(initialData.chapterId || chapterId || '');
                setSelectedLessonId(initialData.lessonId || lessonId || '');

                // If editing existing media, we don't clear selectedFile or preview unless changed
                // Actually usually you can't "upload new file" to existing media easily without replace
                // But let's assume if it has URL it's previewed
                if (initialData.type === 'image' && initialData.url) {
                    setFilePreview(initialData.url);
                }
            } else {
                // Create mode
                setSelectedVolumeId(volumeId || '');
                setSelectedChapterId(chapterId || '');
                setSelectedLessonId(lessonId || '');
                setName('');
                setDescription('');
                setMediaType('image');
                setTags([]);
                setExternalUrl('');
                setStatus('draft');
                setSelectedFile(null);
                setFilePreview(null);
            }
        } else {
            // Cleanup preview URL when dialog closes if it was a blob
            if (filePreview && filePreview.startsWith('blob:')) {
                URL.revokeObjectURL(filePreview);
            }
            setFilePreview(null);
        }
    }, [open, volumeId, chapterId, lessonId, initialData]);

    // Create preview URL when file is selected
    useEffect(() => {
        if (selectedFile && selectedFile.type.startsWith('image/')) {
            const url = URL.createObjectURL(selectedFile);
            setFilePreview(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setFilePreview(null);
        }
    }, [selectedFile]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        setUploadError(null);
        const file = e.dataTransfer.files[0];
        if (file) {
            setSelectedFile(file);
            setName(file.name.replace(/\.[^/.]+$/, ''));
            // Auto-detect media type from file
            if (file.type.startsWith('image/')) setMediaType('image');
            else if (file.type.startsWith('audio/')) setMediaType('audio');
            else if (file.type.startsWith('video/')) setMediaType('video');
            else setMediaType('document');
        }
    }, []);

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        setUploadError(null);
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setName(file.name.replace(/\.[^/.]+$/, ''));
        }
    }, []);

    const handleAddTag = useCallback(() => {
        if (tagInput.trim() && !tags.includes(tagInput.trim())) {
            setTags([...tags, tagInput.trim()]);
            setTagInput('');
        }
    }, [tagInput, tags]);

    const handleRemoveTag = useCallback((tagToRemove: string) => {
        setTags(tags.filter((t) => t !== tagToRemove));
    }, [tags]);

    const handleSubmit = async () => {
        if (!name.trim()) return;
        if (!initialData && !isExternalType && !selectedFile) return;
        if (isExternalType && !externalUrl.trim()) return;

        setUploading(true);
        setUploadError(null);

        try {
            const metadata = {
                ...(initialData || {}),
                name: name.trim(),
                description: description.trim(),
                type: mediaType,
                url: isExternalType ? externalUrl.trim() : (initialData?.url || ''),
                volumeId: selectedVolumeId || undefined,
                chapterId: selectedChapterId || undefined,
                lessonId: selectedLessonId || undefined,
                tags,
                status,
            };

            if (onUpload) {
                await onUpload(isExternalType ? null : selectedFile, metadata);
            } else if (onUploadComplete) {
                await onUploadComplete(metadata);
            }
            // Reset form
            setSelectedFile(null);
            setFilePreview(null);
            setName('');
            setDescription('');
            setExternalUrl('');
            setTags([]);
            setUploadError(null);
            onOpenChange(false);
        } catch (error) {
            console.error('Upload error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Upload failed. Please check your connection and try again.';
            if (errorMessage.includes('CORS') || errorMessage.includes('blocked')) {
                setUploadError('Storage access error. Please try again or contact support.');
            } else {
                setUploadError(errorMessage);
            }
        } finally {
            setUploading(false);
        }
    };

    const Icon = mediaTypeIcons[mediaType];

    const handleVolumeChange = (volId: string) => {
        const newValue = volId === 'global' ? '' : volId;
        setSelectedVolumeId(newValue);
        setSelectedChapterId('');
        setSelectedLessonId('');
    };

    const handleChapterChange = (chapId: string) => {
        const newValue = chapId === 'none' ? '' : chapId;
        setSelectedChapterId(newValue);
        setSelectedLessonId('');
    };

    const handleLessonChange = (lessonId: string) => {
        const newValue = lessonId === 'none' ? '' : lessonId;
        setSelectedLessonId(newValue);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="font-mono text-terminal-cyan">
                        {initialData ? 'EDIT MEDIA' : 'UPLOAD MEDIA'}
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        {initialData ? 'Update media details' : 'Add images, audio, video, documents, or external links'}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 overflow-hidden">

                    {/* Curriculum Location */}
                    {(volumeId || chapterId || lessonId) ? (
                        <div className="text-xs font-mono text-muted-foreground bg-accent/50 rounded-md px-3 py-2 flex items-center gap-2">
                            <span className="text-xl">📍</span>
                            <span>
                                Creating for current {lessonId ? 'lesson' : chapterId ? 'chapter' : 'volume'}
                            </span>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Volume (optional)</Label>
                                <Select
                                    value={selectedVolumeId || 'global'}
                                    onValueChange={handleVolumeChange}
                                >
                                    <SelectTrigger className="font-mono text-sm">
                                        <SelectValue placeholder="Global media..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="global">Global (no volume)</SelectItem>
                                        {volumes.map((vol) => (
                                            <SelectItem key={vol.id} value={vol.id}>
                                                Vol {vol.volumeNumber}: {vol.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Chapter and Lesson selectors - show if volume is selected */}
                            {selectedVolumeId && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Chapter (optional)</Label>
                                        <Select
                                            value={selectedChapterId || 'none'}
                                            onValueChange={handleChapterChange}
                                        >
                                            <SelectTrigger className="font-mono text-sm">
                                                <SelectValue placeholder="No Chapter" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">No Chapter</SelectItem>
                                                {chapters.map((ch, index) => (
                                                    <SelectItem key={ch.id} value={ch.id}>
                                                        Ch {ch.chapterNumber || index + 1}: {ch.title}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {selectedChapterId && (
                                        <div className="space-y-2">
                                            <Label className="font-mono text-xs">Lesson (optional)</Label>
                                            <Select
                                                value={selectedLessonId || 'none'}
                                                onValueChange={handleLessonChange}
                                            >
                                                <SelectTrigger className="font-mono text-sm">
                                                    <SelectValue placeholder="No Lesson" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">No Lesson</SelectItem>
                                                    {lessons.map((lesson, index) => (
                                                        <SelectItem key={lesson.id} value={lesson.id}>
                                                            Lesson {lesson.lessonNumber || index + 1}: {lesson.title}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}

                    {(volumeId || chapterId || lessonId) ? null : <Separator />}

                    {/* Media Type Selector */}
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Media Type</Label>
                        <Select
                            value={mediaType}
                            onValueChange={(v) => setMediaType(v as MediaType)}
                        >
                            <SelectTrigger className="font-mono text-sm">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="image">Image</SelectItem>
                                <SelectItem value="audio">Audio</SelectItem>
                                <SelectItem value="video">Video</SelectItem>
                                <SelectItem value="document">Document</SelectItem>
                                <SelectItem value="youtube">YouTube Video</SelectItem>
                                <SelectItem value="external_link">External Link</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <Separator />

                    {/* File Upload or URL Input */}
                    {isExternalType ? (
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">
                                {mediaType === 'youtube' ? 'YouTube URL' : 'External URL'}
                            </Label>
                            <Input
                                placeholder={
                                    mediaType === 'youtube'
                                        ? 'https://www.youtube.com/watch?v=...'
                                        : 'https://...'
                                }
                                value={externalUrl}
                                onChange={(e) => setExternalUrl(e.target.value)}
                                className="font-mono text-sm"
                            />
                            {mediaType === 'youtube' && externalUrl && (
                                (() => {
                                    const youtubeId = externalUrl.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([^#&?]*)/)?.[1];
                                    if (youtubeId) {
                                        return (
                                            <div className="mt-2 relative w-full aspect-video bg-black rounded-md overflow-hidden border border-border">
                                                <iframe
                                                    width="100%"
                                                    height="100%"
                                                    src={`https://www.youtube.com/embed/${youtubeId}`}
                                                    title="YouTube Preview"
                                                    frameBorder="0"
                                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                    allowFullScreen
                                                />
                                            </div>
                                        );
                                    }
                                    return null;
                                })()
                            )}
                        </div>
                    ) : (
                        <div
                            className={cn(
                                'relative flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed transition-colors overflow-hidden',
                                dragOver
                                    ? 'border-terminal-cyan bg-terminal-cyan/5'
                                    : 'border-border hover:border-muted-foreground',
                                selectedFile && 'border-terminal-green bg-terminal-green/5'
                            )}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                className="hidden"
                                accept={acceptedFileTypes[mediaType]?.join(',')}
                                onChange={handleFileSelect}
                            />
                            {selectedFile || (initialData?.url && filePreview) ? (
                                filePreview ? (
                                    <div className="relative w-full h-full min-h-[120px]">
                                        <img
                                            src={filePreview}
                                            alt="Preview"
                                            className="w-full h-full object-contain max-h-[150px]"
                                        />
                                        <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-2 py-1 overflow-hidden">
                                            <p className="font-mono text-xs text-terminal-green truncate">
                                                {selectedFile ? selectedFile.name : initialData?.name || 'Existing File'}
                                            </p>
                                            {selectedFile && (
                                                <p className="font-mono text-xs text-muted-foreground">
                                                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center w-full max-w-full px-4 overflow-hidden">
                                        <Icon className="mb-2 h-8 w-8 text-terminal-green flex-shrink-0" />
                                        <p className="font-mono text-xs text-terminal-green truncate max-w-full text-center px-2" title={selectedFile?.name || initialData?.name}>
                                            {selectedFile ? selectedFile.name : initialData?.name || 'Existing File'}
                                        </p>
                                        {selectedFile && (
                                            <p className="font-mono text-xs text-muted-foreground">
                                                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                            </p>
                                        )}
                                    </div>
                                )
                            ) : (
                                <>
                                    <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
                                    <p className="font-mono text-sm text-muted-foreground">
                                        Drop file here or click to upload
                                    </p>
                                    <p className="font-mono text-xs text-muted-foreground">
                                        Max file size: 50MB
                                    </p>
                                </>
                            )}
                        </div>
                    )}

                    {/* Upload Error */}
                    {uploadError && (
                        <div className="flex items-center gap-2 rounded-md bg-terminal-red/10 border border-terminal-red/30 p-3">
                            <AlertCircle className="h-4 w-4 text-terminal-red shrink-0" />
                            <p className="font-mono text-xs text-terminal-red">{uploadError}</p>
                        </div>
                    )}

                    <Separator />

                    {/* Name */}
                    <div className="space-y-2 overflow-hidden">
                        <Label className="font-mono text-xs">Name</Label>
                        <Input
                            placeholder="Media name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="font-mono text-sm w-full"
                        />
                    </div>

                    <Separator />

                    {/* Description */}
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Description (optional)</Label>
                        <Textarea
                            placeholder="Brief description..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="min-h-[60px] resize-none font-mono text-sm"
                        />
                    </div>

                    <Separator />

                    {/* Tags */}
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Tags</Label>
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <Input
                                    placeholder="Add tag..."
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                                    className="font-mono text-sm"
                                    list="uploader-tag-suggestions"
                                />
                                <datalist id="uploader-tag-suggestions">
                                    {existingTags
                                        .filter(t => !tags.includes(t) && t.toLowerCase().includes(tagInput.toLowerCase()))
                                        .slice(0, 10)
                                        .map((tag) => (
                                            <option key={tag} value={tag} />
                                        ))}
                                </datalist>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleAddTag}
                                disabled={!tagInput.trim()}
                            >
                                Add
                            </Button>
                        </div>
                        {tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                                {tags.map((tag) => (
                                    <Badge
                                        key={tag}
                                        variant="secondary"
                                        className="font-mono text-xs"
                                    >
                                        {tag}
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveTag(tag)}
                                            className="ml-1 hover:text-terminal-red"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        )}
                        {/* Suggested existing tags */}
                        {existingTags.length > 0 && tags.length < existingTags.length && (
                            <div className="pt-2">
                                <p className="font-mono text-xs text-muted-foreground mb-1">Existing tags:</p>
                                <div className="flex flex-wrap gap-1">
                                    {existingTags
                                        .filter(t => !tags.includes(t))
                                        .slice(0, 15)
                                        .map((tag) => (
                                            <button
                                                key={tag}
                                                type="button"
                                                onClick={() => setTags([...tags, tag])}
                                                className="rounded bg-muted/50 px-1.5 py-0.5 font-mono text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                            >
                                                + {tag}
                                            </button>
                                        ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <Separator />

                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Status</Label>
                        <Select value={status} onValueChange={(v) => setStatus(v as ContentStatus)}>
                            <SelectTrigger className="font-mono text-sm w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {contentStatusOptions.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value} className="font-mono text-xs">
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        variant="ghost"
                        onClick={() => onOpenChange(false)}
                        disabled={uploading}
                        className="font-mono text-xs"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={
                            uploading ||
                            !name.trim() ||
                            (!initialData && !isExternalType && !selectedFile) ||
                            (isExternalType && !externalUrl.trim())
                        }
                        className="font-mono text-xs"
                    >
                        {uploading ? (
                            <>
                                <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                                {initialData ? 'Saving...' : 'Uploading...'}
                            </>
                        ) : (
                            initialData ? 'Save Changes' : 'Upload'
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
