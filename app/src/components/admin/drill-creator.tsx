'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, FileText, Video, Music, Image as ImageIcon, Link2, Youtube, ChevronDown, ChevronUp } from 'lucide-react';
import {
    DndContext,
    closestCenter,
    DragEndEvent,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableDrillExerciseEditor } from '@/components/admin/sortable-drill-exercise-editor';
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
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { FileUpload } from '@/components/ui/file-upload';
import { getVolumes, getChapters, getLessons } from '@/lib/firebase/admin';
import type { Drill, DrillExercise, DrillAttachment, DrillType, ErrorCategory, Volume, Chapter, Lesson, SessionMode, ForgeActivityType, ContentStatus } from '@/types';

interface DrillCreatorProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (drill: Omit<Drill, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Promise<void>;
    initialData?: Partial<Drill>;
    courseId?: string;
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    lockCurriculumLocation?: boolean;
}

// Drill types categorized by session mode for auto-filtering
const drillTypesByMode: Record<'ACQUIRE' | 'FORGE' | 'PERFORM', { value: DrillType; label: string; description: string }[]> = {
    ACQUIRE: [
        // Input-focused drills for passive learning
        { value: 'dictation', label: 'Dictation', description: 'Write what you hear (listening comprehension)' },
        { value: 'shadowing', label: 'Shadowing', description: 'Repeat after audio with correct pronunciation' },
        { value: 'matching', label: 'Matching', description: 'Match pairs of items (vocabulary)' },
        { value: 'multiple_choice', label: 'Multiple Choice', description: 'Comprehension check questions' },
        { value: 'true_false', label: 'True/False', description: 'Reading/listening comprehension check' },
        { value: 'minimal_pairs', label: 'Minimal Pairs', description: 'Discriminación auditiva (ship/sheep)' },
    ],
    FORGE: [
        // Active practice drills - Military DLI/FSI style
        { value: 'pattern_drill', label: 'Pattern Drill', description: 'Repetición masiva de estructuras. 100-500 reps.' },
        { value: 'substitution_drill', label: 'Substitution Drill', description: 'Cambia UN elemento manteniendo estructura.' },
        { value: 'transformation_drill', label: 'Transformation Drill', description: 'Afirmativo ↔ Negativo ↔ Pregunta' },
        { value: 'backward_buildup', label: 'Backward Buildup', description: 'Construye frases largas desde el final.' },
        { value: 'expansion_drill', label: 'Expansion Drill', description: 'Add elements to a sentence progressively' },
        { value: 'chain_drill', label: 'Chain Drill', description: 'Each answer becomes the next prompt cue' },
        { value: 'speed_drill', label: 'Speed Drill', description: '5 segundos por respuesta. SIN PENSAR.' },
        // Standard active drills
        { value: 'fill_gap', label: 'Fill the Gap', description: 'Complete sentences with missing words' },
        { value: 'translation', label: 'Translation', description: 'Translate between learner native language and target course language' },
        { value: 'error_correction', label: 'Error Correction', description: 'Find and fix grammatical errors' },
        { value: 'ordering', label: 'Ordering', description: 'Arrange words or sentences in correct order' },
        { value: 'multiple_choice', label: 'Multiple Choice', description: 'Quick drill with options' },
        { value: 'free_response', label: 'Free Response', description: 'Respuesta libre con corrección IA brutal.' },
    ],
    PERFORM: [
        // Production under pressure - Speaking & Writing only
        { value: 'speaking', label: 'Speaking Task', description: 'Respuesta oral cronometrada con transcripción y análisis IA.' },
        { value: 'free_response', label: 'Writing Task', description: 'Escritura cronometrada con corrección exhaustiva.' },
    ],
};

// Legacy: all drill types for backwards compatibility
const allDrillTypes: { value: DrillType; label: string; description: string }[] = [
    { value: 'minimal_pairs', label: 'Minimal Pairs', description: 'Audio discrimination between similar sounds' },
    { value: 'fill_gap', label: 'Fill the Gap', description: 'Complete sentences with missing words' },
    { value: 'pattern_drill', label: 'Pattern Drill', description: 'Substitution and transformation exercises' },
    { value: 'translation', label: 'Translation', description: 'Translate between learner native language and target course language' },
    { value: 'shadowing', label: 'Shadowing', description: 'Repeat after audio with correct pronunciation' },
    { value: 'error_correction', label: 'Error Correction', description: 'Find and fix grammatical errors' },
    { value: 'ordering', label: 'Ordering', description: 'Arrange words or sentences in correct order' },
    { value: 'matching', label: 'Matching', description: 'Match pairs of items' },
    { value: 'dictation', label: 'Dictation', description: 'Write what you hear' },
    { value: 'substitution_drill', label: 'Substitution Drill', description: 'Change ONE element while maintaining structure' },
    { value: 'transformation_drill', label: 'Transformation Drill', description: 'Transform sentence (affirmative→negative→question)' },
    { value: 'backward_buildup', label: 'Backward Buildup', description: 'Build long phrases from the end progressively' },
    { value: 'expansion_drill', label: 'Expansion Drill', description: 'Add elements to a sentence progressively' },
    { value: 'chain_drill', label: 'Chain Drill', description: 'Each answer becomes the next prompt cue' },
    { value: 'speed_drill', label: 'Speed Drill', description: 'Timed rapid-fire responses' },
    { value: 'multiple_choice', label: 'Multiple Choice', description: 'Select the correct option from choices' },
    { value: 'free_response', label: 'Free Response', description: 'Open text answer with AI feedback' },
    { value: 'true_false', label: 'True/False', description: 'Determine if a statement is true or false' },
    { value: 'speaking', label: 'Speaking', description: 'Oral response recorded and analyzed by AI' },
];

const errorCategories: { value: ErrorCategory; label: string }[] = [
    { value: 'articles', label: 'Articles (a/an/the)' },
    { value: 'prepositions', label: 'Prepositions' },
    { value: 'tense', label: 'Verb Tenses' },
    { value: 'word_order', label: 'Word Order' },
    { value: 'collocation', label: 'Collocations' },
    { value: 'pronunciation', label: 'Pronunciation' },
    { value: 'register', label: 'Register/Formality' },
    { value: 'cohesion', label: 'Cohesion/Connectors' },
    { value: 'other', label: 'Other' },
];

const emptyExercise: Omit<DrillExercise, 'id'> = {
    prompt: '',
    correctAnswer: '',
    alternatives: [],
    explanation: '',

};

// Session mode options for categorizing drills
const sessionModeOptions: { value: SessionMode; label: string; color: string }[] = [
    { value: 'FORGE', label: 'FORGE (Practice)', color: 'text-yellow-400' },
    { value: 'ACQUIRE', label: 'ACQUIRE (Input)', color: 'text-blue-400' },
    { value: 'PERFORM', label: 'PERFORM (Production)', color: 'text-terminal-red' },
];

// Helper function to auto-derive FORGE activity type from drill type
// This eliminates the need for a manual selector and ensures consistency
// Complete mapping based on plan de elaboracion/DRILLS-MILITARES.md
const deriveForgeActivityType = (drillType: DrillType): ForgeActivityType | undefined => {
    const directMappings: Partial<Record<DrillType, ForgeActivityType>> = {
        // Military FSI/DLI drill types - direct mapping
        speed_drill: 'speed_drill',
        pattern_drill: 'pattern_drill',
        substitution_drill: 'substitution_drill',
        transformation_drill: 'transformation_drill',
        backward_buildup: 'backward_buildup',
        expansion_drill: 'expansion_drill',
        chain_drill: 'chain_drill',
        // Standard active practice types - direct mapping
        minimal_pairs: 'minimal_pairs',
        fill_gap: 'fill_gap',
        translation: 'translation',
        error_correction: 'error_correction',
        ordering: 'ordering',
        multiple_choice: 'multiple_choice',
        free_response: 'free_response',
        // ACQUIRE mode types - no FORGE activity type (input-focused)
        dictation: undefined,
        shadowing: undefined,
        matching: undefined,
        true_false: undefined,
        // PERFORM mode types - no FORGE activity type (production-focused)
        speaking: undefined,
    };
    return directMappings[drillType];
};

const contentStatusOptions: { value: ContentStatus; label: string }[] = [
    { value: 'draft', label: 'Draft' },
    { value: 'published', label: 'Published' },
    { value: 'archived', label: 'Archived' },
];

export function DrillCreator({
    open,
    onOpenChange,
    onSave,
    initialData,
    courseId,
    volumeId,
    chapterId,
    lessonId,
    lockCurriculumLocation,
}: DrillCreatorProps) {
    const [saving, setSaving] = useState(false);
    const [title, setTitle] = useState(initialData?.title || '');
    const [instructions, setInstructions] = useState(initialData?.instructions || '');
    const [drillType, setDrillType] = useState<DrillType>(initialData?.type || 'fill_gap');
    const [difficulty, setDifficulty] = useState<1 | 2 | 3 | 4 | 5>(initialData?.difficulty || 1);
    const [targetCategory, setTargetCategory] = useState<ErrorCategory>(
        initialData?.targetCategory || 'other'
    );
    const [timeLimit, setTimeLimit] = useState<number | undefined>(initialData?.timeLimit);
    const [repetitionsRequired, setRepetitionsRequired] = useState(
        initialData?.repetitionsRequired || 3
    );
    const [exercises, setExercises] = useState<DrillExercise[]>(
        initialData?.items || [{ ...emptyExercise, id: crypto.randomUUID() }]
    );

    // Rich content and attachments
    const [content, setContent] = useState(initialData?.content || '');
    const [attachments, setAttachments] = useState<DrillAttachment[]>(initialData?.attachments || []);
    const [showAttachments, setShowAttachments] = useState(false);
    const [status, setStatus] = useState<ContentStatus>((initialData?.status as ContentStatus) || 'draft');

    // Mode categorization (ACQUIRE/FORGE/PERFORM)
    // Note: activityType is now auto-derived from drillType in handleSave, no state needed
    const [sessionMode, setSessionMode] = useState<SessionMode>(initialData?.sessionMode || 'FORGE');

    // Curriculum linking state
    const [volumes, setVolumes] = useState<Volume[]>([]);
    const [allChapters, setAllChapters] = useState<Chapter[]>([]);
    const [allLessons, setAllLessons] = useState<Lesson[]>([]);
    const [selectedVolumeId, setSelectedVolumeId] = useState<string>(initialData?.volumeId || volumeId || '');
    const [selectedChapterId, setSelectedChapterId] = useState<string>(initialData?.chapterId || chapterId || '');
    const [selectedLessonId, setSelectedLessonId] = useState<string>(initialData?.lessonId || lessonId || '');
    const lockToContext = !!lockCurriculumLocation && !!(volumeId || chapterId || lessonId);

    // Derived state for filtering
    const chapters = selectedVolumeId
        ? allChapters.filter(c => c.volumeId === selectedVolumeId)
        : [];

    const lessons = selectedChapterId
        ? allLessons.filter(l => l.chapterId === selectedChapterId)
        : [];

    // Reset all state when dialog opens to ensure we have fresh/correct data
    useEffect(() => {
        if (open) {
            setTitle(initialData?.title || '');
            setInstructions(initialData?.instructions || '');
            setDrillType(initialData?.type || 'fill_gap');
            setDifficulty(initialData?.difficulty || 1);
            setTargetCategory(initialData?.targetCategory || 'other');
            setStatus((initialData?.status as ContentStatus) || 'draft');
            setTimeLimit(initialData?.timeLimit);
            setRepetitionsRequired(initialData?.repetitionsRequired || 3);
            setExercises(initialData?.items || [{ ...emptyExercise, id: crypto.randomUUID() }]);
            setContent(initialData?.content || '');
            setAttachments(initialData?.attachments || []);
            setShowAttachments((initialData?.attachments || []).length > 0);
            setSelectedVolumeId(initialData?.volumeId || volumeId || '');
            setSelectedChapterId(initialData?.chapterId || chapterId || '');
            setSelectedLessonId(initialData?.lessonId || lessonId || '');
            // Reset mode categorization
            setSessionMode(initialData?.sessionMode || 'FORGE');
        }
    }, [open, initialData, volumeId, chapterId, lessonId]);

    // Load structure once
    useEffect(() => {
        const loadStructure = async () => {
            try {
                const [volumesData, chaptersData, lessonsData] = await Promise.all([
                    courseId ? getVolumes(undefined, courseId) : getVolumes(),
                    courseId ? getChapters(undefined, undefined, courseId) : getChapters(),
                    courseId ? getLessons(undefined, undefined, undefined, courseId) : getLessons()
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

    const addExercise = () => {
        const newExercise: DrillExercise = {
            ...emptyExercise,
            id: crypto.randomUUID(),
            timeLimit: timeLimit, // Inherit default time limit from drill
        };
        setExercises([...exercises, newExercise]);
    };

    const removeExercise = (id: string) => {
        if (exercises.length <= 1) return;
        setExercises(exercises.filter((e) => e.id !== id));
    };

    const updateExercise = (id: string, updates: Partial<DrillExercise>) => {
        setExercises(
            exercises.map((e) => (e.id === id ? { ...e, ...updates } : e))
        );
    };

    const sensors = useSensors(
        useSensor(PointerSensor)
    );

    const handleExerciseDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = exercises.findIndex((e) => e.id === active.id);
        const newIndex = exercises.findIndex((e) => e.id === over.id);

        if (oldIndex !== -1 && newIndex !== -1) {
            setExercises((items) => arrayMove(items, oldIndex, newIndex));
        }
    };

    // Attachment management functions
    const addAttachment = () => {
        const newAttachment: DrillAttachment = {
            id: crypto.randomUUID(),
            type: 'document',
            title: '',
            url: '',
            order: attachments.length,
        };
        setAttachments([...attachments, newAttachment]);
    };

    const removeAttachment = (id: string) => {
        setAttachments(attachments.filter((a) => a.id !== id));
    };

    const updateAttachment = (id: string, updates: Partial<DrillAttachment>) => {
        setAttachments(
            attachments.map((a) => (a.id === id ? { ...a, ...updates } : a))
        );
    };

    const handleSave = async () => {
        const trimmedTitle = title.trim();
        const trimmedInstructions = instructions.trim();
        if (!trimmedTitle) return;

        const errors: string[] = [];
        if (!selectedVolumeId) errors.push('Select a volume.');
        if (exercises.length === 0) errors.push('Add at least one exercise.');

        for (const [index, ex] of exercises.entries()) {
            const prefix = `Ex ${index + 1}:`;
            const effectiveType = ex.type || drillType;
            if (!ex.prompt?.trim()) errors.push(`${prefix} Prompt is required.`);

            if (effectiveType === 'true_false') {
                if (ex.correctAnswer !== 'true' && ex.correctAnswer !== 'false') {
                    errors.push(`${prefix} Correct answer must be true or false.`);
                }
                continue;
            }

            if (effectiveType === 'multiple_choice') {
                const opts = (ex.alternatives || []).map((o) => (o || '').trim()).filter(Boolean);
                if (opts.length < 2) errors.push(`${prefix} Add at least 2 alternatives.`);
                if (!ex.correctAnswer?.trim()) errors.push(`${prefix} Correct answer is required.`);
                if (ex.correctAnswer?.trim() && opts.length && !opts.includes(ex.correctAnswer.trim())) {
                    errors.push(`${prefix} Correct answer must match one of the alternatives.`);
                }
                continue;
            }

            if (effectiveType === 'matching') {
                const pairs = ex.matchingPairs || [];
                if (pairs.length < 2) errors.push(`${prefix} Add at least 2 matching pairs.`);
                if (pairs.some((p) => !p.left.trim() || !p.right.trim())) {
                    errors.push(`${prefix} Matching pairs must have left and right values.`);
                }
                continue;
            }

            if (effectiveType === 'ordering') {
                const items = ex.orderingItems || [];
                const nonEmpty = items.map((it) => it.text.trim()).filter(Boolean);
                if (nonEmpty.length < 2) errors.push(`${prefix} Add at least 2 ordering items.`);
                continue;
            }

            if (effectiveType === 'substitution_drill' && !ex.substitutionCue?.trim()) {
                errors.push(`${prefix} Substitution cue is required.`);
                continue;
            }

            if (effectiveType === 'transformation_drill' && !ex.transformationType) {
                errors.push(`${prefix} Transformation type is required.`);
                continue;
            }

            if (effectiveType === 'expansion_drill' && !ex.expansionElement?.trim()) {
                errors.push(`${prefix} Expansion element is required.`);
                continue;
            }

            if (effectiveType === 'speaking' || effectiveType === 'free_response') {
                continue;
            }

            if (!ex.correctAnswer?.trim()) errors.push(`${prefix} Correct answer is required.`);
        }

        if (errors.length) {
            alert(errors.join('\n'));
            return;
        }

        const normalizedSessionMode = (lessonId || selectedLessonId)
            ? ((String(sessionMode).toUpperCase() as SessionMode) || 'FORGE')
            : undefined;

        const normalizedExercises = exercises.map((ex) => {
            const effectiveType = ex.type || drillType;
            if (effectiveType === 'true_false') {
                const raw = String(ex.correctAnswer || 'true').trim().toLowerCase();
                return { ...ex, correctAnswer: raw === 'false' ? 'false' : 'true' };
            }
            if (effectiveType === 'multiple_choice') {
                const alternatives = (ex.alternatives || []).map((o) => (o || '').trim()).filter(Boolean);
                return { ...ex, alternatives };
            }
            return ex;
        });

        setSaving(true);
        try {
            await onSave({
                // Preserve original status and order when editing
                status,
                order: initialData?.id ? (initialData.order || 0) : 0,
                title: trimmedTitle,
                instructions: trimmedInstructions,
                type: drillType,
                difficulty,
                targetCategory,
                timeLimit,
                repetitionsRequired,
                items: normalizedExercises,
                content: content.trim() || undefined,
                attachments: attachments.length > 0 ? attachments : undefined,
                volumeId: selectedVolumeId,
                chapterId: selectedChapterId || undefined,
                lessonId: selectedLessonId || undefined,
                // Mode categorization - only for lesson drills
                sessionMode: normalizedSessionMode,
                // Auto-derive activity type from drill type for FORGE mode
                activityType: (lessonId || selectedLessonId) && normalizedSessionMode === 'FORGE' ? deriveForgeActivityType(drillType) : undefined,
            });
            onOpenChange(false);
        } catch (error) {
            console.error('Error saving drill:', error);
        } finally {
            setSaving(false);
        }
    };

    // Get drill types filtered by session mode - only filter when in Lesson context
    const isLessonContext = !!(lessonId || selectedLessonId);
    const filteredDrillTypes = isLessonContext && sessionMode && drillTypesByMode[sessionMode.toUpperCase() as 'ACQUIRE' | 'FORGE' | 'PERFORM']
        ? drillTypesByMode[sessionMode.toUpperCase() as 'ACQUIRE' | 'FORGE' | 'PERFORM']
        : allDrillTypes;

    const selectedTypeInfo = filteredDrillTypes.find((t) => t.value === drillType);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-4xl overflow-hidden">
                <DialogHeader>
                    <DialogTitle className="font-mono text-terminal-cyan">
                        {initialData?.id ? 'EDIT DRILL' : 'CREATE DRILL'}
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Build drills for targeted practice and error correction
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="max-h-[60vh] pr-4">
                    <div className="space-y-6">
                        {/* Curriculum Location */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="font-mono text-sm">CURRICULUM LOCATION</CardTitle>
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
                                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                                        {!volumeId && (
                                        <div className="space-y-2">
                                            <Label className="font-mono text-xs">
                                                Volume <span className="text-terminal-red">*</span>
                                            </Label>
                                            <Select
                                                value={selectedVolumeId}
                                                onValueChange={handleVolumeChange}
                                            >
                                                <SelectTrigger className="font-mono text-sm w-full">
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
                                        )}
                                        {!chapterId && (
                                        <div className="space-y-2">
                                            <Label className="font-mono text-xs">Chapter</Label>
                                            <Select
                                                value={selectedChapterId}
                                                onValueChange={handleChapterChange}
                                                disabled={!selectedVolumeId}
                                            >
                                                <SelectTrigger className="font-mono text-sm w-full">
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
                                        )}
                                        {!lessonId && (
                                        <div className="space-y-2">
                                            <Label className="font-mono text-xs">Lesson (optional)</Label>
                                            <Select
                                                value={selectedLessonId}
                                                onValueChange={setSelectedLessonId}
                                                disabled={!selectedChapterId}
                                            >
                                                <SelectTrigger className="font-mono text-sm w-full">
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
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Mode Categorization - Only for Lesson context */}
                        {(lessonId || selectedLessonId) ? (
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="font-mono text-sm flex items-center gap-2">
                                        MODE CATEGORIZATION
                                        <span className="text-xs text-muted-foreground font-normal">(for recruit dashboard)</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">
                                            Session Mode <span className="text-terminal-red">*</span>
                                        </Label>
                                        <Select
                                            value={sessionMode}
                                            onValueChange={(v) => setSessionMode(v as SessionMode)}
                                        >
                                            <SelectTrigger className="font-mono text-sm w-full">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {sessionModeOptions.map((mode) => (
                                                    <SelectItem key={mode.value} value={mode.value}>
                                                        <span className={mode.color}>{mode.label}</span>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <p className="text-xs text-muted-foreground">
                                            Determines where this drill appears and filters drill types below
                                        </p>
                                    </div>

                                    {/* Mode Info Banner */}
                                    <div className={`p-3 rounded-lg border ${sessionMode === 'FORGE' ? 'bg-yellow-400/10 border-yellow-400/30' :
                                        sessionMode === 'ACQUIRE' ? 'bg-blue-400/10 border-blue-400/30' :
                                            'bg-terminal-red/10 border-terminal-red/30'
                                        }`}>
                                        <p className={`font-mono text-xs ${sessionMode === 'FORGE' ? 'text-yellow-400' :
                                            sessionMode === 'ACQUIRE' ? 'text-blue-400' :
                                                'text-terminal-red'
                                            }`}>
                                            {sessionMode === 'FORGE' && '🔨 This drill will appear in FORGE mode (active practice)'}
                                            {sessionMode === 'ACQUIRE' && '📚 This drill will appear in ACQUIRE mode (passive input)'}
                                            {sessionMode === 'PERFORM' && '🎯 This drill will appear in PERFORM mode (production under pressure)'}
                                        </p>
                                    </div>

                                </CardContent>
                            </Card>
                        ) : (
                            <Card className="border-dashed border-muted-foreground/30">
                                <CardContent className="py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-accent/50 flex items-center justify-center">
                                            <span className="text-xl">📊</span>
                                        </div>
                                        <div>
                                            <p className="font-mono text-sm font-bold text-muted-foreground">DIAGNOSTIC DRILL</p>
                                            <p className="text-xs text-muted-foreground">
                                                This drill is for Volume/Chapter assessment, not tied to a specific lesson mode.
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Drill Settings */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="font-mono text-sm">DRILL SETTINGS</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Title</Label>
                                        <Input
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            placeholder="Drill title..."
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">
                                            Default Drill Type
                                            {(() => {
                                                const uniqueTypes = new Set(exercises.map(e => e.type).filter(Boolean));
                                                if (uniqueTypes.size > 1) {
                                                    return (
                                                        <Badge variant="outline" className="ml-2 text-[10px] bg-terminal-cyan/10 text-terminal-cyan">
                                                            MIXED ({uniqueTypes.size} types)
                                                        </Badge>
                                                    );
                                                }
                                                return null;
                                            })()}
                                        </Label>
                                        <Select
                                            value={drillType}
                                            onValueChange={(v) => setDrillType(v as DrillType)}
                                        >
                                            <SelectTrigger className="font-mono text-sm w-full">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {filteredDrillTypes.map((type) => (
                                                    <SelectItem key={`${type.value}-${type.label}`} value={type.value}>
                                                        {type.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <p className="text-[10px] font-mono text-muted-foreground">
                                            Each exercise can have its own type. This is the default.
                                        </p>
                                    </div>
                                </div>

                                {selectedTypeInfo && (
                                    <p className="font-mono text-xs text-muted-foreground">
                                        {selectedTypeInfo.description}
                                    </p>
                                )}

                                <div className="space-y-2">
                                    <Label className="font-mono text-xs">Instructions</Label>
                                    <Textarea
                                        value={instructions}
                                        onChange={(e) => setInstructions(e.target.value)}
                                        placeholder="Instructions for the student..."
                                        className="min-h-[60px] resize-none font-mono text-sm"
                                    />
                                </div>

                                <Separator />

                                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Target Category</Label>
                                        <Select
                                            value={targetCategory}
                                            onValueChange={(v) =>
                                                setTargetCategory(v as ErrorCategory)
                                            }
                                        >
                                            <SelectTrigger className="font-mono text-sm w-full">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {errorCategories.map((cat) => (
                                                    <SelectItem key={cat.value} value={cat.value}>
                                                        {cat.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Difficulty</Label>
                                        <Select
                                            value={String(difficulty)}
                                            onValueChange={(v) =>
                                                setDifficulty(parseInt(v) as 1 | 2 | 3 | 4 | 5)
                                            }
                                        >
                                            <SelectTrigger className="font-mono text-sm w-full">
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
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Time/Item (sec)</Label>
                                        <Input
                                            type="number"
                                            min={1}
                                            value={timeLimit || ''}
                                            onChange={(e) =>
                                                setTimeLimit(
                                                    e.target.value ? parseInt(e.target.value) : undefined
                                                )
                                            }
                                            placeholder="No limit"
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-mono text-xs">Repetitions</Label>
                                        <Input
                                            type="number"
                                            min={1}
                                            max={10}
                                            value={repetitionsRequired}
                                            onChange={(e) =>
                                                setRepetitionsRequired(parseInt(e.target.value))
                                            }
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Rich Content & Attachments */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="font-mono text-sm">CONTENT & ATTACHMENTS</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Rich Text Content */}
                                <div className="space-y-2">
                                    <Label className="font-mono text-xs">
                                        Content (Explanation, Theory, Examples)
                                    </Label>
                                    <Textarea
                                        value={content}
                                        onChange={(e) => setContent(e.target.value)}
                                        placeholder="Add detailed explanations, grammar rules, examples, or any supporting text content for this drill... (Markdown supported)"
                                        className="min-h-[120px] resize-y font-mono text-sm"
                                    />
                                    <p className="font-mono text-xs text-muted-foreground">
                                        Supports Markdown formatting for rich text display
                                    </p>
                                </div>

                                <Separator />

                                {/* Attachments */}
                                <Collapsible open={showAttachments} onOpenChange={setShowAttachments}>
                                    <div className="flex items-center justify-between">
                                        <CollapsibleTrigger asChild>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="font-mono text-xs gap-2 p-0 h-auto hover:bg-transparent"
                                            >
                                                {showAttachments ? (
                                                    <ChevronUp className="h-4 w-4" />
                                                ) : (
                                                    <ChevronDown className="h-4 w-4" />
                                                )}
                                                ATTACHMENTS ({attachments.length})
                                            </Button>
                                        </CollapsibleTrigger>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                addAttachment();
                                                setShowAttachments(true);
                                            }}
                                            className="font-mono text-xs"
                                        >
                                            <Plus className="mr-1 h-3 w-3" />
                                            Add Attachment
                                        </Button>
                                    </div>

                                    <CollapsibleContent className="mt-3 space-y-3">
                                        {attachments.length === 0 ? (
                                            <p className="font-mono text-xs text-muted-foreground text-center py-4">
                                                No attachments. Add videos, audio, documents, or images.
                                            </p>
                                        ) : (
                                            attachments.map((attachment, index) => (
                                                <div
                                                    key={attachment.id}
                                                    className="p-3 border rounded-lg space-y-3 bg-muted/30"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <Badge variant="outline" className="font-mono text-xs">
                                                            #{index + 1}
                                                        </Badge>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon-sm"
                                                            onClick={() => removeAttachment(attachment.id)}
                                                            className="text-terminal-red hover:text-terminal-red"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    </div>

                                                    <div className="grid gap-3 sm:grid-cols-3">
                                                        <div className="space-y-1">
                                                            <Label className="font-mono text-xs">Type</Label>
                                                            <Select
                                                                value={attachment.type}
                                                                onValueChange={(v) =>
                                                                    updateAttachment(attachment.id, {
                                                                        type: v as DrillAttachment['type'],
                                                                    })
                                                                }
                                                            >
                                                                <SelectTrigger className="font-mono text-xs h-8">
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="video">
                                                                        <span className="flex items-center gap-2">
                                                                            <Video className="h-3 w-3" /> Video
                                                                        </span>
                                                                    </SelectItem>
                                                                    <SelectItem value="audio">
                                                                        <span className="flex items-center gap-2">
                                                                            <Music className="h-3 w-3" /> Audio
                                                                        </span>
                                                                    </SelectItem>
                                                                    <SelectItem value="image">
                                                                        <span className="flex items-center gap-2">
                                                                            <ImageIcon className="h-3 w-3" /> Image
                                                                        </span>
                                                                    </SelectItem>
                                                                    <SelectItem value="document">
                                                                        <span className="flex items-center gap-2">
                                                                            <FileText className="h-3 w-3" /> Document
                                                                        </span>
                                                                    </SelectItem>
                                                                    <SelectItem value="youtube">
                                                                        <span className="flex items-center gap-2">
                                                                            <Youtube className="h-3 w-3" /> YouTube
                                                                        </span>
                                                                    </SelectItem>
                                                                    <SelectItem value="external_link">
                                                                        <span className="flex items-center gap-2">
                                                                            <Link2 className="h-3 w-3" /> External Link
                                                                        </span>
                                                                    </SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                        <div className="space-y-1 sm:col-span-2">
                                                            <Label className="font-mono text-xs">Title</Label>
                                                            <Input
                                                                value={attachment.title}
                                                                onChange={(e) =>
                                                                    updateAttachment(attachment.id, {
                                                                        title: e.target.value,
                                                                    })
                                                                }
                                                                placeholder="Attachment title..."
                                                                className="font-mono text-xs h-8"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="space-y-3">
                                                        {/* File Upload for uploadable types */}
                                                        {['video', 'audio', 'image', 'document'].includes(attachment.type) ? (
                                                            <div className="space-y-1">
                                                                <Label className="font-mono text-xs">
                                                                    Upload File or Enter URL
                                                                </Label>
                                                                <FileUpload
                                                                    category="drills"
                                                                    accept={
                                                                        attachment.type === 'video' ? 'video/*' :
                                                                            attachment.type === 'audio' ? 'audio/*' :
                                                                                attachment.type === 'image' ? 'image/*' :
                                                                                    '.pdf,.doc,.docx,.txt,.md'
                                                                    }
                                                                    maxSizeBytes={
                                                                        attachment.type === 'video' ? 100 * 1024 * 1024 : // 100MB for video
                                                                            attachment.type === 'audio' ? 50 * 1024 * 1024 : // 50MB for audio
                                                                                25 * 1024 * 1024 // 25MB for images/docs
                                                                    }
                                                                    value={attachment.url || undefined}
                                                                    onChange={(result) => {
                                                                        if (result) {
                                                                            updateAttachment(attachment.id, {
                                                                                url: result.url,
                                                                                title: attachment.title || result.fileName,
                                                                                fileSize: result.fileSize,
                                                                            });
                                                                        } else {
                                                                            updateAttachment(attachment.id, {
                                                                                url: '',
                                                                                fileSize: undefined,
                                                                            });
                                                                        }
                                                                    }}
                                                                    showUrlOption={true}
                                                                />
                                                            </div>
                                                        ) : (
                                                            /* URL Input for youtube and external links */
                                                            <div className="space-y-1">
                                                                <Label className="font-mono text-xs">
                                                                    URL {attachment.type === 'youtube' && '(YouTube link)'}
                                                                </Label>
                                                                <Input
                                                                    value={attachment.url}
                                                                    onChange={(e) =>
                                                                        updateAttachment(attachment.id, {
                                                                            url: e.target.value,
                                                                        })
                                                                    }
                                                                    placeholder={
                                                                        attachment.type === 'youtube'
                                                                            ? 'https://youtube.com/watch?v=...'
                                                                            : 'https://...'
                                                                    }
                                                                    className="font-mono text-xs h-8"
                                                                />
                                                            </div>
                                                        )}

                                                        <div className="grid gap-3 sm:grid-cols-2">
                                                            <div className="space-y-1">
                                                                <Label className="font-mono text-xs">
                                                                    Duration (optional)
                                                                </Label>
                                                                <Input
                                                                    value={attachment.duration || ''}
                                                                    onChange={(e) =>
                                                                        updateAttachment(attachment.id, {
                                                                            duration: e.target.value,
                                                                        })
                                                                    }
                                                                    placeholder="e.g., 5:30, 1h 20m"
                                                                    className="font-mono text-xs h-8"
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-1">
                                                        <Label className="font-mono text-xs">
                                                            Description (optional)
                                                        </Label>
                                                        <Input
                                                            value={attachment.description || ''}
                                                            onChange={(e) =>
                                                                updateAttachment(attachment.id, {
                                                                    description: e.target.value,
                                                                })
                                                            }
                                                            placeholder="Brief description of this attachment..."
                                                            className="font-mono text-xs h-8"
                                                        />
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </CollapsibleContent>
                                </Collapsible>
                            </CardContent>
                        </Card>

                        {/* Exercises */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="font-mono text-sm font-bold">
                                    EXERCISES ({exercises.length})
                                </h3>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={addExercise}
                                    className="font-mono text-xs"
                                >
                                    <Plus className="mr-1 h-3 w-3" />
                                    Add Exercise
                                </Button>
                            </div>

                            <DndContext
                                sensors={sensors}
                                collisionDetection={closestCenter}
                                onDragEnd={handleExerciseDragEnd}
                            >
                                <SortableContext
                                    items={exercises.map(e => e.id)}
                                    strategy={verticalListSortingStrategy}
                                >
                                    {exercises.map((exercise, index) => (
                                        <SortableDrillExerciseEditor
                                            key={exercise.id}
                                            exercise={exercise}
                                            index={index}
                                            drillType={drillType}
                                            sessionMode={isLessonContext ? sessionMode : undefined}
                                            onUpdate={(updates) => updateExercise(exercise.id, updates)}
                                            onRemove={() => removeExercise(exercise.id)}
                                            canRemove={exercises.length > 1}
                                        />
                                    ))}
                                </SortableContext>
                            </DndContext>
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
                        disabled={saving || !title.trim() || exercises.length === 0 || !selectedVolumeId}
                        className="font-mono text-xs"
                    >
                        {saving ? 'Saving...' : 'Save Drill'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
