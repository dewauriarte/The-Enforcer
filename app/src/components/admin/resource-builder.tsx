'use client';

import { useEffect, useState } from 'react';
import {
    Book,
    Headphones,
    Globe,
    FileText,
    Tv,
    Gamepad2,
    GraduationCap,
    ExternalLink,
    Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { getVolumes, getChapters, getLessons } from '@/lib/firebase/admin';
import type { ResourceItem, Volume, Chapter, Lesson, ResourceType, CEFRLevel } from '@/types';

import { Separator } from '@/components/ui/separator';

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
    book: 'text-amber-400',
    podcast: 'text-purple-400',
    website: 'text-blue-400',
    article: 'text-green-400',
    video: 'text-red-400',
    youtube_video: 'text-red-400',
    game: 'text-pink-400',
    course: 'text-terminal-cyan',
    tool: 'text-orange-400',
    app: 'text-pink-400',
    document: 'text-gray-400',
};

const cefrLevels: CEFRLevel[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

type ResourceFormData = Omit<ResourceItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>;

interface ResourceBuilderProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (data: ResourceFormData) => Promise<void>;
    initialData?: ResourceItem;
    courseId?: string;
    // Pre-select curriculum location (passed from context)
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    lockCurriculumLocation?: boolean;
    // Optional: pre-loaded data to avoid extra fetches
    volumes?: Volume[];
    existingTags?: string[];
}

export function ResourceBuilder({
    open,
    onOpenChange,
    onSave,
    initialData,
    courseId,
    volumeId,
    chapterId,
    lessonId,
    lockCurriculumLocation,
    volumes: providedVolumes,
    existingTags = [],
}: ResourceBuilderProps) {
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState<ResourceFormData>({
        title: '',
        description: '',
        type: 'website',
        url: '',
        cefrLevel: 'A1',
        isFree: true,
        isPremium: false,
        tags: [],
        order: 0,
        status: 'draft',
        author: '',
        duration: '',
    });
    const [tagInput, setTagInput] = useState('');

    // Curriculum linking state
    const [volumes, setVolumes] = useState<Volume[]>(providedVolumes || []);
    const [allChapters, setAllChapters] = useState<Chapter[]>([]);
    const [allLessons, setAllLessons] = useState<Lesson[]>([]);

    const [selectedVolumeId, setSelectedVolumeId] = useState<string>(volumeId || '');
    const [selectedChapterId, setSelectedChapterId] = useState<string>(chapterId || '');
    const [selectedLessonId, setSelectedLessonId] = useState<string>(lessonId || '');
    const lockToContext = !!lockCurriculumLocation && !!(volumeId || chapterId || lessonId);

    // Derived state for curriculum filters
    const chapters = selectedVolumeId
        ? allChapters.filter(c => c.volumeId === selectedVolumeId)
        : [];

    const lessons = selectedChapterId
        ? allLessons.filter(l => l.chapterId === selectedChapterId)
        : [];

    // Load structure if not provided or just load missing parts
    useEffect(() => {
        const loadStructure = async () => {
            if (open) {
                try {
                    const [chaptersData, lessonsData] = await Promise.all([
                        courseId ? getChapters(undefined, undefined, courseId) : getChapters(),
                        courseId ? getLessons(undefined, undefined, undefined, courseId) : getLessons(),
                    ]);
                    setAllChapters(chaptersData);
                    setAllLessons(lessonsData);
                    if (!providedVolumes || providedVolumes.length === 0) {
                        const volumesData = courseId ? await getVolumes(undefined, courseId) : await getVolumes();
                        setVolumes(volumesData);
                    }
                } catch (error) {
                    console.error('Error loading structure:', error);
                }
            }
        };
        loadStructure();
    }, [open, providedVolumes, courseId]);

    // Populate form with initialData when editing
    useEffect(() => {
        if (open) {
            if (initialData) {
                setFormData({
                    title: initialData.title || '',
                    description: initialData.description || '',
                    type: initialData.type || 'website',
                    url: initialData.url || '',
                    cefrLevel: initialData.cefrLevel || 'A1',
                    isFree: initialData.isFree ?? true,
                    isPremium: initialData.isPremium ?? false,
                    tags: initialData.tags || [],
                    order: initialData.order || 0,
                    status: initialData.status || 'draft',
                    thumbnailUrl: initialData.thumbnailUrl,
                    author: initialData.author || '',
                    duration: initialData.duration || '',
                });
                setTagInput(initialData.tags?.join(', ') || '');
                setSelectedVolumeId(initialData.volumeId || volumeId || '');
                setSelectedChapterId(initialData.chapterId || chapterId || '');
                setSelectedLessonId(initialData.lessonId || lessonId || '');
            } else {
                // Reset to defaults when creating new
                setFormData({
                    title: '',
                    description: '',
                    type: 'website',
                    url: '',
                    cefrLevel: 'A1',
                    isFree: true,
                    isPremium: false,
                    tags: [],
                    order: 0,
                    status: 'draft',
                    author: '',
                    duration: '',
                });
                setTagInput('');
                setSelectedVolumeId(volumeId || '');
                setSelectedChapterId(chapterId || '');
                setSelectedLessonId(lessonId || '');
            }
        }
    }, [open, initialData, volumeId, chapterId, lessonId]);

    useEffect(() => {
        if (!open) return;
        if (!lockToContext) return;

        if (lessonId) {
            setSelectedVolumeId(volumeId || '');
            setSelectedChapterId(chapterId || '');
            setSelectedLessonId(lessonId || '');
            return;
        }
        if (chapterId) {
            setSelectedVolumeId(volumeId || '');
            setSelectedChapterId(chapterId || '');
            setSelectedLessonId('');
            return;
        }
        if (volumeId) {
            setSelectedVolumeId(volumeId || '');
            setSelectedChapterId('');
            setSelectedLessonId('');
        }
    }, [open, lockToContext, volumeId, chapterId, lessonId]);

    const handleSave = async () => {
        if (!formData.title.trim() || !formData.url.trim()) return;

        setSaving(true);
        try {
            const tags = tagInput.split(',').map(t => t.trim()).filter(Boolean);
            await onSave({
                ...formData,
                tags,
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
        const currentTags = tagInput.split(',').map(t => t.trim()).filter(Boolean);
        if (!currentTags.includes(tag)) {
            setTagInput(currentTags.length > 0 ? `${tagInput}, ${tag}` : tag);
        }
    };

    // Filter suggested tags
    const suggestedTags = existingTags.filter(tag =>
        !tagInput.toLowerCase().includes(tag.toLowerCase())
    ).slice(0, 10);

    // Check if we should show curriculum selectors (only if not pre-locked to a context)
    const showVolumeSelector = !lockToContext && !volumeId;
    const showChapterSelector = !lockToContext && !chapterId;
    const showLessonSelector = !lockToContext && !lessonId;

    // Logic for conditional fields
    const showAuthor = ['book', 'article', 'course', 'document', 'podcast'].includes(formData.type);
    const showDuration = ['video', 'youtube_video', 'podcast', 'course', 'game'].includes(formData.type);
    const isDocument = formData.type === 'document';


    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="font-mono text-terminal-cyan">
                        {initialData ? 'EDIT RESOURCE' : 'ADD RESOURCE'}
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        {volumeId || chapterId || lessonId ? (
                            <span className="text-terminal-green">
                                Will be assigned to current location automatically
                            </span>
                        ) : (
                            'Add an external learning resource'
                        )}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Curriculum Location - only show selectors for fields not pre-set */}
                    {(showVolumeSelector || showChapterSelector || showLessonSelector) && (
                        <div className="grid gap-4 sm:grid-cols-3">
                            {showVolumeSelector && (
                                <div className="space-y-2">
                                    <Label className="font-mono text-xs">Volume</Label>
                                    <Select
                                        value={selectedVolumeId || 'global'}
                                        onValueChange={(v) => {
                                            setSelectedVolumeId(v === 'global' ? '' : v);
                                            setSelectedChapterId('');
                                            setSelectedLessonId('');
                                        }}
                                    >
                                        <SelectTrigger className="font-mono text-sm">
                                            <SelectValue placeholder="Global resource..." />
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
                            )}
                            {showChapterSelector && selectedVolumeId && (
                                <div className="space-y-2">
                                    <Label className="font-mono text-xs">Chapter</Label>
                                    <Select
                                        value={selectedChapterId || 'none'}
                                        onValueChange={(v) => {
                                            setSelectedChapterId(v === 'none' ? '' : v);
                                            setSelectedLessonId('');
                                        }}
                                        disabled={!selectedVolumeId}
                                    >
                                        <SelectTrigger className="font-mono text-sm">
                                            <SelectValue placeholder="Select chapter..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">Volume level only</SelectItem>
                                            {chapters.map((ch) => (
                                                <SelectItem key={ch.id} value={ch.id}>
                                                    Ch {ch.chapterNumber}: {ch.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            {showLessonSelector && selectedChapterId && (
                                <div className="space-y-2">
                                    <Label className="font-mono text-xs">Lesson</Label>
                                    <Select
                                        value={selectedLessonId || 'none'}
                                        onValueChange={(v) => setSelectedLessonId(v === 'none' ? '' : v)}
                                        disabled={!selectedChapterId}
                                    >
                                        <SelectTrigger className="font-mono text-sm">
                                            <SelectValue placeholder="Select lesson..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">Chapter level only</SelectItem>
                                            {lessons.map((lesson) => (
                                                <SelectItem key={lesson.id} value={lesson.id}>
                                                    L{lesson.lessonNumber}: {lesson.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Title *</Label>
                        <Input
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="Resource title"
                            className="font-mono text-sm"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="font-mono text-xs">{isDocument ? 'Document Link / URL *' : 'URL *'}</Label>
                        <Input
                            value={formData.url}
                            onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                            placeholder={isDocument ? "Link to PDF or document..." : "https://..."}
                            className="font-mono text-sm"
                        />
                        {formData.type === 'youtube_video' && formData.url && (
                            (() => {
                                const youtubeId = formData.url.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([^#&?]*)/)?.[1];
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

                    <Separator />

                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Description</Label>
                        <Textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Brief description of this resource"
                            className="min-h-[60px] resize-none font-mono text-sm"
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Type *</Label>
                            <Select
                                value={formData.type}
                                onValueChange={(v) => setFormData({ ...formData, type: v as ResourceType })}
                            >
                                <SelectTrigger className="font-mono text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(resourceTypeIcons).map(([type, icon]) => (
                                        <SelectItem key={type} value={type}>
                                            <span className="flex items-center gap-2">
                                                <span className={resourceTypeColors[type as ResourceType]}>
                                                    {icon}
                                                </span>
                                                {type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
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
                                onValueChange={(v) => setFormData({ ...formData, cefrLevel: v as CEFRLevel })}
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

                    {(showAuthor || showDuration) && (
                        <>
                            <Separator />
                            <div className="grid gap-4 sm:grid-cols-2">
                                {showAuthor && (
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Author / Creator</Label>
                                        <Input
                                            value={formData.author || ''}
                                            onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                                            placeholder="e.g. James Clear"
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                )}
                                {showDuration && (
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Duration</Label>
                                        <Input
                                            value={formData.duration || ''}
                                            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                            placeholder="e.g. 15 min"
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    <Separator />

                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Thumbnail URL</Label>
                        <Input
                            value={formData.thumbnailUrl || ''}
                            onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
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
                        />
                        {suggestedTags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                                <span className="font-mono text-xs text-muted-foreground">Existing:</span>
                                {suggestedTags.map(tag => (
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

                    <Separator />

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={formData.isFree}
                                onChange={(e) => setFormData({ ...formData, isFree: e.target.checked })}
                                className="h-4 w-4 rounded border-border"
                            />
                            <Label className="font-mono text-xs">Free Resource</Label>
                        </div>
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={formData.isPremium}
                                onChange={(e) => setFormData({ ...formData, isPremium: e.target.checked })}
                                className="h-4 w-4 rounded border-border"
                            />
                            <Label className="font-mono text-xs">Premium/Recommended</Label>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Status</Label>
                            <Select
                                value={formData.status || 'draft'}
                                onValueChange={(v) => setFormData({ ...formData, status: v as 'draft' | 'published' | 'archived' })}
                            >
                                <SelectTrigger className="font-mono text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="published">Published</SelectItem>
                                    <SelectItem value="archived">Archived</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Order</Label>
                            <Input
                                type="number"
                                value={formData.order || 0}
                                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                                className="font-mono text-sm"
                            />
                        </div>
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
                        {saving ? 'Saving...' : 'Save Resource'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
