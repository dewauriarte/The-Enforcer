'use client';

import { Plus, Trash2, GripVertical, ChevronDown, ChevronUp, Image as ImageIcon, Music } from 'lucide-react';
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
import { SortableOrderingItem } from '@/components/admin/sortable-ordering-item';
import { FileUpload } from '@/components/ui/file-upload';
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
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import type { QuizQuestion, QuestionType, ErrorCategory } from '@/types';

// ============================================
// CONSTANTS
// ============================================

export const questionTypes: { value: QuestionType; label: string; icon: string; description: string }[] = [
    { value: 'multiple_choice', label: 'Multiple Choice', icon: '☑️', description: 'Single correct answer from 2-6 options' },
    { value: 'multiple_select', label: 'Multiple Select', icon: '✅', description: 'Multiple correct answers (check all that apply)' },
    { value: 'true_false', label: 'True/False', icon: '✓✗', description: 'Binary true or false statement' },
    { value: 'fill_blank', label: 'Fill in the Blank', icon: '✏️', description: 'Complete sentence with missing word(s)' },
    { value: 'short_answer', label: 'Short Answer', icon: '💬', description: 'Free text response with keyword matching' },
    { value: 'matching', label: 'Matching', icon: '🔗', description: 'Connect pairs of items (vocabulary, concepts)' },
    { value: 'ordering', label: 'Ordering', icon: '📋', description: 'Arrange items in correct sequence' },
    { value: 'audio_response', label: 'Audio Response', icon: '🎤', description: 'Record spoken answer for evaluation' },
    { value: 'slider', label: 'Slider (Guess Number)', icon: '🎚️', description: 'Estimate a value on a numeric scale' },
    { value: 'poll', label: 'Poll (Opinion)', icon: '📊', description: 'Gather opinions (no correct answer)' },
    { value: 'categorize', label: 'Categorize/Sort', icon: '📁', description: 'Sort items into 2+ categories' },
    { value: 'hotspot', label: 'Hotspot (Image Click)', icon: '🎯', description: 'Click correct area on an image' },
];

const errorCategories: { value: ErrorCategory; label: string }[] = [
    { value: 'articles', label: 'Articles' },
    { value: 'prepositions', label: 'Prepositions' },
    { value: 'tense', label: 'Tenses' },
    { value: 'word_order', label: 'Word Order' },
    { value: 'collocation', label: 'Collocations' },
    { value: 'pronunciation', label: 'Pronunciation' },
    { value: 'register', label: 'Register' },
    { value: 'cohesion', label: 'Cohesion' },
    { value: 'other', label: 'Other' },
];

// ============================================
// PROPS
// ============================================

interface QuestionEditorProps {
    question: QuizQuestion;
    index: number;
    questions: QuizQuestion[];
    expanded: boolean;
    onToggleExpand: () => void;
    onUpdate: (id: string, updates: Partial<QuizQuestion>) => void;
    onRemove: (id: string) => void;
    onMove: (index: number, direction: 'up' | 'down') => void;
    onUpdateOption: (questionId: string, optionIndex: number, value: string) => void;
    onUpdateOptionImage: (questionId: string, optionIndex: number, url: string | undefined) => void;
    onAddOption: (questionId: string) => void;
    onRemoveOption: (questionId: string, optionIndex: number) => void;
    speedBonusEnabled: boolean;
    defaultQuestionTime?: number;
    expandedOptionImages: Record<string, boolean>;
    onToggleOptionImage: (key: string) => void;
}

export function QuestionEditor({
    question,
    index,
    questions,
    expanded,
    onToggleExpand,
    onUpdate,
    onRemove,
    onMove,
    onUpdateOption,
    onUpdateOptionImage,
    onAddOption,
    onRemoveOption,
    speedBonusEnabled,
    defaultQuestionTime,
    expandedOptionImages,
    onToggleOptionImage,
}: QuestionEditorProps) {
    const sensors = useSensors(useSensor(PointerSensor));

    const handleOrderingDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;
        if (!question.orderingItems) return;

        const activeIndex = parseInt(String(active.id).split('-').pop() || '-1');
        const overIndex = parseInt(String(over.id).split('-').pop() || '-1');

        if (activeIndex !== -1 && overIndex !== -1) {
            const newItems = arrayMove(question.orderingItems, activeIndex, overIndex);
            onUpdate(question.id, { orderingItems: newItems });
        }
    };

    return (
        <Card className={`overflow-hidden ${expanded ? 'border-terminal-cyan' : ''}`}>
            {/* Question Header */}
            <CardHeader
                className="cursor-pointer pb-2"
                onClick={onToggleExpand}
            >
                <div className="flex items-center justify-between w-full overflow-hidden">
                    <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
                        <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <Badge variant="outline" className="font-mono text-xs flex-shrink-0">
                            Q{index + 1}
                        </Badge>
                        <span className="truncate font-mono text-sm min-w-0">
                            {question.question || 'Untitled question'}
                        </span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Button type="button" variant="ghost" size="icon-sm" onClick={(e) => { e.stopPropagation(); onMove(index, 'up'); }} disabled={index === 0}>
                            <ChevronUp className="h-3 w-3" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon-sm" onClick={(e) => { e.stopPropagation(); onMove(index, 'down'); }} disabled={index === questions.length - 1}>
                            <ChevronDown className="h-3 w-3" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon-sm" onClick={(e) => { e.stopPropagation(); onRemove(question.id); }} className="text-terminal-red hover:text-terminal-red" disabled={questions.length <= 1}>
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    </div>
                </div>
            </CardHeader>

            {expanded && (
                <CardContent className="space-y-4">
                    {/* Type & Category selectors */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Question Type</Label>
                            <Select
                                value={question.type}
                                onValueChange={(v) => {
                                    const newType = v as QuestionType;
                                    const updates: Partial<QuizQuestion> = {
                                        type: newType,
                                        options: undefined,
                                        optionImages: undefined,
                                        optionAudios: undefined,
                                        matchingPairs: undefined,
                                        orderingItems: undefined,
                                        sliderMin: undefined,
                                        sliderMax: undefined,
                                        sliderStep: undefined,
                                        sliderCorrectValue: undefined,
                                        sliderTolerance: undefined,
                                        categories: undefined,
                                        categoryItems: undefined,
                                        hotspotImageUrl: undefined,
                                        hotspotCoordinates: undefined,
                                        isPoll: undefined,
                                    };
                                    if (newType === 'multiple_choice' || newType === 'multiple_select') {
                                        updates.options = ['', '', '', ''];
                                        updates.correctAnswer = newType === 'multiple_select' ? [] : '';
                                    } else if (newType === 'matching') {
                                        updates.matchingPairs = [{ left: '', right: '' }, { left: '', right: '' }];
                                    } else if (newType === 'ordering') {
                                        updates.orderingItems = ['', '', ''];
                                    } else if (newType === 'true_false') {
                                        updates.correctAnswer = 'True';
                                    } else if (newType === 'categorize') {
                                        updates.categories = ['Category 1', 'Category 2'];
                                        updates.categoryItems = [{ item: '', category: '' }];
                                        updates.correctAnswer = '';
                                    } else if (newType === 'poll') {
                                        updates.isPoll = true;
                                        updates.correctAnswer = '';
                                        updates.points = 0;
                                        updates.bonusTimePoints = false;
                                        updates.options = ['', ''];
                                    } else if (newType === 'slider') {
                                        updates.sliderMin = 0;
                                        updates.sliderMax = 100;
                                        updates.sliderStep = 1;
                                        updates.sliderTolerance = 0;
                                        updates.sliderCorrectValue = undefined;
                                        updates.correctAnswer = '';
                                    } else if (newType === 'hotspot') {
                                        updates.hotspotImageUrl = question.questionImageUrl;
                                        updates.correctAnswer = '';
                                    }
                                    if (question.type === 'poll' && newType !== 'poll') {
                                        updates.points = Math.max(1, question.points || 1);
                                        if (updates.bonusTimePoints === undefined) {
                                            updates.bonusTimePoints = speedBonusEnabled;
                                        }
                                    }
                                    onUpdate(question.id, updates);
                                }}
                            >
                                <SelectTrigger className="font-mono text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {questionTypes.map((t) => (
                                        <SelectItem key={t.value} value={t.value}>
                                            <span className="flex items-center gap-2">
                                                <span>{t.icon}</span>
                                                <span>{t.label}</span>
                                            </span>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-[10px] font-mono text-muted-foreground">
                                {questionTypes.find(t => t.value === question.type)?.description}
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Error Category (optional)</Label>
                            <Select
                                value={question.category || undefined}
                                onValueChange={(v) => onUpdate(question.id, { category: v as ErrorCategory })}
                            >
                                <SelectTrigger className="font-mono text-sm">
                                    <SelectValue placeholder="Select..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {errorCategories.map((c) => (
                                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-xs text-muted-foreground font-mono">
                                Tags this question for Error Bank analytics and targeted drills
                            </p>
                        </div>
                    </div>

                    {/* Question text */}
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Question</Label>
                        <Textarea
                            value={question.question}
                            onChange={(e) => onUpdate(question.id, { question: e.target.value })}
                            placeholder="Enter question text..."
                            className="min-h-[60px] resize-none font-mono text-sm"
                        />
                    </div>

                    {/* Media uploads */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="font-mono text-xs flex items-center gap-2">
                                <ImageIcon className="h-3 w-3" /> Question Image
                            </Label>
                            <FileUpload
                                category="quizzes"
                                accept="image/*"
                                maxSizeBytes={5 * 1024 * 1024}
                                value={question.questionImageUrl || undefined}
                                onChange={(result) => onUpdate(question.id, {
                                    questionImageUrl: result ? result.url : undefined,
                                    hotspotImageUrl: question.type === 'hotspot' ? (result ? result.url : undefined) : question.hotspotImageUrl,
                                })}
                                showUrlOption
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs flex items-center gap-2">
                                <Music className="h-3 w-3" /> Question Audio
                            </Label>
                            <FileUpload
                                category="quizzes"
                                accept="audio/*"
                                maxSizeBytes={10 * 1024 * 1024}
                                value={question.questionAudioUrl || undefined}
                                onChange={(result) => onUpdate(question.id, { questionAudioUrl: result ? result.url : undefined })}
                                showUrlOption
                            />
                        </div>
                    </div>

                    {/* ========== TYPE-SPECIFIC EDITORS ========== */}

                    {/* Multiple Choice */}
                    {question.type === 'multiple_choice' && (
                        <OptionsEditor question={question} onUpdateOption={onUpdateOption} onUpdateOptionImage={onUpdateOptionImage} onAddOption={onAddOption} onRemoveOption={onRemoveOption} expandedOptionImages={expandedOptionImages} onToggleOptionImage={onToggleOptionImage} label="Answer Options (select correct answer)" />
                    )}

                    {/* Multiple Select */}
                    {question.type === 'multiple_select' && (
                        <MultiSelectEditor question={question} onUpdate={onUpdate} onUpdateOption={onUpdateOption} onUpdateOptionImage={onUpdateOptionImage} onAddOption={onAddOption} onRemoveOption={onRemoveOption} expandedOptionImages={expandedOptionImages} onToggleOptionImage={onToggleOptionImage} />
                    )}

                    {/* Matching */}
                    {question.type === 'matching' && (
                        <MatchingEditor question={question} onUpdate={onUpdate} />
                    )}

                    {/* Ordering */}
                    {question.type === 'ordering' && (
                        <OrderingEditor question={question} onUpdate={onUpdate} sensors={sensors} onDragEnd={handleOrderingDragEnd} />
                    )}

                    {/* Audio Response */}
                    {question.type === 'audio_response' && (
                        <div className="p-3 border border-dashed border-terminal-cyan/50 rounded-md">
                            <p className="text-xs text-muted-foreground font-mono">
                                Audio response questions require the student to record an audio answer.
                                Enter the expected answer or key phrases in the &quot;Correct Answer&quot; field below.
                            </p>
                        </div>
                    )}

                    {/* Categorize */}
                    {question.type === 'categorize' && (
                        <CategorizeEditor question={question} onUpdate={onUpdate} />
                    )}

                    {/* Poll */}
                    {question.type === 'poll' && (
                        <>
                            <OptionsEditor question={question} onUpdateOption={onUpdateOption} onUpdateOptionImage={onUpdateOptionImage} onAddOption={onAddOption} onRemoveOption={onRemoveOption} expandedOptionImages={expandedOptionImages} onToggleOptionImage={onToggleOptionImage} label="Poll Options" />
                            <div className="p-3 border border-dashed border-terminal-cyan/50 rounded-md">
                                <p className="text-xs text-muted-foreground font-mono">
                                    📊 Poll questions are opinion-based. Add options above - there is no &quot;correct&quot; answer.
                                    Results will show distribution of student responses.
                                </p>
                            </div>
                        </>
                    )}

                    {/* Slider */}
                    {question.type === 'slider' && (
                        <SliderEditor question={question} onUpdate={onUpdate} />
                    )}

                    {/* Hotspot */}
                    {question.type === 'hotspot' && (
                        <HotspotEditor question={question} onUpdate={onUpdate} />
                    )}

                    {/* ========== ANSWER / POINTS / DIFFICULTY ========== */}
                    <AnswerSection question={question} onUpdate={onUpdate} speedBonusEnabled={speedBonusEnabled} defaultQuestionTime={defaultQuestionTime} />
                </CardContent>
            )}
        </Card>
    );
}

// ============================================
// SUB-COMPONENTS (internal to question editor)
// ============================================

function OptionsEditor({ question, onUpdateOption, onUpdateOptionImage, onAddOption, onRemoveOption, expandedOptionImages, onToggleOptionImage, label }: {
    question: QuizQuestion;
    onUpdateOption: (qid: string, idx: number, val: string) => void;
    onUpdateOptionImage: (qid: string, idx: number, url: string | undefined) => void;
    onAddOption: (qid: string) => void;
    onRemoveOption: (qid: string, idx: number) => void;
    expandedOptionImages: Record<string, boolean>;
    onToggleOptionImage: (key: string) => void;
    label: string;
}) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label className="font-mono text-xs">{label}</Label>
                <Button type="button" variant="ghost" size="sm" onClick={() => onAddOption(question.id)} className="font-mono text-xs">
                    <Plus className="mr-1 h-3 w-3" /> Add Option
                </Button>
            </div>
            {question.options?.map((option, optIndex) => (
                <div key={optIndex} className="space-y-1">
                    <div className="flex items-center gap-2">
                        <Input value={option} onChange={(e) => onUpdateOption(question.id, optIndex, e.target.value)} placeholder={`Option ${optIndex + 1}`} className="font-mono text-sm" />
                        <Button type="button" variant={question.optionImages?.[optIndex] ? "secondary" : "ghost"} size="icon-sm" onClick={() => onToggleOptionImage(`${question.id}-${optIndex}`)} title={question.optionImages?.[optIndex] ? "Edit Image" : "Add Image"}>
                            <ImageIcon className="h-3 w-3" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon-sm" onClick={() => onRemoveOption(question.id, optIndex)} disabled={(question.options?.length || 0) <= 2}>
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    </div>
                    {(expandedOptionImages[`${question.id}-${optIndex}`] || question.optionImages?.[optIndex]) && (
                        <div className="pl-1 pb-2">
                            <FileUpload category="quizzes" accept="image/*" maxSizeBytes={2 * 1024 * 1024} value={question.optionImages?.[optIndex] || undefined} onChange={(result) => onUpdateOptionImage(question.id, optIndex, result ? result.url : undefined)} showUrlOption />
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

function MultiSelectEditor({ question, onUpdate, onUpdateOption, onUpdateOptionImage, onAddOption, onRemoveOption, expandedOptionImages, onToggleOptionImage }: {
    question: QuizQuestion;
    onUpdate: (id: string, updates: Partial<QuizQuestion>) => void;
    onUpdateOption: (qid: string, idx: number, val: string) => void;
    onUpdateOptionImage: (qid: string, idx: number, url: string | undefined) => void;
    onAddOption: (qid: string) => void;
    onRemoveOption: (qid: string, idx: number) => void;
    expandedOptionImages: Record<string, boolean>;
    onToggleOptionImage: (key: string) => void;
}) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label className="font-mono text-xs">Options (check correct answers)</Label>
                <Button type="button" variant="ghost" size="sm" onClick={() => onAddOption(question.id)} className="font-mono text-xs">
                    <Plus className="mr-1 h-3 w-3" /> Add Option
                </Button>
            </div>
            {question.options?.map((option, optIndex) => (
                <div key={optIndex} className="space-y-1">
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={Array.isArray(question.correctAnswer) && question.correctAnswer.includes(option)}
                            onChange={(e) => {
                                const currentAnswers = Array.isArray(question.correctAnswer) ? question.correctAnswer : [];
                                const newAnswers = e.target.checked ? [...currentAnswers, option] : currentAnswers.filter(a => a !== option);
                                onUpdate(question.id, { correctAnswer: newAnswers });
                            }}
                            className="h-4 w-4 rounded border-terminal-cyan"
                        />
                        <Input
                            value={option}
                            onChange={(e) => {
                                const oldValue = option;
                                onUpdateOption(question.id, optIndex, e.target.value);
                                if (Array.isArray(question.correctAnswer) && question.correctAnswer.includes(oldValue)) {
                                    const newAnswers = question.correctAnswer.map(a => a === oldValue ? e.target.value : a);
                                    onUpdate(question.id, { correctAnswer: newAnswers });
                                }
                            }}
                            placeholder={`Option ${optIndex + 1}`}
                            className="font-mono text-sm"
                        />
                        <Button type="button" variant={question.optionImages?.[optIndex] ? "secondary" : "ghost"} size="icon-sm" onClick={() => onToggleOptionImage(`${question.id}-${optIndex}`)} title={question.optionImages?.[optIndex] ? "Edit Image" : "Add Image"}>
                            <ImageIcon className="h-3 w-3" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon-sm" onClick={() => onRemoveOption(question.id, optIndex)} disabled={(question.options?.length || 0) <= 2}>
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    </div>
                    {(expandedOptionImages[`${question.id}-${optIndex}`] || question.optionImages?.[optIndex]) && (
                        <div className="pl-6 pb-2">
                            <FileUpload category="quizzes" accept="image/*" maxSizeBytes={2 * 1024 * 1024} value={question.optionImages?.[optIndex] || undefined} onChange={(result) => onUpdateOptionImage(question.id, optIndex, result ? result.url : undefined)} showUrlOption />
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

function MatchingEditor({ question, onUpdate }: { question: QuizQuestion; onUpdate: (id: string, u: Partial<QuizQuestion>) => void }) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label className="font-mono text-xs">Matching Pairs (Left → Right)</Label>
                <Button type="button" variant="ghost" size="sm" onClick={() => onUpdate(question.id, { matchingPairs: [...(question.matchingPairs || []), { left: '', right: '' }] })} className="font-mono text-xs">
                    <Plus className="mr-1 h-3 w-3" /> Add Pair
                </Button>
            </div>
            {(question.matchingPairs || []).map((pair, i) => (
                <div key={i} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 sm:p-0 bg-muted/30 sm:bg-transparent rounded-md">
                    <Input value={pair.left} onChange={(e) => { const p = [...(question.matchingPairs || [])]; p[i] = { ...p[i], left: e.target.value }; onUpdate(question.id, { matchingPairs: p }); }} placeholder="Left item" className="font-mono text-sm flex-1" />
                    <span className="text-muted-foreground text-center hidden sm:block">→</span>
                    <span className="text-muted-foreground text-center sm:hidden">↓</span>
                    <Input value={pair.right} onChange={(e) => { const p = [...(question.matchingPairs || [])]; p[i] = { ...p[i], right: e.target.value }; onUpdate(question.id, { matchingPairs: p }); }} placeholder="Right item" className="font-mono text-sm flex-1" />
                    <Button type="button" variant="ghost" size="icon-sm" onClick={() => onUpdate(question.id, { matchingPairs: (question.matchingPairs || []).filter((_, idx) => idx !== i) })} disabled={(question.matchingPairs?.length || 0) <= 2} className="self-end sm:self-center">
                        <Trash2 className="h-3 w-3" />
                    </Button>
                </div>
            ))}
        </div>
    );
}

function OrderingEditor({ question, onUpdate, sensors, onDragEnd }: { question: QuizQuestion; onUpdate: (id: string, u: Partial<QuizQuestion>) => void; sensors: ReturnType<typeof useSensors>; onDragEnd: (e: DragEndEvent) => void }) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label className="font-mono text-xs">Items (in correct order - drag to reorder)</Label>
                <Button type="button" variant="ghost" size="sm" onClick={() => onUpdate(question.id, { orderingItems: [...(question.orderingItems || []), ''] })} className="font-mono text-xs">
                    <Plus className="mr-1 h-3 w-3" /> Add Item
                </Button>
            </div>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                <SortableContext items={(question.orderingItems || []).map((_, i) => `order-${question.id}-${i}`)} strategy={verticalListSortingStrategy}>
                    {(question.orderingItems || []).map((item, i) => (
                        <SortableOrderingItem key={`order-${question.id}-${i}`} id={`order-${question.id}-${i}`} value={item} onChange={(v) => { const items = [...(question.orderingItems || [])]; items[i] = v; onUpdate(question.id, { orderingItems: items }); }} onDelete={() => onUpdate(question.id, { orderingItems: (question.orderingItems || []).filter((_, idx) => idx !== i) })} placeholder={`Item ${i + 1}`} />
                    ))}
                </SortableContext>
            </DndContext>
            <p className="text-xs text-muted-foreground font-mono">Use ↑↓ arrows to set correct order. Items will be shuffled for students.</p>
        </div>
    );
}

function CategorizeEditor({ question, onUpdate }: { question: QuizQuestion; onUpdate: (id: string, u: Partial<QuizQuestion>) => void }) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label className="font-mono text-xs">Categories</Label>
                <Button type="button" variant="ghost" size="sm" onClick={() => onUpdate(question.id, { categories: [...(question.categories || []), ''] })} className="font-mono text-xs">
                    <Plus className="mr-1 h-3 w-3" /> Add Category
                </Button>
            </div>
            <div className="flex flex-wrap gap-2">
                {(question.categories || []).map((cat, i) => (
                    <div key={i} className="flex items-center gap-1">
                        <Input value={cat} onChange={(e) => { const c = [...(question.categories || [])]; c[i] = e.target.value; onUpdate(question.id, { categories: c }); }} placeholder={`Category ${i + 1}`} className="font-mono text-sm w-32" />
                        <Button type="button" variant="ghost" size="icon-sm" onClick={() => onUpdate(question.id, { categories: (question.categories || []).filter((_, idx) => idx !== i) })} disabled={(question.categories?.length || 0) <= 2}>
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    </div>
                ))}
            </div>
            <div className="flex items-center justify-between mt-4">
                <Label className="font-mono text-xs">Items to Sort</Label>
                <Button type="button" variant="ghost" size="sm" onClick={() => onUpdate(question.id, { categoryItems: [...(question.categoryItems || []), { item: '', category: '' }] })} className="font-mono text-xs">
                    <Plus className="mr-1 h-3 w-3" /> Add Item
                </Button>
            </div>
            {(question.categoryItems || []).map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                    <Input value={item.item || ''} onChange={(e) => { const items = [...(question.categoryItems || [])]; items[i] = { ...items[i], item: e.target.value }; onUpdate(question.id, { categoryItems: items }); }} placeholder="Item name" className="font-mono text-sm flex-1" />
                    <Select value={item.category || ''} onValueChange={(v) => { const items = [...(question.categoryItems || [])]; items[i] = { ...items[i], category: v }; onUpdate(question.id, { categoryItems: items }); }}>
                        <SelectTrigger className="w-32 font-mono text-xs"><SelectValue placeholder="Category" /></SelectTrigger>
                        <SelectContent>
                            {(question.categories || []).filter(c => c).map((cat, ci) => (
                                <SelectItem key={ci} value={cat}>{cat}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button type="button" variant="ghost" size="icon-sm" onClick={() => onUpdate(question.id, { categoryItems: (question.categoryItems || []).filter((_, idx) => idx !== i) })} disabled={(question.categoryItems?.length || 0) <= 1}>
                        <Trash2 className="h-3 w-3" />
                    </Button>
                </div>
            ))}
        </div>
    );
}

function SliderEditor({ question, onUpdate }: { question: QuizQuestion; onUpdate: (id: string, u: Partial<QuizQuestion>) => void }) {
    return (
        <div className="space-y-3">
            <Label className="font-mono text-xs">Slider Settings</Label>
            <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                    <Label className="font-mono text-xs text-muted-foreground">Min Value</Label>
                    <Input type="number" value={question.sliderMin ?? 0} onChange={(e) => onUpdate(question.id, { sliderMin: parseInt(e.target.value) || 0 })} className="font-mono text-sm" />
                </div>
                <div className="space-y-1">
                    <Label className="font-mono text-xs text-muted-foreground">Max Value</Label>
                    <Input type="number" value={question.sliderMax ?? 100} onChange={(e) => onUpdate(question.id, { sliderMax: parseInt(e.target.value) || 100 })} className="font-mono text-sm" />
                </div>
                <div className="space-y-1">
                    <Label className="font-mono text-xs text-muted-foreground">Correct Value</Label>
                    <Input type="number" value={question.sliderCorrectValue ?? ''} onChange={(e) => onUpdate(question.id, { sliderCorrectValue: parseInt(e.target.value) || undefined })} className="font-mono text-sm" />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                    <Label className="font-mono text-xs text-muted-foreground">Step (increment)</Label>
                    <Input type="number" value={question.sliderStep ?? 1} onChange={(e) => onUpdate(question.id, { sliderStep: parseInt(e.target.value) || 1 })} className="font-mono text-sm" />
                </div>
                <div className="space-y-1">
                    <Label className="font-mono text-xs text-muted-foreground">Tolerance (±)</Label>
                    <Input type="number" value={question.sliderTolerance ?? 0} onChange={(e) => onUpdate(question.id, { sliderTolerance: parseInt(e.target.value) || 0 })} className="font-mono text-sm" />
                </div>
            </div>
            <p className="text-xs text-muted-foreground font-mono">Student will use a slider to guess the correct number. Tolerance allows partial credit.</p>
        </div>
    );
}

function HotspotEditor({ question, onUpdate }: { question: QuizQuestion; onUpdate: (id: string, u: Partial<QuizQuestion>) => void }) {
    return (
        <div className="space-y-3 p-3 border rounded-md bg-muted/30">
            <div className="flex items-center justify-between">
                <Label className="font-mono text-xs flex items-center gap-2">🎯 Hotspot Configuration</Label>
                {question.hotspotCoordinates && (
                    <Badge variant="outline" className="font-mono text-[10px]">
                        Target: {Math.round(question.hotspotCoordinates.x)}%, {Math.round(question.hotspotCoordinates.y)}% (r={question.hotspotCoordinates.radius})
                    </Badge>
                )}
            </div>
            {!question.questionImageUrl ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg bg-background">
                    <p className="text-sm text-muted-foreground mb-2">Image Required</p>
                    <p className="text-xs text-muted-foreground font-mono">Upload an image in the &quot;Question Image&quot; section above to configure the hotspot.</p>
                </div>
            ) : (
                <div className="relative w-full aspect-video bg-black/5 rounded-lg overflow-hidden border border-border">
                    <img src={question.questionImageUrl} alt="Hotspot target" className="w-full h-full object-contain cursor-crosshair" onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = ((e.clientX - rect.left) / rect.width) * 100;
                        const y = ((e.clientY - rect.top) / rect.height) * 100;
                        onUpdate(question.id, { hotspotCoordinates: { x, y, radius: question.hotspotCoordinates?.radius || 10 } });
                    }} />
                    {question.hotspotCoordinates && (
                        <div className="absolute border-2 border-terminal-red rounded-full bg-terminal-red/20 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-200" style={{ left: `${question.hotspotCoordinates.x}%`, top: `${question.hotspotCoordinates.y}%`, width: `${(question.hotspotCoordinates.radius * 2)}%`, height: 'auto', aspectRatio: '1/1' }} />
                    )}
                </div>
            )}
            {question.questionImageUrl && (
                <div className="space-y-1">
                    <Label className="font-mono text-[10px] text-muted-foreground">Target Size (Radius)</Label>
                    <div className="flex items-center gap-2">
                        <Input type="range" min="2" max="30" value={question.hotspotCoordinates?.radius || 10} onChange={(e) => onUpdate(question.id, { hotspotCoordinates: { ...question.hotspotCoordinates!, radius: parseInt(e.target.value) } })} className="h-8" />
                        <span className="font-mono text-xs w-8 text-right">{question.hotspotCoordinates?.radius || 10}</span>
                    </div>
                </div>
            )}
        </div>
    );
}

function AnswerSection({ question, onUpdate, speedBonusEnabled, defaultQuestionTime }: { question: QuizQuestion; onUpdate: (id: string, u: Partial<QuizQuestion>) => void; speedBonusEnabled: boolean; defaultQuestionTime?: number }) {
    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    {question.type === 'multiple_select' ? (
                        <>
                            <Label className="font-mono text-xs">Selected Answers</Label>
                            <div className="flex flex-wrap gap-1 min-h-[36px] p-2 border rounded-md bg-muted/50">
                                {Array.isArray(question.correctAnswer) && question.correctAnswer.length > 0 ? (
                                    question.correctAnswer.map((ans, i) => (
                                        <Badge key={i} variant="secondary" className="font-mono text-xs">{ans}</Badge>
                                    ))
                                ) : (
                                    <span className="text-xs text-muted-foreground">Check options above</span>
                                )}
                            </div>
                        </>
                    ) : question.type === 'matching' ? (
                        <>
                            <Label className="font-mono text-xs">Correct Answer</Label>
                            <div className="p-2 border rounded-md bg-muted/50">
                                <span className="text-xs text-muted-foreground font-mono">Pairs defined above are the correct matches</span>
                            </div>
                        </>
                    ) : question.type === 'ordering' ? (
                        <>
                            <Label className="font-mono text-xs">Correct Answer</Label>
                            <div className="p-2 border rounded-md bg-muted/50">
                                <span className="text-xs text-muted-foreground font-mono">Order defined above is the correct sequence</span>
                            </div>
                        </>
                    ) : (
                        <>
                            <Label className="font-mono text-xs">Correct Answer</Label>
                            {question.type === 'multiple_choice' ? (
                                <Select value={question.correctAnswer as string} onValueChange={(v) => onUpdate(question.id, { correctAnswer: v })}>
                                    <SelectTrigger className="font-mono text-sm"><SelectValue placeholder="Select..." /></SelectTrigger>
                                    <SelectContent>
                                        {question.options?.filter((o) => o.trim()).map((opt, i) => (
                                            <SelectItem key={i} value={opt}>{opt}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            ) : question.type === 'true_false' ? (
                                <Select value={question.correctAnswer as string} onValueChange={(v) => onUpdate(question.id, { correctAnswer: v })}>
                                    <SelectTrigger className="font-mono text-sm"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="True">True</SelectItem>
                                        <SelectItem value="False">False</SelectItem>
                                    </SelectContent>
                                </Select>
                            ) : question.type === 'poll' ? (
                                <div className="p-2 border rounded-md bg-muted/50">
                                    <span className="text-xs text-muted-foreground font-mono">Poll questions do not have a correct answer</span>
                                </div>
                            ) : question.type === 'slider' ? (
                                <div className="p-2 border rounded-md bg-muted/50">
                                    <span className="text-xs text-muted-foreground font-mono">Correct value is defined in Slider Settings above</span>
                                </div>
                            ) : question.type === 'hotspot' ? (
                                <div className="p-2 border rounded-md bg-muted/50">
                                    <span className="text-xs text-muted-foreground font-mono">Target coordinates are defined in Hotspot Configuration above</span>
                                </div>
                            ) : question.type === 'categorize' ? (
                                <div className="p-2 border rounded-md bg-muted/50">
                                    <span className="text-xs text-muted-foreground font-mono">Correct grouping is defined in Category Items above</span>
                                </div>
                            ) : (
                                <Input value={question.correctAnswer as string} onChange={(e) => onUpdate(question.id, { correctAnswer: e.target.value })} placeholder="Correct answer..." className="font-mono text-sm" />
                            )}
                        </>
                    )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Points</Label>
                        <Input type="number" min={0} value={question.type === 'poll' ? 0 : question.points} onChange={(e) => onUpdate(question.id, { points: Math.max(0, parseInt(e.target.value) || 0) })} disabled={question.type === 'poll'} className="font-mono text-sm" />
                    </div>
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Difficulty</Label>
                        <Select value={String(question.difficulty)} onValueChange={(v) => onUpdate(question.id, { difficulty: parseInt(v) as 1 | 2 | 3 | 4 | 5 })}>
                            <SelectTrigger className="font-mono text-sm"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {[1, 2, 3, 4, 5].map((d) => (<SelectItem key={d} value={String(d)}>{d}</SelectItem>))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            {/* Per-question overrides */}
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label className="font-mono text-xs">Time Override (seconds)</Label>
                    <Input type="number" min={5} max={300} value={question.timeLimit || ''} onChange={(e) => onUpdate(question.id, { timeLimit: e.target.value ? parseInt(e.target.value) : undefined })} placeholder={defaultQuestionTime ? `Default: ${defaultQuestionTime}s` : "No limit"} className="font-mono text-sm" />
                </div>
                <div className="flex items-center gap-2 pt-6">
                    <Switch checked={speedBonusEnabled ? (question.bonusTimePoints ?? false) : false} disabled={!speedBonusEnabled} onCheckedChange={(checked) => onUpdate(question.id, { bonusTimePoints: checked })} />
                    <Label className="font-mono text-xs">Speed Bonus Points</Label>
                </div>
            </div>

            {/* Explanation */}
            <div className="space-y-2">
                <Label className="font-mono text-xs">Explanation (optional)</Label>
                <Textarea value={question.explanation || ''} onChange={(e) => onUpdate(question.id, { explanation: e.target.value })} placeholder="Explain why this is the correct answer..." className="min-h-[60px] resize-none font-mono text-sm" />
            </div>
        </>
    );
}
