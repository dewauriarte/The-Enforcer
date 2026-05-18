'use client';

import { useState, useEffect } from 'react';
import { Loader2, Mic, Keyboard } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { getVolumes, getChapters, getLessons } from '@/lib/firebase/admin';
import type { PerformTask, PerformTaskType, CEFRLevel, Volume, Chapter, Lesson, ContentStatus } from '@/types';

interface PerformTaskCreatorProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (task: Omit<PerformTask, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Promise<void>;
    initialData?: Partial<PerformTask>;
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
}

const taskTypes: { value: PerformTaskType; label: string; description: string; icon: React.ReactNode }[] = [
    {
        value: 'speaking',
        label: 'SPEAKING TASK',
        description: 'Respuesta oral cronometrada con transcripción y análisis IA.',
        icon: <Mic className="h-5 w-5" />
    },
    {
        value: 'writing',
        label: 'WRITING TASK',
        description: 'Escritura cronometrada con corrección exhaustiva.',
        icon: <Keyboard className="h-5 w-5" />
    },
];

const cefrLevels: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const topicOptions = [
    'Self Introduction',
    'Daily Routine',
    'Travel & Vacations',
    'Work & Career',
    'Family & Relationships',
    'Hobbies & Interests',
    'Food & Dining',
    'Technology',
    'Environment',
    'Health & Fitness',
    'Education',
    'Current Events',
    'Opinion & Debate',
    'Problem Solving',
    'Storytelling',
    'Formal Letter',
    'Informal Email',
    'Blog Post',
    'Essay',
    'Report',
];

export function PerformTaskCreator({
    open,
    onOpenChange,
    onSave,
    initialData,
    volumeId,
    chapterId,
    lessonId,
}: PerformTaskCreatorProps) {
    const [saving, setSaving] = useState(false);

    // Task fields
    const [taskType, setTaskType] = useState<PerformTaskType>(initialData?.type || 'speaking');
    const [title, setTitle] = useState(initialData?.title || '');
    const [prompt, setPrompt] = useState(initialData?.prompt || '');
    const [instructions, setInstructions] = useState(initialData?.instructions || '');
    const [cefrLevel, setCefrLevel] = useState<CEFRLevel>(initialData?.cefrLevel || 'A2');
    const [timeLimit, setTimeLimit] = useState(initialData?.timeLimit || 60);
    const [minWords, setMinWords] = useState(initialData?.minWords);
    const [maxWords, setMaxWords] = useState(initialData?.maxWords);
    const [targetWpm, setTargetWpm] = useState(initialData?.targetWpm);
    const [topic, setTopic] = useState(initialData?.topic || '');
    const [difficulty, setDifficulty] = useState<1 | 2 | 3 | 4 | 5>(initialData?.difficulty || 2);
    const [rubric, setRubric] = useState<string[]>(initialData?.rubric || []);
    const [rubricInput, setRubricInput] = useState('');

    // Curriculum linking
    const [volumes, setVolumes] = useState<Volume[]>([]);
    const [allChapters, setAllChapters] = useState<Chapter[]>([]);
    const [allLessons, setAllLessons] = useState<Lesson[]>([]);
    const [selectedVolumeId, setSelectedVolumeId] = useState<string>(initialData?.volumeId || volumeId || '');
    const [selectedChapterId, setSelectedChapterId] = useState<string>(initialData?.chapterId || chapterId || '');
    const [selectedLessonId, setSelectedLessonId] = useState<string>(initialData?.lessonId || lessonId || '');

    const chapters = selectedVolumeId
        ? allChapters.filter(c => c.volumeId === selectedVolumeId)
        : [];
    const lessons = selectedChapterId
        ? allLessons.filter(l => l.chapterId === selectedChapterId)
        : [];

    // Reset state when dialog opens
    useEffect(() => {
        if (open) {
            setTaskType(initialData?.type || 'speaking');
            setTitle(initialData?.title || '');
            setPrompt(initialData?.prompt || '');
            setInstructions(initialData?.instructions || '');
            setCefrLevel(initialData?.cefrLevel || 'A2');
            setTimeLimit(initialData?.timeLimit || 60);
            setMinWords(initialData?.minWords);
            setMaxWords(initialData?.maxWords);
            setTargetWpm(initialData?.targetWpm);
            setTopic(initialData?.topic || '');
            setDifficulty(initialData?.difficulty || 2);
            setRubric(initialData?.rubric || []);
            setSelectedVolumeId(initialData?.volumeId || volumeId || '');
            setSelectedChapterId(initialData?.chapterId || chapterId || '');
            setSelectedLessonId(initialData?.lessonId || lessonId || '');
        }
    }, [open, initialData, volumeId, chapterId, lessonId]);

    // Load curriculum structure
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

    const handleVolumeChange = (volId: string) => {
        setSelectedVolumeId(volId);
        setSelectedChapterId('');
        setSelectedLessonId('');
    };

    const handleChapterChange = (chapId: string) => {
        setSelectedChapterId(chapId);
        setSelectedLessonId('');
    };

    const addRubricItem = () => {
        if (rubricInput.trim()) {
            setRubric([...rubric, rubricInput.trim()]);
            setRubricInput('');
        }
    };

    const removeRubricItem = (index: number) => {
        setRubric(rubric.filter((_, i) => i !== index));
    };

    const handleSave = async () => {
        if (!title.trim() || !prompt.trim()) return;

        setSaving(true);
        try {
            await onSave({
                type: taskType,
                title: title.trim(),
                prompt: prompt.trim(),
                instructions: instructions.trim() || undefined,
                cefrLevel,
                timeLimit,
                minWords: taskType === 'writing' ? minWords : undefined,
                maxWords: taskType === 'writing' ? maxWords : undefined,
                targetWpm: taskType === 'speaking' ? targetWpm : undefined,
                topic: topic || undefined,
                difficulty,
                rubric: rubric.length > 0 ? rubric : undefined,
                volumeId: selectedVolumeId || undefined,
                chapterId: selectedChapterId || undefined,
                lessonId: selectedLessonId || undefined,
                status: (initialData as any)?.status || 'draft' as ContentStatus,
                order: (initialData as any)?.order || 0,
            });
            onOpenChange(false);
        } catch (error) {
            console.error('Error saving task:', error);
        } finally {
            setSaving(false);
        }
    };

    const selectedTypeInfo = taskTypes.find(t => t.value === taskType);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-3xl overflow-hidden">
                <DialogHeader>
                    <DialogTitle className="font-mono text-terminal-red flex items-center gap-2">
                        {selectedTypeInfo?.icon}
                        {initialData?.id ? 'EDIT PERFORM TASK' : 'CREATE PERFORM TASK'}
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Build speaking or writing tasks for production under pressure
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="max-h-[60vh] pr-4">
                    <div className="space-y-6">
                        {/* Task Type Selection */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="font-mono text-sm text-terminal-red">
                                    TASK TYPE
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-4">
                                    {taskTypes.map((type) => (
                                        <button
                                            key={type.value}
                                            onClick={() => setTaskType(type.value)}
                                            className={`p-4 border rounded-lg text-left transition-all ${taskType === type.value
                                                    ? 'border-terminal-red bg-terminal-red/10'
                                                    : 'border-zinc-700 hover:border-terminal-red/50'
                                                }`}
                                        >
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className={taskType === type.value ? 'text-terminal-red' : 'text-zinc-400'}>
                                                    {type.icon}
                                                </span>
                                                <span className={`font-mono font-bold ${taskType === type.value ? 'text-terminal-red' : 'text-white'}`}>
                                                    {type.label}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {type.description}
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Task Details */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="font-mono text-sm">TASK DETAILS</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">
                                            Title <span className="text-terminal-red">*</span>
                                        </Label>
                                        <Input
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            placeholder="e.g., Self Introduction"
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Topic Category</Label>
                                        <Select value={topic} onValueChange={setTopic}>
                                            <SelectTrigger className="font-mono text-sm">
                                                <SelectValue placeholder="Select topic..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {topicOptions.map((t) => (
                                                    <SelectItem key={t} value={t}>{t}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="font-mono text-xs">
                                        Prompt/Task <span className="text-terminal-red">*</span>
                                    </Label>
                                    <Textarea
                                        value={prompt}
                                        onChange={(e) => setPrompt(e.target.value)}
                                        placeholder="Write the task prompt the student will see..."
                                        className="font-mono text-sm min-h-[100px]"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label className="font-mono text-xs">Additional Instructions (optional)</Label>
                                    <Textarea
                                        value={instructions}
                                        onChange={(e) => setInstructions(e.target.value)}
                                        placeholder="Any additional guidance for the student..."
                                        className="font-mono text-sm"
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Assessment Settings */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="font-mono text-sm">ASSESSMENT SETTINGS</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 sm:grid-cols-3">
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">CEFR Level</Label>
                                        <Select value={cefrLevel} onValueChange={(v) => setCefrLevel(v as CEFRLevel)}>
                                            <SelectTrigger className="font-mono text-sm">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {cefrLevels.map((level) => (
                                                    <SelectItem key={level} value={level}>{level}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Time Limit (seconds)</Label>
                                        <Input
                                            type="number"
                                            value={timeLimit}
                                            onChange={(e) => setTimeLimit(parseInt(e.target.value) || 60)}
                                            min={30}
                                            max={600}
                                            className="font-mono text-sm"
                                        />
                                        <p className="text-[10px] text-muted-foreground">
                                            {Math.floor(timeLimit / 60)}m {timeLimit % 60}s
                                        </p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Difficulty (1-5)</Label>
                                        <div className="flex items-center gap-2">
                                            <Slider
                                                value={[difficulty]}
                                                onValueChange={(v) => setDifficulty(v[0] as 1 | 2 | 3 | 4 | 5)}
                                                min={1}
                                                max={5}
                                                step={1}
                                                className="flex-1"
                                            />
                                            <span className="font-mono text-sm w-6 text-center">{difficulty}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Type-specific settings */}
                                {taskType === 'writing' && (
                                    <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-zinc-800">
                                        <div className="space-y-2">
                                            <Label className="font-mono text-xs">Minimum Words</Label>
                                            <Input
                                                type="number"
                                                value={minWords || ''}
                                                onChange={(e) => setMinWords(parseInt(e.target.value) || undefined)}
                                                placeholder="e.g., 100"
                                                className="font-mono text-sm"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="font-mono text-xs">Maximum Words</Label>
                                            <Input
                                                type="number"
                                                value={maxWords || ''}
                                                onChange={(e) => setMaxWords(parseInt(e.target.value) || undefined)}
                                                placeholder="e.g., 250"
                                                className="font-mono text-sm"
                                            />
                                        </div>
                                    </div>
                                )}

                                {taskType === 'speaking' && (
                                    <div className="pt-2 border-t border-zinc-800">
                                        <div className="space-y-2">
                                            <Label className="font-mono text-xs">Target WPM (Words Per Minute)</Label>
                                            <Input
                                                type="number"
                                                value={targetWpm || ''}
                                                onChange={(e) => setTargetWpm(parseInt(e.target.value) || undefined)}
                                                placeholder="e.g., 120"
                                                className="font-mono text-sm max-w-[200px]"
                                            />
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Curriculum Location */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="font-mono text-sm">CURRICULUM LOCATION (optional)</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 sm:grid-cols-3">
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Volume</Label>
                                        <Select value={selectedVolumeId} onValueChange={handleVolumeChange}>
                                            <SelectTrigger className="font-mono text-sm">
                                                <SelectValue placeholder="Select volume..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {volumes.map((vol) => (
                                                    <SelectItem key={vol.id} value={vol.id}>
                                                        Vol {vol.volumeNumber}: {vol.title}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Chapter</Label>
                                        <Select
                                            value={selectedChapterId}
                                            onValueChange={handleChapterChange}
                                            disabled={!selectedVolumeId}
                                        >
                                            <SelectTrigger className="font-mono text-sm">
                                                <SelectValue placeholder="Select chapter..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {chapters.map((ch) => (
                                                    <SelectItem key={ch.id} value={ch.id}>
                                                        Ch {ch.chapterNumber}: {ch.title}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Lesson</Label>
                                        <Select
                                            value={selectedLessonId}
                                            onValueChange={setSelectedLessonId}
                                            disabled={!selectedChapterId}
                                        >
                                            <SelectTrigger className="font-mono text-sm">
                                                <SelectValue placeholder="Select lesson..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {lessons.map((lesson) => (
                                                    <SelectItem key={lesson.id} value={lesson.id}>
                                                        L{lesson.lessonNumber}: {lesson.title}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </ScrollArea>

                <DialogFooter className="gap-2">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="font-mono border-zinc-700"
                    >
                        CANCEL
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={saving || !title.trim() || !prompt.trim()}
                        className="font-mono bg-terminal-red text-white hover:bg-terminal-red/80"
                    >
                        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {initialData?.id ? 'UPDATE TASK' : 'CREATE TASK'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
