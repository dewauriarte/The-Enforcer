'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { X, Plus } from 'lucide-react';
import type { Volume, Chapter, Lesson, CEFRLevel, SessionMode, ContentStatus } from '@/types';

// ============================================
// VOLUME EDITOR
// ============================================

interface VolumeEditorProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (volume: Omit<Volume, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Promise<void>;
    initialData?: Partial<Volume>;
}

const cefrLevels: CEFRLevel[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function VolumeEditor({ open, onOpenChange, onSave, initialData }: VolumeEditorProps) {
    const [saving, setSaving] = useState(false);
    const [volumeNumber, setVolumeNumber] = useState(initialData?.volumeNumber ?? 0);
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [cefrLevelStart, setCefrLevelStart] = useState<CEFRLevel>(
        initialData?.cefrLevelStart || 'A0'
    );
    const [cefrLevelEnd, setCefrLevelEnd] = useState<CEFRLevel>(initialData?.cefrLevelEnd || 'A1');
    const [estimatedWeeks, setEstimatedWeeks] = useState(initialData?.estimatedWeeks || 8);
    const [estimatedHoursPerDay, setEstimatedHoursPerDay] = useState(
        initialData?.estimatedHoursPerDay || 2
    );
    const [objectives, setObjectives] = useState<string[]>(initialData?.objectives || ['']);
    const [status, setStatus] = useState<ContentStatus>(initialData?.status || 'draft');

    // Reset state when initialData changes
    useEffect(() => {
        setVolumeNumber(initialData?.volumeNumber ?? 0);
        setTitle(initialData?.title || '');
        setDescription(initialData?.description || '');
        setCefrLevelStart(initialData?.cefrLevelStart || 'A0');
        setCefrLevelEnd(initialData?.cefrLevelEnd || 'A1');
        setEstimatedWeeks(initialData?.estimatedWeeks || 8);
        setEstimatedHoursPerDay(initialData?.estimatedHoursPerDay || 2);
        setObjectives(initialData?.objectives?.length ? initialData.objectives : ['']);
        setStatus(initialData?.status || 'draft');
    }, [initialData]);

    const addObjective = () => setObjectives([...objectives, '']);
    const removeObjective = (index: number) => {
        if (objectives.length > 1) {
            setObjectives(objectives.filter((_, i) => i !== index));
        }
    };
    const updateObjective = (index: number, value: string) => {
        const newObjectives = [...objectives];
        newObjectives[index] = value;
        setObjectives(newObjectives);
    };

    const handleSave = async () => {
        if (!title.trim()) return;
        setSaving(true);
        try {
            await onSave({
                volumeNumber,
                title: title.trim(),
                description: description.trim(),
                cefrLevelStart,
                cefrLevelEnd,
                estimatedWeeks,
                estimatedHoursPerDay,
                objectives: objectives.filter((o) => o.trim()),
                status,
                order: volumeNumber,
            });
            onOpenChange(false);
        } catch (error) {
            console.error('Error saving volume:', error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="font-mono text-terminal-cyan">
                        {initialData?.id ? 'EDIT VOLUME' : 'CREATE VOLUME'}
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Configure volume settings and learning objectives
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="max-h-[60vh] pr-4">
                    <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Volume Number</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    max={6}
                                    value={volumeNumber}
                                    onChange={(e) => setVolumeNumber(parseInt(e.target.value))}
                                    className="font-mono text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Status</Label>
                                <Select
                                    value={status}
                                    onValueChange={(v) => setStatus(v as ContentStatus)}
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
                        </div>

                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Title</Label>
                            <Input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g., Bootcamp de Supervivencia"
                                className="font-mono text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Description</Label>
                            <Textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Volume description..."
                                className="min-h-[80px] resize-none font-mono text-sm"
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">CEFR Level Start</Label>
                                <Select
                                    value={cefrLevelStart}
                                    onValueChange={(v) => setCefrLevelStart(v as CEFRLevel)}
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
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">CEFR Level End</Label>
                                <Select
                                    value={cefrLevelEnd}
                                    onValueChange={(v) => setCefrLevelEnd(v as CEFRLevel)}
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

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Estimated Weeks</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={estimatedWeeks}
                                    onChange={(e) => setEstimatedWeeks(parseInt(e.target.value))}
                                    className="font-mono text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Hours Per Day</Label>
                                <Input
                                    type="number"
                                    min={0.5}
                                    step={0.5}
                                    value={estimatedHoursPerDay}
                                    onChange={(e) =>
                                        setEstimatedHoursPerDay(parseFloat(e.target.value))
                                    }
                                    className="font-mono text-sm"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="font-mono text-xs">Learning Objectives</Label>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={addObjective}
                                    className="font-mono text-xs"
                                >
                                    <Plus className="mr-1 h-3 w-3" />
                                    Add
                                </Button>
                            </div>
                            {objectives.map((obj, index) => (
                                <div key={index} className="flex gap-2">
                                    <Input
                                        value={obj}
                                        onChange={(e) => updateObjective(index, e.target.value)}
                                        placeholder={`Objective ${index + 1}`}
                                        className="font-mono text-sm"
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removeObjective(index)}
                                        disabled={objectives.length <= 1}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                </ScrollArea>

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
                        disabled={saving || !title.trim()}
                        className="font-mono text-xs"
                    >
                        {saving ? 'Saving...' : 'Save Volume'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// ============================================
// CHAPTER EDITOR
// ============================================

interface ChapterEditorProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (chapter: Omit<Chapter, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Promise<void>;
    initialData?: Partial<Chapter>;
    volumeId: string;
}

export function ChapterEditor({
    open,
    onOpenChange,
    onSave,
    initialData,
    volumeId,
}: ChapterEditorProps) {
    const [saving, setSaving] = useState(false);
    const [chapterNumber, setChapterNumber] = useState(initialData?.chapterNumber ?? 1);
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [estimatedMinutes, setEstimatedMinutes] = useState(initialData?.estimatedMinutes || 60);
    const [objectives, setObjectives] = useState<string[]>(initialData?.objectives || ['']);
    const [status, setStatus] = useState<ContentStatus>(initialData?.status || 'draft');

    // Reset state when initialData changes
    useEffect(() => {
        setChapterNumber(initialData?.chapterNumber ?? 1);
        setTitle(initialData?.title || '');
        setDescription(initialData?.description || '');
        setEstimatedMinutes(initialData?.estimatedMinutes || 60);
        setObjectives(initialData?.objectives?.length ? initialData.objectives : ['']);
        setStatus(initialData?.status || 'draft');
    }, [initialData]);

    const addObjective = () => setObjectives([...objectives, '']);
    const removeObjective = (index: number) => {
        if (objectives.length > 1) {
            setObjectives(objectives.filter((_, i) => i !== index));
        }
    };
    const updateObjective = (index: number, value: string) => {
        const newObjectives = [...objectives];
        newObjectives[index] = value;
        setObjectives(newObjectives);
    };

    const handleSave = async () => {
        if (!title.trim()) return;
        setSaving(true);
        try {
            await onSave({
                volumeId,
                chapterNumber,
                title: title.trim(),
                description: description.trim(),
                contentPages: initialData?.contentPages || [],
                estimatedMinutes,
                objectives: objectives.filter((o) => o.trim()),
                status,
                order: chapterNumber,
            });
            onOpenChange(false);
        } catch (error) {
            console.error('Error saving chapter:', error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle className="font-mono text-terminal-cyan">
                        {initialData?.id ? 'EDIT CHAPTER' : 'CREATE CHAPTER'}
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Configure chapter content and settings
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="max-h-[60vh] pr-4">
                    <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Chapter Number</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={chapterNumber}
                                    onChange={(e) => setChapterNumber(parseInt(e.target.value))}
                                    className="font-mono text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Duration (min)</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={estimatedMinutes}
                                    onChange={(e) => setEstimatedMinutes(parseInt(e.target.value))}
                                    className="font-mono text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Status</Label>
                                <Select
                                    value={status}
                                    onValueChange={(v) => setStatus(v as ContentStatus)}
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
                        </div>

                        <Separator />

                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Title</Label>
                            <Input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Chapter title..."
                                className="font-mono text-sm"
                            />
                        </div>

                        <Separator />

                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Description</Label>
                            <Textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Chapter description..."
                                className="min-h-[60px] resize-none font-mono text-sm"
                            />
                        </div>

                        <Separator />

                        <Card className="border-muted">
                            <CardHeader className="pb-2">
                                <CardTitle className="font-mono text-xs text-muted-foreground">
                                    CONTENT PAGES
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="font-mono text-xs text-muted-foreground">
                                    Content pages can be added from the full chapter editor page after saving.
                                </p>
                                <Badge variant="outline" className="font-mono text-xs mt-2">
                                    Pages: {initialData?.contentPages?.length || 0}
                                </Badge>
                            </CardContent>
                        </Card>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="font-mono text-xs">Learning Objectives</Label>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={addObjective}
                                    className="font-mono text-xs"
                                >
                                    <Plus className="mr-1 h-3 w-3" />
                                    Add
                                </Button>
                            </div>
                            {objectives.map((obj, index) => (
                                <div key={index} className="flex gap-2">
                                    <Input
                                        value={obj}
                                        onChange={(e) => updateObjective(index, e.target.value)}
                                        placeholder={`Objective ${index + 1}`}
                                        className="font-mono text-sm"
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removeObjective(index)}
                                        disabled={objectives.length <= 1}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                </ScrollArea>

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
                        disabled={saving || !title.trim()}
                        className="font-mono text-xs"
                    >
                        {saving ? 'Saving...' : 'Save Chapter'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// ============================================
// LESSON EDITOR
// ============================================

interface LessonEditorProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (lesson: Omit<Lesson, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Promise<void>;
    initialData?: Partial<Lesson>;
    volumeId: string;
    chapterId: string;
}

const sessionModes: { value: SessionMode; label: string; color: string }[] = [
    { value: 'ACQUIRE', label: 'ACQUIRE', color: 'text-blue-400' },
    { value: 'FORGE', label: 'FORGE', color: 'text-yellow-400' },
    { value: 'PERFORM', label: 'PERFORM', color: 'text-terminal-red' },
];

export function LessonEditor({
    open,
    onOpenChange,
    onSave,
    initialData,
    volumeId,
    chapterId,
}: LessonEditorProps) {
    const [saving, setSaving] = useState(false);
    const [lessonNumber, setLessonNumber] = useState(initialData?.lessonNumber ?? 1);
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [mode, setMode] = useState<SessionMode>(initialData?.mode || 'ACQUIRE');
    const [estimatedMinutes, setEstimatedMinutes] = useState(initialData?.estimatedMinutes || 30);
    const [status, setStatus] = useState<ContentStatus>(initialData?.status || 'draft');

    // Reset state when initialData changes
    useEffect(() => {
        setLessonNumber(initialData?.lessonNumber ?? 1);
        setTitle(initialData?.title || '');
        setDescription(initialData?.description || '');
        setMode(initialData?.mode || 'ACQUIRE');
        setEstimatedMinutes(initialData?.estimatedMinutes || 30);
        setStatus(initialData?.status || 'draft');
    }, [initialData]);

    const handleSave = async () => {
        if (!title.trim()) return;
        setSaving(true);
        try {
            await onSave({
                volumeId,
                chapterId,
                lessonNumber,
                title: title.trim(),
                description: description.trim(),
                contentPages: initialData?.contentPages || [],
                mode,
                estimatedMinutes,
                status,
                order: lessonNumber,
                resources: [],
                drills: [],
                quizzes: [],
            });
            onOpenChange(false);
        } catch (error) {
            console.error('Error saving lesson:', error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle className="font-mono text-terminal-cyan">
                        {initialData?.id ? 'EDIT LESSON' : 'CREATE LESSON'}
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Configure lesson content and mode
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="max-h-[60vh] pr-4">
                    <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-4">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Lesson #</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={lessonNumber}
                                    onChange={(e) => setLessonNumber(parseInt(e.target.value))}
                                    className="font-mono text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Mode</Label>
                                <Select value={mode} onValueChange={(v) => setMode(v as SessionMode)}>
                                    <SelectTrigger className="font-mono text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {sessionModes.map((m) => (
                                            <SelectItem key={m.value} value={m.value}>
                                                <span className={m.color}>{m.label}</span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Duration</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={estimatedMinutes}
                                    onChange={(e) => setEstimatedMinutes(parseInt(e.target.value))}
                                    className="font-mono text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Status</Label>
                                <Select
                                    value={status}
                                    onValueChange={(v) => setStatus(v as ContentStatus)}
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
                        </div>

                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Title</Label>
                            <Input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Lesson title..."
                                className="font-mono text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Description</Label>
                            <Textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Lesson description..."
                                className="min-h-[60px] resize-none font-mono text-sm"
                            />
                        </div>

                        <Card className="border-muted">
                            <CardHeader className="pb-2">
                                <CardTitle className="font-mono text-xs text-muted-foreground">
                                    CONTENT PAGES
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="font-mono text-xs text-muted-foreground">
                                    Content pages can be added from the full lesson editor page after saving.
                                </p>
                                <Badge variant="outline" className="font-mono text-xs mt-2">
                                    Pages: {initialData?.contentPages?.length || 0}
                                </Badge>
                            </CardContent>
                        </Card>

                        <Card className="border-muted">
                            <CardHeader className="pb-2">
                                <CardTitle className="font-mono text-xs text-muted-foreground">
                                    LINKED CONTENT
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <p className="font-mono text-xs text-muted-foreground">
                                    After saving, you can link drills, quizzes, and resources from
                                    the curriculum page.
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant="outline" className="font-mono text-xs">
                                        Drills: {initialData?.drills?.length || 0}
                                    </Badge>
                                    <Badge variant="outline" className="font-mono text-xs">
                                        Quizzes: {initialData?.quizzes?.length || 0}
                                    </Badge>
                                    <Badge variant="outline" className="font-mono text-xs">
                                        Resources: {initialData?.resources?.length || 0}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </ScrollArea>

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
                        disabled={saving || !title.trim()}
                        className="font-mono text-xs"
                    >
                        {saving ? 'Saving...' : 'Save Lesson'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
