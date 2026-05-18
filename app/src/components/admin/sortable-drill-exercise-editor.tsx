import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    arrayMove,
} from '@dnd-kit/sortable';
import { GripVertical, Trash2, Volume2, ChevronDown, Image, Video, Music, FileText, Plus, Youtube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { FileUpload } from '@/components/ui/file-upload';
import type { DrillExercise, DrillType, SessionMode } from '@/types';
import { SortableOrderingItem } from '@/components/admin/sortable-ordering-item';

// All drill types (for backwards compatibility)
const allDrillTypeOptions: { value: DrillType; label: string }[] = [
    { value: 'fill_gap', label: 'Fill the Gap' },
    { value: 'pattern_drill', label: 'Pattern Drill' },
    { value: 'translation', label: 'Translation' },
    { value: 'error_correction', label: 'Error Correction' },
    { value: 'substitution_drill', label: 'Substitution' },
    { value: 'transformation_drill', label: 'Transformation' },
    { value: 'expansion_drill', label: 'Expansion' },
    { value: 'multiple_choice', label: 'Multiple Choice' },
    { value: 'true_false', label: 'True/False' },
    { value: 'ordering', label: 'Ordering' },
    { value: 'matching', label: 'Matching' },
    { value: 'free_response', label: 'Free Response' },
    { value: 'minimal_pairs', label: 'Minimal Pairs' },
    { value: 'shadowing', label: 'Shadowing' },
    { value: 'dictation', label: 'Dictation' },
    { value: 'backward_buildup', label: 'Backward Buildup' },
    { value: 'chain_drill', label: 'Chain Drill' },
    { value: 'speed_drill', label: 'Speed Drill' },
    { value: 'speaking', label: 'Speaking' },
];

// Drill types categorized by session mode for auto-filtering
const drillTypesByMode: Record<'ACQUIRE' | 'FORGE' | 'PERFORM', { value: DrillType; label: string }[]> = {
    ACQUIRE: [
        { value: 'dictation', label: 'Dictation' },
        { value: 'shadowing', label: 'Shadowing' },
        { value: 'matching', label: 'Matching' },
        { value: 'multiple_choice', label: 'Multiple Choice' },
        { value: 'true_false', label: 'True/False' },
        { value: 'minimal_pairs', label: 'Minimal Pairs' },
    ],
    FORGE: [
        { value: 'pattern_drill', label: 'Pattern Drill' },
        { value: 'substitution_drill', label: 'Substitution' },
        { value: 'transformation_drill', label: 'Transformation' },
        { value: 'backward_buildup', label: 'Backward Buildup' },
        { value: 'expansion_drill', label: 'Expansion' },
        { value: 'chain_drill', label: 'Chain Drill' },
        { value: 'speed_drill', label: 'Speed Drill' },
        { value: 'fill_gap', label: 'Fill the Gap' },
        { value: 'translation', label: 'Translation' },
        { value: 'error_correction', label: 'Error Correction' },
        { value: 'ordering', label: 'Ordering' },
        { value: 'multiple_choice', label: 'Multiple Choice' },
        { value: 'free_response', label: 'Free Response' },
    ],
    PERFORM: [
        { value: 'speaking', label: 'Speaking (Timed Oral Response)' },
        { value: 'free_response', label: 'Writing (Timed Text)' },
    ],
};

interface SortableDrillExerciseEditorProps {
    exercise: DrillExercise;
    index: number;
    drillType: DrillType; // Fallback type from parent drill
    sessionMode?: SessionMode; // For filtering drill type options
    onUpdate: (updates: Partial<DrillExercise>) => void;
    onRemove: () => void;
    canRemove: boolean;
}

export function SortableDrillExerciseEditor({
    exercise,
    index,
    drillType,
    sessionMode,
    onUpdate,
    onRemove,
    canRemove,
}: SortableDrillExerciseEditorProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: exercise.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 1 : 0,
    };

    // Use exercise's own type if set, otherwise fallback to drill-level type
    const effectiveType = exercise.type || drillType;

    return (
        <Card ref={setNodeRef} style={style}>
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div {...attributes} {...listeners} className="cursor-move text-muted-foreground hover:text-foreground">
                            <GripVertical className="h-4 w-4" />
                        </div>
                        <Badge
                            variant="outline"
                            className="font-mono text-xs"
                        >
                            #{index + 1}
                        </Badge>
                        {/* Per-exercise type selector */}
                        <Select
                            value={effectiveType}
                            onValueChange={(value) => {
                                const newType = value as DrillType;
                                const updates: Partial<DrillExercise> = { type: newType };

                                // Initialize type-specific fields when changing types
                                if (newType === 'matching' && !exercise.matchingPairs?.length) {
                                    updates.matchingPairs = [{ left: '', right: '' }, { left: '', right: '' }];
                                }
                                if (newType === 'ordering' && !exercise.orderingItems?.length) {
                                    updates.orderingItems = [
                                        { id: crypto.randomUUID(), text: '' },
                                        { id: crypto.randomUUID(), text: '' },
                                        { id: crypto.randomUUID(), text: '' }
                                    ];
                                }
                                if (newType === 'true_false' && !exercise.correctAnswer) {
                                    updates.correctAnswer = 'true';
                                }
                                if (newType === 'transformation_drill' && !exercise.transformationType) {
                                    updates.transformationType = 'question';
                                }
                                if (newType === 'multiple_choice' && !exercise.alternatives?.length) {
                                    updates.alternatives = ['', '', ''];
                                }

                                onUpdate(updates);
                            }}
                        >
                            <SelectTrigger className="w-full sm:w-[140px] h-7 font-mono text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {(sessionMode && drillTypesByMode[sessionMode.toUpperCase() as 'ACQUIRE' | 'FORGE' | 'PERFORM']
                                    ? drillTypesByMode[sessionMode.toUpperCase() as 'ACQUIRE' | 'FORGE' | 'PERFORM']
                                    : allDrillTypeOptions
                                ).map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value} className="font-mono text-xs">
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={onRemove}
                        className="text-terminal-red hover:text-terminal-red"
                        disabled={!canRemove}
                    >
                        <Trash2 className="h-3 w-3" />
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-[1fr,140px]">
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">
                            Prompt
                            {effectiveType === 'fill_gap' && (
                                <span className="ml-2 text-muted-foreground">
                                    (use ___ for blanks)
                                </span>
                            )}
                            {effectiveType === 'substitution_drill' && (
                                <span className="ml-2 text-muted-foreground">
                                    (Base sentence only)
                                </span>
                            )}
                        </Label>
                        <Textarea
                            value={exercise.prompt}
                            onChange={(e) =>
                                onUpdate({
                                    prompt: e.target.value,
                                })
                            }
                            placeholder={
                                effectiveType === 'fill_gap'
                                    ? 'She ___ (be) a teacher.'
                                    : effectiveType === 'translation'
                                        ? 'Ella es profesora.'
                                        : effectiveType === 'error_correction'
                                            ? 'She dont like apples.'
                                            : effectiveType === 'minimal_pairs'
                                                ? 'ship / sheep'
                                                : effectiveType === 'true_false'
                                                    ? 'The sun rises in the west.'
                                                    : effectiveType === 'ordering'
                                                        ? 'Reorder the words to form a correct sentence.'
                                                        : effectiveType === 'matching'
                                                            ? 'Match the words with their meanings.'
                                                            : effectiveType === 'transformation_drill'
                                                                ? 'She is happy. (Transform to question)'
                                                                : effectiveType === 'expansion_drill'
                                                                    ? 'I work. (Add: hard)'
                                                                    : effectiveType === 'pattern_drill'
                                                                        ? 'Change to past: I go to school.'
                                                                        : effectiveType === 'substitution_drill'
                                                                            ? 'I eat apples.'
                                                                            : effectiveType === 'dictation'
                                                                                ? '[Audio prompt - add audio file below] The teacher gave us homework.'
                                                                                : effectiveType === 'shadowing'
                                                                                    ? '[Audio prompt] Repeat: The quick brown fox jumps over the lazy dog.'
                                                                                    : effectiveType === 'free_response'
                                                                                        ? 'Describe your ideal vacation. Include where you would go and what you would do.'
                                                                                        : effectiveType === 'multiple_choice'
                                                                                            ? 'What is the past tense of "go"?'
                                                                                            : effectiveType === 'speed_drill'
                                                                                                ? 'Quick! Conjugate: I (to be)'
                                                                                                : effectiveType === 'backward_buildup'
                                                                                                    ? 'in the morning / get up / I usually'
                                                                                                    : effectiveType === 'chain_drill'
                                                                                                        ? 'A: I like apples. B: I like ___ (student responds with own choice)'
                                                                                                        : effectiveType === 'speaking'
                                                                                                            ? 'Explain why you agree or disagree with the statement...'
                                                                                                            : 'Enter prompt...'
                            }
                            className="min-h-[50px] resize-none font-mono text-sm"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Time Limit (sec)</Label>
                        <Input
                            type="number"
                            min="0"
                            value={exercise.timeLimit || ''}
                            onChange={(e) => onUpdate({ timeLimit: e.target.value ? parseInt(e.target.value) : undefined })}
                            placeholder="Default"
                            className="font-mono text-sm"
                        />
                        <p className="text-[10px] text-muted-foreground leading-tight">
                            Leave empty to use drill default.
                        </p>
                    </div>
                </div>


                {/* ═══════════════════════════════════════════════════════════════════
                    TYPE-SPECIFIC FORM SECTIONS
                    Each drill type gets its own appropriate form layout
                ════════════════════════════════════════════════════════════════════ */}

                {/* TRANSFORMATION DRILL: Transform sentence (e.g., to negative) */}
                {effectiveType === 'transformation_drill' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-indigo-500/10 border border-indigo-500/30">
                            <p className="font-mono text-xs text-indigo-400">
                                🔄 Transformation: Student transforms the sentence based on a rule (e.g., "Make it negative").
                            </p>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Transformation Type</Label>
                                <Select
                                    value={exercise.transformationType || ''}
                                    onValueChange={(value) => onUpdate({ transformationType: value as any })}
                                >
                                    <SelectTrigger className="font-mono text-sm max-w-full">
                                        <SelectValue placeholder="Select type..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="affirmative" className="font-mono">Affirmative</SelectItem>
                                        <SelectItem value="negative" className="font-mono">Negative</SelectItem>
                                        <SelectItem value="question" className="font-mono">Question</SelectItem>
                                        <SelectItem value="past" className="font-mono">Past Tense</SelectItem>
                                        <SelectItem value="present" className="font-mono">Present Tense</SelectItem>
                                        <SelectItem value="future" className="font-mono">Future Tense</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Expected Result</Label>
                                <Input
                                    value={exercise.correctAnswer || ''}
                                    onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                    placeholder="Assuming prompt 'She operates.' -> 'Does she operate?'"
                                    className="font-mono text-sm"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* EXPANSION DRILL: Add element to sentence */}
                {effectiveType === 'expansion_drill' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-teal-500/10 border border-teal-500/30">
                            <p className="font-mono text-xs text-teal-400">
                                ➕ Expansion: Student adds an element to the sentence.
                                Prompt: "I work." (Add: hard) → Result: "I work hard."
                            </p>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Element to Add</Label>
                                <Input
                                    value={exercise.expansionElement || ''}
                                    onChange={(e) => onUpdate({ expansionElement: e.target.value })}
                                    placeholder="hard"
                                    className="font-mono text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Expected Result</Label>
                                <Input
                                    value={exercise.correctAnswer || ''}
                                    onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                    placeholder="I work hard."
                                    className="font-mono text-sm"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* FILL THE GAP: Sentence with blank + Correct word */}
                {effectiveType === 'fill_gap' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-yellow-500/10 border border-yellow-500/30">
                            <p className="font-mono text-xs text-yellow-400">
                                💡 Use ___ in the prompt above for blanks. Student fills in the missing word.
                            </p>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Correct Word(s)</Label>
                                <Input
                                    value={exercise.correctAnswer || ''}
                                    onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                    placeholder="is, was, were..."
                                    className="font-mono text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Wrong Alternatives (optional)</Label>
                                <div className="flex flex-wrap gap-2 p-2 border rounded-md min-h-[40px] bg-background">
                                    {(exercise.alternatives || []).filter(alt => alt.trim()).map((alt, i) => (
                                        <Badge
                                            key={i}
                                            variant="secondary"
                                            className="font-mono text-xs"
                                        >
                                            {alt}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const newAlts = (exercise.alternatives || []).filter((_, idx) => idx !== i);
                                                    onUpdate({ alternatives: newAlts });
                                                }}
                                                className="ml-1 hover:text-destructive"
                                            >
                                                ×
                                            </button>
                                        </Badge>
                                    ))}
                                    <Input
                                        placeholder="Type + Enter..."
                                        className="w-24 h-6 text-xs border-0 p-0 focus-visible:ring-0"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                                                e.preventDefault();
                                                onUpdate({
                                                    alternatives: [
                                                        ...(exercise.alternatives || []),
                                                        e.currentTarget.value.trim(),
                                                    ],
                                                });
                                                e.currentTarget.value = '';
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* PATTERN DRILL: Cue → Response pattern */}
                {effectiveType === 'pattern_drill' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-yellow-500/10 border border-yellow-500/30">
                            <p className="font-mono text-xs text-yellow-400">
                                🔁 Pattern Drill: Student applies the same grammatical pattern repeatedly.
                                Use the prompt as the CUE (e.g., "I / yesterday")
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Expected Response</Label>
                            <Input
                                value={exercise.correctAnswer || ''}
                                onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                placeholder="I went yesterday."
                                className="font-mono text-sm"
                            />
                            <p className="text-xs text-muted-foreground">The complete sentence the student should produce</p>
                        </div>
                    </div>
                )}

                {/* SUBSTITUTION DRILL: Change one element */}
                {effectiveType === 'substitution_drill' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-yellow-500/10 border border-yellow-500/30">
                            <p className="font-mono text-xs text-yellow-400">
                                🔄 Substitution: Student changes ONE element while keeping the structure.
                            </p>
                        </div>

                        {/* Preview of what the student sees */}
                        <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md border border-border/50">
                            <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Preview:</span>
                            <div className="flex items-center gap-2 font-mono text-sm">
                                <span>{exercise.prompt || '(Base Sentence)'}</span>
                                <span className="text-yellow-500 font-bold">→</span>
                                <span className="font-bold">{exercise.substitutionCue || '(Cue)'}</span>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Element to Substitute (Cue)</Label>
                                <Input
                                    value={exercise.substitutionCue || ''}
                                    onChange={(e) => onUpdate({ substitutionCue: e.target.value })}
                                    placeholder="oranges"
                                    className="font-mono text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Expected Result</Label>
                                <Input
                                    value={exercise.correctAnswer || ''}
                                    onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                    placeholder="I eat oranges."
                                    className="font-mono text-sm"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* TRANSLATION: Source → Target language */}
                {effectiveType === 'translation' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-blue-500/10 border border-blue-500/30">
                            <p className="font-mono text-xs text-blue-400">
                                🌐 Translation: Student translates from source language to target language.
                                Use the prompt for the source text.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Correct Translation</Label>
                            <Textarea
                                value={exercise.correctAnswer || ''}
                                onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                placeholder="She is a teacher."
                                className="min-h-[60px] resize-y font-mono text-sm"
                            />
                        </div>
                    </div>
                )}

                {/* ERROR CORRECTION: Find and fix the error */}
                {effectiveType === 'error_correction' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-red-500/10 border border-red-500/30">
                            <p className="font-mono text-xs text-red-400">
                                ❌ Error Correction: Prompt contains an error. Student must find and fix it.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Corrected Sentence</Label>
                            <Input
                                value={exercise.correctAnswer || ''}
                                onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                placeholder="She doesn't like apples."
                                className="font-mono text-sm"
                            />
                        </div>
                    </div>
                )}

                {/* BACKWARD BUILDUP: Build from end */}
                {effectiveType === 'backward_buildup' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-purple-500/10 border border-purple-500/30">
                            <p className="font-mono text-xs text-purple-400">
                                ⬅️ Backward Buildup: Build a long phrase from the end.
                                Put the full phrase in the prompt. Student builds: "morning" → "the morning" → "in the morning" → "get up in the morning"
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Full Phrase (Final Answer)</Label>
                            <Input
                                value={exercise.correctAnswer || ''}
                                onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                placeholder="I usually get up at 7 in the morning."
                                className="font-mono text-sm"
                            />
                        </div>
                    </div>
                )}

                {/* CHAIN DRILL: Each response becomes next cue */}
                {effectiveType === 'chain_drill' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-green-500/10 border border-green-500/30">
                            <p className="font-mono text-xs text-green-400">
                                🔗 Chain Drill: One student's answer becomes the cue for the next.
                                Example: "I like apples." → "I like ___ (student picks new item)"
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Pattern to Follow</Label>
                            <Input
                                value={exercise.correctAnswer || ''}
                                onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                placeholder="I like [any fruit]."
                                className="font-mono text-sm"
                            />
                            <p className="text-xs text-muted-foreground">Use [brackets] for the variable element</p>
                        </div>
                    </div>
                )}

                {/* SPEED DRILL: Quick-fire */}
                {effectiveType === 'speed_drill' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-orange-500/10 border border-orange-500/30">
                            <p className="font-mono text-xs text-orange-400">
                                ⚡ Speed Drill: Fast response required! Set time limit at drill level.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Expected Quick Response</Label>
                            <Input
                                value={exercise.correctAnswer || ''}
                                onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                placeholder="am"
                                className="font-mono text-sm"
                            />
                        </div>
                    </div>
                )}

                {/* MINIMAL PAIRS: Audio discrimination */}
                {effectiveType === 'minimal_pairs' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-cyan-500/10 border border-cyan-500/30">
                            <p className="font-mono text-xs text-cyan-400">
                                👂 Minimal Pairs: Student distinguishes between similar sounds.
                                Format prompt as "ship / sheep" or similar.
                            </p>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Word A Audio</Label>
                                <FileUpload
                                    category="drills"
                                    accept="audio/*"
                                    maxSizeBytes={10 * 1024 * 1024}
                                    value={exercise.audioUrl || undefined}
                                    onChange={(result) => onUpdate({ audioUrl: result?.url || '' })}
                                    showUrlOption={true}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Word B Audio</Label>
                                <FileUpload
                                    category="drills"
                                    accept="audio/*"
                                    maxSizeBytes={10 * 1024 * 1024}
                                    value={exercise.contextAudioUrl || undefined}
                                    onChange={(result) => onUpdate({ contextAudioUrl: result?.url || '' })}
                                    showUrlOption={true}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Correct Answer (which word is played?)</Label>
                            <Input
                                value={exercise.correctAnswer || ''}
                                onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                placeholder="ship"
                                className="font-mono text-sm"
                            />
                        </div>
                    </div>
                )}

                {/* DICTATION: Audio → Write what you hear */}
                {effectiveType === 'dictation' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-indigo-500/10 border border-indigo-500/30">
                            <p className="font-mono text-xs text-indigo-400">
                                📝 Dictation: Student listens and writes what they hear. AUDIO IS REQUIRED.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs text-indigo-400">Audio File (REQUIRED)</Label>
                            <FileUpload
                                category="drills"
                                accept="audio/*"
                                maxSizeBytes={50 * 1024 * 1024}
                                value={exercise.audioUrl || undefined}
                                onChange={(result) => onUpdate({ audioUrl: result?.url || '' })}
                                showUrlOption={true}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Correct Transcription</Label>
                            <Textarea
                                value={exercise.correctAnswer || ''}
                                onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                placeholder="The teacher gave us homework yesterday."
                                className="min-h-[60px] resize-y font-mono text-sm"
                            />
                        </div>
                    </div>
                )}

                {/* SHADOWING: Listen and repeat */}
                {effectiveType === 'shadowing' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-pink-500/10 border border-pink-500/30">
                            <p className="font-mono text-xs text-pink-400">
                                🗣️ Shadowing: Student listens and repeats immediately. AUDIO IS REQUIRED.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs text-pink-400">Audio File (REQUIRED)</Label>
                            <FileUpload
                                category="drills"
                                accept="audio/*"
                                maxSizeBytes={50 * 1024 * 1024}
                                value={exercise.audioUrl || undefined}
                                onChange={(result) => onUpdate({ audioUrl: result?.url || '' })}
                                showUrlOption={true}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Text to Repeat</Label>
                            <Textarea
                                value={exercise.correctAnswer || ''}
                                onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                placeholder="The quick brown fox jumps over the lazy dog."
                                className="min-h-[60px] resize-y font-mono text-sm"
                            />
                        </div>
                    </div>
                )}

                {/* ORDERING: Arrange items in correct sequence */}
                {effectiveType === 'ordering' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-cyan-500/10 border border-cyan-500/30">
                            <p className="font-mono text-xs text-cyan-400">
                                🔢 Ordering: Student arranges items in the correct order.
                                Add items in the CORRECT order below. The system will shuffle them for the student.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">
                                Items (in correct order - drag to reorder)
                            </Label>
                            <DndContext
                                collisionDetection={closestCenter}
                                onDragEnd={(event) => {
                                    const { active, over } = event;
                                    const items = exercise.orderingItems || [];
                                    if (over && active.id !== over.id) {
                                        const oldIndex = items.findIndex(i => i.id === active.id);
                                        const newIndex = items.findIndex(i => i.id === over.id);
                                        onUpdate({
                                            orderingItems: arrayMove(items, oldIndex, newIndex),
                                        });
                                    }
                                }}
                            >
                                <SortableContext
                                    items={(exercise.orderingItems || []).map(i => i.id)}
                                    strategy={verticalListSortingStrategy}
                                >
                                    <div className="space-y-2">
                                        {(exercise.orderingItems || []).map((item, idx) => (
                                            <SortableOrderingItem
                                                key={item.id}
                                                id={item.id}
                                                value={item.text}
                                                onChange={(newValue) => {
                                                    const newItems = [...(exercise.orderingItems || [])];
                                                    newItems[idx] = { ...item, text: newValue };
                                                    onUpdate({ orderingItems: newItems });
                                                }}
                                                onDelete={() => {
                                                    onUpdate({
                                                        orderingItems: (exercise.orderingItems || []).filter((i) => i.id !== item.id),
                                                    });
                                                }}
                                            />
                                        ))}
                                    </div>
                                </SortableContext>
                            </DndContext>

                            <div className="flex gap-2">
                                <Input
                                    placeholder="Add new item (Type + Enter)"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            const val = e.currentTarget.value.trim();
                                            if (val) {
                                                onUpdate({
                                                    orderingItems: [
                                                        ...(exercise.orderingItems || []),
                                                        { id: crypto.randomUUID(), text: val }
                                                    ],
                                                });
                                                e.currentTarget.value = '';
                                            }
                                        }
                                    }}
                                    className="font-mono text-sm"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* MULTIPLE CHOICE: A, B, C, D */}
                {effectiveType === 'multiple_choice' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-green-500/10 border border-green-500/30">
                            <p className="font-mono text-xs text-green-400">
                                🔘 Multiple Choice: Student selects one correct answer from options.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="font-mono text-xs">Answer Options</Label>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                        onUpdate({
                                            alternatives: [...(exercise.alternatives || []), ''],
                                        });
                                    }}
                                    className="font-mono text-xs"
                                >
                                    <Plus className="mr-1 h-3 w-3" />
                                    Add Wrong Option
                                </Button>
                            </div>
                            <div className="space-y-2">
                                {/* Correct answer is always first */}
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="font-mono text-xs bg-green-500/20 text-green-400 border-green-400">
                                        Correct
                                    </Badge>
                                    <Input
                                        value={exercise.correctAnswer || ''}
                                        onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                        placeholder="Correct answer..."
                                        className="flex-1 font-mono text-sm border-green-400/50"
                                    />
                                </div>

                                {/* Wrong options */}
                                {(exercise.alternatives || []).map((alt, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <Badge variant="outline" className="font-mono text-xs">
                                            Wrong
                                        </Badge>
                                        <Input
                                            value={alt}
                                            onChange={(e) => {
                                                const newAlts = [...(exercise.alternatives || [])];
                                                newAlts[i] = e.target.value;
                                                onUpdate({ alternatives: newAlts });
                                            }}
                                            placeholder={`Wrong option ${i + 1}...`}
                                            className="flex-1 font-mono text-sm"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 w-8 p-0"
                                            onClick={() => {
                                                const newAlts = [...(exercise.alternatives || [])];
                                                newAlts.splice(i, 1);
                                                onUpdate({ alternatives: newAlts });
                                            }}
                                        >
                                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                                        </Button>
                                    </div>
                                ))}


                            </div>
                        </div>
                    </div>
                )}

                {/* MATCHING: Pairs of items */}
                {effectiveType === 'matching' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-fuchsia-500/10 border border-fuchsia-500/30">
                            <p className="font-mono text-xs text-fuchsia-400">
                                🧩 Matching: Student matches left items to right items.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="font-mono text-xs">Pairs</Label>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                        onUpdate({
                                            matchingPairs: [...(exercise.matchingPairs || []), { left: '', right: '' }],
                                        });
                                    }}
                                    className="font-mono text-xs"
                                >
                                    <Plus className="mr-1 h-3 w-3" />
                                    Add Pair
                                </Button>
                            </div>
                            <div className="space-y-2">
                                {(exercise.matchingPairs || []).map((pair, idx) => (
                                    <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 sm:p-0 bg-muted/30 sm:bg-transparent rounded-md">
                                        <Input
                                            value={pair.left}
                                            onChange={(e) => {
                                                const newPairs = [...(exercise.matchingPairs || [])];
                                                newPairs[idx] = { ...pair, left: e.target.value };
                                                onUpdate({ matchingPairs: newPairs });
                                            }}
                                            placeholder="Left side"
                                            className="font-mono text-sm flex-1"
                                        />
                                        <span className="text-muted-foreground text-center hidden sm:block">↔</span>
                                        <span className="text-muted-foreground text-center sm:hidden">↕</span>
                                        <Input
                                            value={pair.right}
                                            onChange={(e) => {
                                                const newPairs = [...(exercise.matchingPairs || [])];
                                                newPairs[idx] = { ...pair, right: e.target.value };
                                                onUpdate({ matchingPairs: newPairs });
                                            }}
                                            placeholder="Right side"
                                            className="font-mono text-sm flex-1"
                                        />
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => {
                                                const newPairs = (exercise.matchingPairs || []).filter((_, i) => i !== idx);
                                                onUpdate({ matchingPairs: newPairs });
                                            }}
                                            className="self-end sm:self-center"
                                        >
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </div>
                                ))}

                            </div>
                        </div>
                    </div>
                )}

                {/* TRUE/FALSE: Binary choice */}
                {effectiveType === 'true_false' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/30">
                            <p className="font-mono text-xs text-emerald-400">
                                ✅/❌ True/False: Student determines if the statement in the prompt is true or false.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Correct Answer</Label>
                            <Select
                                value={exercise.correctAnswer || 'true'}
                                onValueChange={(value) => onUpdate({ correctAnswer: value })}
                            >
                                <SelectTrigger className="font-mono text-sm w-full md:w-[200px]">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="true" className="font-mono">True</SelectItem>
                                    <SelectItem value="false" className="font-mono">False</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                )}

                {/* FREE RESPONSE: Open text with AI feedback */}
                {effectiveType === 'free_response' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-blue-500/10 border border-blue-500/30">
                            <p className="font-mono text-xs text-blue-400">
                                🤖 Free Response: Student writes freely. AI analyzes the response based on the prompt context.
                            </p>
                        </div>
                        <div className="space-y-2 rounded-md border p-3 bg-muted/20">
                            <Label className="font-mono text-xs font-semibold flex items-center gap-2">
                                <FileText className="h-3 w-3" />
                                Media Context (What the student writes about)
                            </Label>

                            <div className="grid gap-4 sm:grid-cols-2">
                                {/* Image */}
                                <div className="space-y-1">
                                    <Label className="font-mono text-[10px] text-muted-foreground flex items-center gap-1">
                                        <Image className="h-3 w-3" /> Image
                                    </Label>
                                    <FileUpload
                                        category="drills"
                                        accept="image/*"
                                        maxSizeBytes={5 * 1024 * 1024}
                                        value={exercise.imageUrl || undefined}
                                        onChange={(result) => onUpdate({ imageUrl: result?.url || '' })}
                                        showUrlOption={true}
                                    />
                                </div>

                                {/* YouTube */}
                                <div className="space-y-1">
                                    <Label className="font-mono text-[10px] text-muted-foreground flex items-center gap-1">
                                        <Youtube className="h-3 w-3" /> YouTube Link
                                    </Label>
                                    <Input
                                        value={exercise.youtubeUrl || ''}
                                        onChange={(e) => onUpdate({ youtubeUrl: e.target.value })}
                                        placeholder="https://youtube.com/watch?v=..."
                                        className="h-9 font-mono text-xs"
                                    />
                                </div>

                                {/* Audio */}
                                <div className="space-y-1">
                                    <Label className="font-mono text-[10px] text-muted-foreground flex items-center gap-1">
                                        <Music className="h-3 w-3" /> Audio File
                                    </Label>
                                    <FileUpload
                                        category="drills"
                                        accept="audio/*"
                                        maxSizeBytes={20 * 1024 * 1024}
                                        value={exercise.contextAudioUrl || undefined}
                                        onChange={(result) => onUpdate({ contextAudioUrl: result?.url || '' })}
                                        showUrlOption={true}
                                    />
                                </div>

                                {/* Video File */}
                                <div className="space-y-1">
                                    <Label className="font-mono text-[10px] text-muted-foreground flex items-center gap-1">
                                        <Video className="h-3 w-3" /> Video File
                                    </Label>
                                    <FileUpload
                                        category="drills"
                                        accept="video/*"
                                        maxSizeBytes={50 * 1024 * 1024}
                                        value={exercise.contextVideoUrl || undefined}
                                        onChange={(result) => onUpdate({ contextVideoUrl: result?.url || '' })}
                                        showUrlOption={true}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="font-mono text-xs">
                                Sample/Model Answer (optional, for AI reference)
                            </Label>
                            <Textarea
                                value={exercise.correctAnswer || ''}
                                onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                placeholder="Provide an example of a good answer for AI reference..."
                                className="min-h-[60px] resize-y font-mono text-sm"
                            />
                            <p className="text-xs text-muted-foreground font-mono">
                                The AI will compare student responses to this model answer if provided.
                            </p>
                        </div>
                    </div>
                )}

                {/* SPEAKING: Oral response with AI analysis */}
                {effectiveType === 'speaking' && (
                    <div className="space-y-3">
                        <div className="p-2 rounded bg-cyan-500/10 border border-cyan-500/30">
                            <p className="font-mono text-xs text-cyan-400">
                                🎙️ Speaking Task: Student records an oral response.
                                AI analyzes pronunciation, fluency, and content relevance.
                            </p>
                        </div>
                        <div className="space-y-2 rounded-md border p-3 bg-muted/20">
                            <Label className="font-mono text-xs font-semibold flex items-center gap-2">
                                <FileText className="h-3 w-3" />
                                Media Context (What the student speaks about)
                            </Label>

                            <div className="grid gap-4 sm:grid-cols-2">
                                {/* Image */}
                                <div className="space-y-1">
                                    <Label className="font-mono text-[10px] text-muted-foreground flex items-center gap-1">
                                        <Image className="h-3 w-3" /> Image
                                    </Label>
                                    <FileUpload
                                        category="drills"
                                        accept="image/*"
                                        maxSizeBytes={5 * 1024 * 1024}
                                        value={exercise.imageUrl || undefined}
                                        onChange={(result) => onUpdate({ imageUrl: result?.url || '' })}
                                        showUrlOption={true}
                                    />
                                </div>

                                {/* YouTube */}
                                <div className="space-y-1">
                                    <Label className="font-mono text-[10px] text-muted-foreground flex items-center gap-1">
                                        <Youtube className="h-3 w-3" /> YouTube Link
                                    </Label>
                                    <Input
                                        value={exercise.youtubeUrl || ''}
                                        onChange={(e) => onUpdate({ youtubeUrl: e.target.value })}
                                        placeholder="https://youtube.com/watch?v=..."
                                        className="h-9 font-mono text-xs"
                                    />
                                </div>

                                {/* Audio */}
                                <div className="space-y-1">
                                    <Label className="font-mono text-[10px] text-muted-foreground flex items-center gap-1">
                                        <Music className="h-3 w-3" /> Audio File
                                    </Label>
                                    <FileUpload
                                        category="drills"
                                        accept="audio/*"
                                        maxSizeBytes={20 * 1024 * 1024}
                                        value={exercise.contextAudioUrl || undefined}
                                        onChange={(result) => onUpdate({ contextAudioUrl: result?.url || '' })}
                                        showUrlOption={true}
                                    />
                                </div>

                                {/* Video File */}
                                <div className="space-y-1">
                                    <Label className="font-mono text-[10px] text-muted-foreground flex items-center gap-1">
                                        <Video className="h-3 w-3" /> Video File
                                    </Label>
                                    <FileUpload
                                        category="drills"
                                        accept="video/*"
                                        maxSizeBytes={50 * 1024 * 1024}
                                        value={exercise.contextVideoUrl || undefined}
                                        onChange={(result) => onUpdate({ contextVideoUrl: result?.url || '' })}
                                        showUrlOption={true}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="font-mono text-xs">
                                Sample/Model Response (Script for AI reference)
                            </Label>
                            <Textarea
                                value={exercise.correctAnswer || ''}
                                onChange={(e) => onUpdate({ correctAnswer: e.target.value })}
                                placeholder="Write the ideal oral response here..."
                                className="min-h-[60px] resize-y font-mono text-sm"
                            />
                            <p className="text-xs text-muted-foreground font-mono">
                                Used by AI to evaluate content accuracy and vocabulary usage.
                            </p>
                        </div>
                    </div>
                )}








                <div className="space-y-2">
                    <Label className="font-mono text-xs">
                        Explanation (optional)
                    </Label>
                    <Textarea
                        value={exercise.explanation || ''}
                        onChange={(e) =>
                            onUpdate({
                                explanation: e.target.value,
                            })
                        }
                        placeholder="Why is this the correct answer..."
                        className="min-h-[40px] resize-none font-mono text-sm"
                    />
                </div>

                {/* Additional Media Fields */}
                <Collapsible>
                    <CollapsibleTrigger asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="font-mono text-xs gap-2 p-0 h-auto hover:bg-transparent text-muted-foreground"
                        >
                            <ChevronDown className="h-3 w-3" />
                            Additional Media (Image, Video, Audio)
                        </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="mt-3 space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                                <Label className="font-mono text-xs">
                                    <Image className="h-3 w-3 inline mr-1" />
                                    Exercise Image
                                </Label>
                                <FileUpload
                                    category="drills"
                                    accept="image/*"
                                    maxSizeBytes={10 * 1024 * 1024}
                                    value={exercise.imageUrl || undefined}
                                    onChange={(result) => {
                                        onUpdate({
                                            imageUrl: result?.url || '',
                                        });
                                    }}
                                    showUrlOption={true}
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="font-mono text-xs">
                                    <Video className="h-3 w-3 inline mr-1" />
                                    Exercise Video
                                </Label>
                                <FileUpload
                                    category="drills"
                                    accept="video/*"
                                    maxSizeBytes={100 * 1024 * 1024}
                                    value={exercise.videoUrl || undefined}
                                    onChange={(result) => {
                                        onUpdate({
                                            videoUrl: result?.url || '',
                                        });
                                    }}
                                    showUrlOption={true}
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label className="font-mono text-xs">
                                <FileText className="h-3 w-3 inline mr-1" />
                                Context Text (passage, reading, etc.)
                            </Label>
                            <Textarea
                                value={exercise.contextText || ''}
                                onChange={(e) =>
                                    onUpdate({
                                        contextText: e.target.value,
                                    })
                                }
                                placeholder="Add a reading passage or context text that the exercise is based on..."
                                className="min-h-[60px] resize-y font-mono text-xs"
                            />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                                <Label className="font-mono text-xs">
                                    <Music className="h-3 w-3 inline mr-1" />
                                    Context Audio
                                </Label>
                                <FileUpload
                                    category="drills"
                                    accept="audio/*"
                                    maxSizeBytes={50 * 1024 * 1024}
                                    value={exercise.contextAudioUrl || undefined}
                                    onChange={(result) => {
                                        onUpdate({
                                            contextAudioUrl: result?.url || '',
                                        });
                                    }}
                                    showUrlOption={true}
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="font-mono text-xs">
                                    <Video className="h-3 w-3 inline mr-1" />
                                    Context Video
                                </Label>
                                <FileUpload
                                    category="drills"
                                    accept="video/*"
                                    maxSizeBytes={100 * 1024 * 1024}
                                    value={exercise.contextVideoUrl || undefined}
                                    onChange={(result) => {
                                        onUpdate({
                                            contextVideoUrl: result?.url || '',
                                        });
                                    }}
                                    showUrlOption={true}
                                />
                            </div>
                        </div>
                    </CollapsibleContent>
                </Collapsible>
            </CardContent>
        </Card >
    );
}
