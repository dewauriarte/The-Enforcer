'use client';

import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { getVolumes, getChapters, getLessons } from '@/lib/firebase/admin';
import { QuestionEditor } from '@/components/admin/quiz-builder/question-editor';
import type { Quiz, QuizQuestion, QuestionType, QuizType, Volume, Chapter, Lesson, ContentStatus } from '@/types';
import { QUIZ_TYPE_OPTIONS, estimateQuizSeconds, normalizeQuizType, suggestDefaultQuestionTimeSeconds } from '@/components/admin/shared';

interface QuizBuilderProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (quiz: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Promise<void>;
    initialData?: Partial<Quiz>;
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    lockCurriculumLocation?: boolean;
}

const contentStatusOptions: { value: ContentStatus; label: string }[] = [
    { value: 'draft', label: 'Draft' },
    { value: 'published', label: 'Published' },
    { value: 'archived', label: 'Archived' },
];

const emptyQuestion: Omit<QuizQuestion, 'id'> = {
    type: 'multiple_choice',
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: '',
    points: 1,
    difficulty: 1,
};

export function QuizBuilder({
    open,
    onOpenChange,
    onSave,
    initialData,
    volumeId,
    chapterId,
    lessonId,
    lockCurriculumLocation,
}: QuizBuilderProps) {
    const [saving, setSaving] = useState(false);
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [quizType, setQuizType] = useState<QuizType>(normalizeQuizType(initialData?.type, 'fixed'));
    const [status, setStatus] = useState<ContentStatus>((initialData?.status as ContentStatus) || 'draft');
    const [maxAttempts, setMaxAttempts] = useState<number | undefined>(initialData?.maxAttempts);
    const [passingScore, setPassingScore] = useState(initialData?.passingScore || 70);
    const [shuffleQuestions, setShuffleQuestions] = useState(initialData?.shuffleQuestions ?? true);
    const [shuffleOptions, setShuffleOptions] = useState(initialData?.shuffleOptions ?? true);
    const [showFeedback, setShowFeedback] = useState(initialData?.showFeedback ?? true);
    // Gamification settings (Kahoot-style)
    const [defaultQuestionTime, setDefaultQuestionTime] = useState<number | undefined>(initialData?.defaultQuestionTime);
    const [defaultTimeTouched, setDefaultTimeTouched] = useState(false);
    const [showLeaderboard, setShowLeaderboard] = useState(initialData?.showLeaderboard ?? false);
    const [streakBonusEnabled, setStreakBonusEnabled] = useState(initialData?.streakBonusEnabled ?? false);
    const [speedBonusEnabled, setSpeedBonusEnabled] = useState(initialData?.speedBonusEnabled ?? false);
    const [liveMode, setLiveMode] = useState(initialData?.liveMode ?? false);
    const [questions, setQuestions] = useState<QuizQuestion[]>(
        initialData?.questions || [{ ...emptyQuestion, id: crypto.randomUUID() }]
    );
    const [expandedQuestion, setExpandedQuestion] = useState<string | null>(
        questions[0]?.id || null
    );
    const [expandedOptionImages, setExpandedOptionImages] = useState<Record<string, boolean>>({});

    // Curriculum linking state
    const [volumes, setVolumes] = useState<Volume[]>([]);
    const [allChapters, setAllChapters] = useState<Chapter[]>([]);
    const [allLessons, setAllLessons] = useState<Lesson[]>([]);
    const [selectedVolumeId, setSelectedVolumeId] = useState<string>(initialData?.volumeId || volumeId || '');
    const [selectedChapterId, setSelectedChapterId] = useState<string>(initialData?.chapterId || chapterId || '');
    const [selectedLessonId, setSelectedLessonId] = useState<string>(initialData?.lessonId || '');
    const lockToContext = !!lockCurriculumLocation && !!(volumeId || chapterId || lessonId);

    // Derived state for filtering
    const chapters = selectedVolumeId
        ? allChapters.filter(c => c.volumeId === selectedVolumeId)
        : [];

    const lessons = selectedChapterId
        ? allLessons.filter(l => l.chapterId === selectedChapterId)
        : [];

    // Reset form state when dialog opens or initialData changes
    useEffect(() => {
        if (open) {
            setTitle(initialData?.title || '');
            setDescription(initialData?.description || '');
            setQuizType(normalizeQuizType(initialData?.type, 'fixed'));
            setStatus((initialData?.status as ContentStatus) || 'draft');
            setMaxAttempts(initialData?.maxAttempts);
            setPassingScore(initialData?.passingScore || 70);
            setShuffleQuestions(initialData?.shuffleQuestions ?? true);
            setShuffleOptions(initialData?.shuffleOptions ?? true);
            setShowFeedback(initialData?.showFeedback ?? true);
            // Gamification settings
            setDefaultQuestionTime(initialData?.defaultQuestionTime);
            setDefaultTimeTouched(false);
            setShowLeaderboard(initialData?.showLeaderboard ?? false);
            setStreakBonusEnabled(initialData?.streakBonusEnabled ?? false);
            setSpeedBonusEnabled(initialData?.speedBonusEnabled ?? false);
            setLiveMode(initialData?.liveMode ?? false);
            const initialQuestions = (initialData?.questions || [{ ...emptyQuestion, id: crypto.randomUUID() }]).map((q) => {
                if (q.type === 'true_false') {
                    const raw = String(q.correctAnswer ?? 'True').trim().toLowerCase();
                    return { ...q, correctAnswer: raw === 'false' ? 'False' : 'True' };
                }
                if (q.type === 'poll') {
                    return { ...q, isPoll: true, correctAnswer: '', points: 0, bonusTimePoints: false };
                }
                return q;
            });
            setQuestions(initialQuestions);
            setExpandedQuestion(initialQuestions[0]?.id || null);
            setSelectedVolumeId(initialData?.volumeId || volumeId || '');
            setSelectedChapterId(initialData?.chapterId || chapterId || '');
            setSelectedLessonId(initialData?.lessonId || lessonId || '');
        }
    }, [open, initialData, volumeId, chapterId, lessonId]);

    useEffect(() => {
        if (!open) return;
        if (defaultTimeTouched) return;
        const suggested = suggestDefaultQuestionTimeSeconds(questions);
        if (!defaultQuestionTime || defaultQuestionTime <= 0) {
            setDefaultQuestionTime(suggested);
            return;
        }
        const current = defaultQuestionTime;
        const delta = Math.abs(current - suggested);
        if (delta >= 30) setDefaultQuestionTime(suggested);
    }, [open, questions, defaultQuestionTime, defaultTimeTouched]);

    // Load structure once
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

    // Clear dependent fields when parent changes
    const handleVolumeChange = (volId: string) => {
        setSelectedVolumeId(volId === 'none' ? '' : volId);
        setSelectedChapterId('');
        setSelectedLessonId('');
    };

    const handleChapterChange = (chapId: string) => {
        setSelectedChapterId(chapId === 'none' ? '' : chapId);
        setSelectedLessonId('');
    };

    const addQuestion = () => {
        const newQuestion: QuizQuestion = {
            ...emptyQuestion,
            id: crypto.randomUUID(),
            timeLimit: undefined,
            bonusTimePoints: speedBonusEnabled,
        };
        setQuestions([...questions, newQuestion]);
        setExpandedQuestion(newQuestion.id);
    };

    const removeQuestion = (id: string) => {
        setQuestions(questions.filter((q) => q.id !== id));
        if (expandedQuestion === id) {
            setExpandedQuestion(questions[0]?.id || null);
        }
    };

    const updateQuestion = (id: string, updates: Partial<QuizQuestion>) => {
        setQuestions(
            questions.map((q) => (q.id === id ? { ...q, ...updates } : q))
        );
    };

    const updateOption = (questionId: string, optionIndex: number, value: string) => {
        setQuestions(
            questions.map((q) => {
                if (q.id === questionId && q.options) {
                    const newOptions = [...q.options];
                    newOptions[optionIndex] = value;
                    return { ...q, options: newOptions };
                }
                return q;
            })
        );
    };

    const updateOptionImage = (questionId: string, optionIndex: number, url: string | undefined) => {
        setQuestions(questions.map(q => {
            if (q.id === questionId) {
                const newImages = [...(q.optionImages || Array(q.options?.length || 0).fill(''))];
                newImages[optionIndex] = url || '';
                return { ...q, optionImages: newImages };
            }
            return q;
        }));
    };

    const addOption = (questionId: string) => {
        setQuestions(
            questions.map((q) => {
                if (q.id === questionId && q.options) {
                    return {
                        ...q,
                        options: [...q.options, ''],
                        optionImages: q.optionImages ? [...q.optionImages, ''] : undefined
                    };
                }
                return q;
            })
        );
    };

    const removeOption = (questionId: string, optionIndex: number) => {
        setQuestions(
            questions.map((q) => {
                if (q.id === questionId && q.options && q.options.length > 2) {
                    const newOptions = q.options.filter((_, i) => i !== optionIndex);
                    const newImages = q.optionImages ? q.optionImages.filter((_, i) => i !== optionIndex) : undefined;
                    return { ...q, options: newOptions, optionImages: newImages };
                }
                return q;
            })
        );
    };

    const moveQuestion = (index: number, direction: 'up' | 'down') => {
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= questions.length) return;
        const newQuestions = [...questions];
        [newQuestions[index], newQuestions[newIndex]] = [
            newQuestions[newIndex],
            newQuestions[index],
        ];
        setQuestions(newQuestions);
    };

    const handleSave = async () => {
        const trimmedTitle = title.trim();
        if (!trimmedTitle) return;

        const errors: string[] = [];
        if (questions.length === 0) errors.push('Add at least one question.');

        for (const [index, q] of questions.entries()) {
            const prefix = `Q${index + 1}:`;
            if (!q.question.trim()) errors.push(`${prefix} Question text is required.`);

            const nonEmptyOptions = (q.options || []).map((o) => o.trim()).filter(Boolean);

            if (q.type === 'multiple_choice') {
                if (nonEmptyOptions.length < 2) errors.push(`${prefix} Add at least 2 options.`);
                if (!String(q.correctAnswer || '').trim()) errors.push(`${prefix} Select a correct answer.`);
                if (String(q.correctAnswer || '').trim() && !nonEmptyOptions.includes(String(q.correctAnswer))) {
                    errors.push(`${prefix} Correct answer must match one of the options.`);
                }
            }

            if (q.type === 'multiple_select') {
                if (nonEmptyOptions.length < 2) errors.push(`${prefix} Add at least 2 options.`);
                const answers = Array.isArray(q.correctAnswer) ? q.correctAnswer : [];
                if (answers.length === 0) errors.push(`${prefix} Select at least one correct option.`);
                for (const ans of answers) {
                    if (!nonEmptyOptions.includes(String(ans))) {
                        errors.push(`${prefix} Selected answer must match one of the options.`);
                        break;
                    }
                }
            }

            if (q.type === 'true_false') {
                if (q.correctAnswer !== 'True' && q.correctAnswer !== 'False') {
                    errors.push(`${prefix} Correct answer must be True or False.`);
                }
            }

            if (q.type === 'fill_blank' || q.type === 'short_answer' || q.type === 'audio_response') {
                if (!String(q.correctAnswer || '').trim()) errors.push(`${prefix} Correct answer is required.`);
            }

            if (q.type === 'matching') {
                const pairs = q.matchingPairs || [];
                if (pairs.length < 2) errors.push(`${prefix} Add at least 2 matching pairs.`);
                if (pairs.some((p) => !p.left.trim() || !p.right.trim())) {
                    errors.push(`${prefix} Matching pairs must have left and right values.`);
                }
            }

            if (q.type === 'ordering') {
                const items = (q.orderingItems || []).map((i) => i.trim()).filter(Boolean);
                if (items.length < 2) errors.push(`${prefix} Add at least 2 ordering items.`);
            }

            if (q.type === 'categorize') {
                const cats = (q.categories || []).map((c) => c.trim()).filter(Boolean);
                if (cats.length < 2) errors.push(`${prefix} Add at least 2 categories.`);
                const items = q.categoryItems || [];
                if (items.length < 1) errors.push(`${prefix} Add at least 1 item.`);
                if (items.some((it) => !it.item.trim() || !it.category.trim())) {
                    errors.push(`${prefix} Category items must have item and category.`);
                }
                if (items.some((it) => it.category.trim() && !cats.includes(it.category.trim()))) {
                    errors.push(`${prefix} Each item category must match an existing category.`);
                }
            }

            if (q.type === 'slider') {
                const min = q.sliderMin ?? 0;
                const max = q.sliderMax ?? 0;
                const step = q.sliderStep ?? 1;
                const correct = q.sliderCorrectValue;
                if (min >= max) errors.push(`${prefix} Slider min must be less than max.`);
                if (step <= 0) errors.push(`${prefix} Slider step must be greater than 0.`);
                if (typeof correct !== 'number') errors.push(`${prefix} Slider correct value is required.`);
                if (typeof correct === 'number' && (correct < min || correct > max)) {
                    errors.push(`${prefix} Slider correct value must be within min/max.`);
                }
            }

            if (q.type === 'hotspot') {
                if (!q.questionImageUrl) errors.push(`${prefix} Hotspot requires a question image.`);
                if (!q.hotspotCoordinates) errors.push(`${prefix} Hotspot target coordinates are required.`);
            }

            if (q.type === 'poll') {
                if (nonEmptyOptions.length < 2) errors.push(`${prefix} Poll requires at least 2 options.`);
            }
        }

        if (errors.length) {
            alert(errors.join('\n'));
            return;
        }

        const normalizedQuestions = questions.map((q) => {
            if (q.type === 'poll') {
                return { ...q, isPoll: true, correctAnswer: '', points: 0, bonusTimePoints: false };
            }
            if (q.type === 'true_false') {
                const raw = String(q.correctAnswer ?? 'True').trim().toLowerCase();
                return { ...q, correctAnswer: raw === 'false' ? 'False' : 'True' };
            }
            return q;
        });

        setSaving(true);
        try {
            await onSave({
                // Preserve original properties when editing
                status,
                isAIGenerated: initialData?.id ? (initialData.isAIGenerated || false) : false,
                order: initialData?.id ? (initialData.order || 0) : 0,
                // Override with edited values
                title: trimmedTitle,
                description: description.trim(),
                type: quizType,
                questions: normalizedQuestions,
                defaultQuestionTime,
                maxAttempts,
                passingScore,
                shuffleQuestions,
                shuffleOptions,
                showFeedback,
                // Gamification settings
                showLeaderboard,
                streakBonusEnabled,
                speedBonusEnabled,
                liveMode,
                volumeId: selectedVolumeId || undefined,
                chapterId: selectedChapterId || undefined,
                lessonId: selectedLessonId || undefined,
            });
            onOpenChange(false);
        } catch (error) {
            console.error('Error saving quiz:', error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-3xl w-[95vw] flex flex-col">
                <DialogHeader className="flex-shrink-0">
                    <DialogTitle className="font-mono text-terminal-cyan">
                        {initialData?.id ? 'EDIT QUIZ' : 'CREATE QUIZ'}
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Build a quiz with multiple question types
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto pr-2" style={{ maxHeight: 'calc(90vh - 150px)' }}>
                    <div className="space-y-6">
                        {/* Curriculum Location */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="font-mono text-sm text-terminal-cyan">CURRICULUM LOCATION</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {(volumeId || chapterId || lessonId) && (
                                    <div className="bg-accent/30 p-3 rounded-lg border border-accent">
                                        <p className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                                            <span className="text-terminal-cyan">📍</span>
                                            Creating for current {lessonId ? 'lesson' : chapterId ? 'chapter' : 'volume'} context
                                        </p>
                                    </div>
                                )}
                                {!lockToContext && (
                                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
                                        {!volumeId && (
                                        <div className="space-y-2">
                                            <Label className="font-mono text-xs">
                                                Volume (optional)
                                            </Label>
                                            <Select
                                                value={selectedVolumeId || 'none'}
                                                onValueChange={handleVolumeChange}
                                            >
                                                <SelectTrigger className="font-mono text-sm w-full">
                                                    <SelectValue placeholder="Select volume..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">Global</SelectItem>
                                                    {volumes.map((vol) => (
                                                        <SelectItem key={vol.id} value={vol.id}>
                                                            Vol {vol.volumeNumber}: {vol.title}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        )}
                                        {!chapterId && (
                                        <div className="space-y-2">
                                            <Label className="font-mono text-xs">Chapter</Label>
                                            <Select
                                                value={selectedChapterId || 'none'}
                                                onValueChange={handleChapterChange}
                                                disabled={!selectedVolumeId}
                                            >
                                                <SelectTrigger className="font-mono text-sm w-full">
                                                    <SelectValue placeholder="Select chapter..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">No Chapter</SelectItem>
                                                    {chapters.map((ch) => (
                                                        <SelectItem key={ch.id} value={ch.id}>
                                                            Ch {ch.chapterNumber}: {ch.title}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        )}
                                        {!lessonId && (
                                        <div className="space-y-2">
                                            <Label className="font-mono text-xs">Lesson (optional)</Label>
                                            <Select
                                                value={selectedLessonId || 'none'}
                                                onValueChange={(v) => setSelectedLessonId(v === 'none' ? '' : v)}
                                                disabled={!selectedChapterId}
                                            >
                                                <SelectTrigger className="font-mono text-sm w-full">
                                                    <SelectValue placeholder="Select lesson..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">No Lesson</SelectItem>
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
                            </CardContent>
                        </Card>

                        {/* Quiz Settings */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="font-mono text-sm text-terminal-cyan">QUIZ SETTINGS</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Title</Label>
                                        <Input
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            placeholder="Quiz title..."
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Type</Label>
                                        <Select
                                            value={quizType}
                                            onValueChange={(v) => setQuizType(normalizeQuizType(v, 'fixed'))}
                                        >
                                            <SelectTrigger className="font-mono text-sm w-full">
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
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Status</Label>
                                        <Select value={status} onValueChange={(v) => setStatus(v as ContentStatus)}>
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

                                <Separator />

                                <div className="space-y-2">
                                    <Label className="font-mono text-xs">Description</Label>
                                    <Textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Quiz description..."
                                        className="min-h-[60px] resize-none font-mono text-sm"
                                    />
                                </div>

                                <Separator />

                                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Passing Score (%)</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            max={100}
                                            value={passingScore}
                                            onChange={(e) => setPassingScore(parseInt(e.target.value))}
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">
                                            Max Attempts (optional)
                                        </Label>
                                        <Input
                                            type="number"
                                            min={1}
                                            value={maxAttempts || ''}
                                            onChange={(e) =>
                                                setMaxAttempts(
                                                    e.target.value ? parseInt(e.target.value) : undefined
                                                )
                                            }
                                            placeholder="Unlimited"
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                </div>

                                <Separator />

                                <div className="flex flex-wrap gap-6">
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            checked={shuffleQuestions}
                                            onCheckedChange={setShuffleQuestions}
                                        />
                                        <Label className="font-mono text-xs">
                                            Shuffle Questions
                                        </Label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            checked={shuffleOptions}
                                            onCheckedChange={setShuffleOptions}
                                        />
                                        <Label className="font-mono text-xs">Shuffle Options</Label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            checked={showFeedback}
                                            onCheckedChange={setShowFeedback}
                                        />
                                        <Label className="font-mono text-xs">
                                            Show Feedback After
                                        </Label>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Gamification Settings (Kahoot-style) */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="font-mono text-sm flex items-center gap-2">
                                    🎮 GAMIFICATION SETTINGS
                                </CardTitle>
                                <p className="font-mono text-xs text-muted-foreground">
                                    Kahoot/Quizizz-style features for engagement
                                </p>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">
                                            Default Question Time (seconds)
                                        </Label>
                                        <div className="flex gap-2">
                                            <Input
                                                type="number"
                                                min={5}
                                                max={300}
                                                value={defaultQuestionTime || ''}
                                                onChange={(e) => {
                                                    setDefaultTimeTouched(true);
                                                    setDefaultQuestionTime(
                                                        e.target.value ? parseInt(e.target.value) : undefined
                                                    );
                                                }}
                                                placeholder="No limit"
                                                className="font-mono text-sm flex-1"
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    if (defaultQuestionTime) {
                                                        setQuestions(questions.map(q => ({
                                                            ...q,
                                                            timeLimit: undefined,
                                                        })));
                                                    }
                                                }}
                                                disabled={!defaultQuestionTime}
                                                className="font-mono text-xs whitespace-nowrap"
                                            >
                                                Apply to All
                                            </Button>
                                        </div>
                                        <p className="text-xs text-muted-foreground font-mono">
                                            Set default time, then Apply to clear per-question overrides
                                        </p>
                                        <p className="text-xs text-muted-foreground font-mono">
                                            Estimated quiz time: {Math.round(estimateQuizSeconds(questions, defaultQuestionTime) / 60)} min
                                        </p>
                                    </div>
                                </div>

                                <Separator />

                                <div className="flex flex-wrap gap-6">
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            checked={showLeaderboard}
                                            onCheckedChange={setShowLeaderboard}
                                        />
                                        <div className="flex flex-col">
                                            <Label className="font-mono text-xs">
                                                Show Leaderboard
                                            </Label>
                                            <span className="text-xs text-muted-foreground font-mono">
                                                Display scores during quiz
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            checked={speedBonusEnabled}
                                            onCheckedChange={(checked) => {
                                                setSpeedBonusEnabled(checked);
                                                setQuestions(questions.map((q) => (
                                                    q.type === 'poll'
                                                        ? { ...q, bonusTimePoints: false }
                                                        : { ...q, bonusTimePoints: checked }
                                                )));
                                            }}
                                        />
                                        <div className="flex flex-col">
                                            <Label className="font-mono text-xs">
                                                Speed Bonus
                                            </Label>
                                            <span className="text-xs text-muted-foreground font-mono">
                                                Extra points for fast answers
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            checked={streakBonusEnabled}
                                            onCheckedChange={setStreakBonusEnabled}
                                        />
                                        <div className="flex flex-col">
                                            <Label className="font-mono text-xs">
                                                Streak Bonus
                                            </Label>
                                            <span className="text-xs text-muted-foreground font-mono">
                                                Bonus for consecutive correct
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Switch
                                            checked={liveMode}
                                            onCheckedChange={setLiveMode}
                                        />
                                        <div className="flex flex-col">
                                            <Label className="font-mono text-xs">
                                                Live Mode
                                            </Label>
                                            <span className="text-xs text-muted-foreground font-mono">
                                                Instructor-paced (vs self-paced)
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Questions */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="font-mono text-sm font-bold text-terminal-cyan">
                                    QUESTIONS ({questions.length})
                                </h3>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addQuestion}
                                    className="font-mono text-xs"
                                >
                                    <Plus className="mr-1 h-3 w-3" />
                                    Add Question
                                </Button>
                            </div>

                            {questions.map((question, index) => (
                                <QuestionEditor
                                    key={question.id}
                                    question={question}
                                    index={index}
                                    questions={questions}
                                    expanded={expandedQuestion === question.id}
                                    onToggleExpand={() => setExpandedQuestion(expandedQuestion === question.id ? null : question.id)}
                                    onUpdate={updateQuestion}
                                    onRemove={removeQuestion}
                                    onMove={moveQuestion}
                                    onUpdateOption={updateOption}
                                    onUpdateOptionImage={updateOptionImage}
                                    onAddOption={addOption}
                                    onRemoveOption={removeOption}
                                    speedBonusEnabled={speedBonusEnabled}
                                    defaultQuestionTime={defaultQuestionTime}
                                    expandedOptionImages={expandedOptionImages}
                                    onToggleOptionImage={(key) => setExpandedOptionImages(prev => ({ ...prev, [key]: !prev[key] }))}
                                />
                            ))}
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
                        disabled={saving || !title.trim() || questions.length === 0 || !selectedVolumeId}
                        className="font-mono text-xs"
                    >
                        {saving ? 'Saving...' : 'Save Quiz'}
                    </Button>
                </DialogFooter>
            </DialogContent >
        </Dialog >
    );
}
