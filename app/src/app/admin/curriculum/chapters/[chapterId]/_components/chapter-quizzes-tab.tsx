'use client';

import { closestCenter, DndContext, DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { HelpCircle, Plus, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SortableQuizCard } from '@/components/admin/sortable-quiz-card';
import type { Chapter, Quiz } from '@/types';

interface ChapterQuizzesTabProps {
    quizzes: Quiz[];
    chapter: Chapter;
    onDragEnd: (event: DragEndEvent) => void;
    onGenerateAI: () => void;
    onNewQuiz: () => void;
    onEdit: (quiz: Quiz) => void;
    onDelete: (quiz: Quiz) => void;
    onPreview: (quiz: Quiz) => void;
}

export function ChapterQuizzesTab({
    quizzes,
    chapter,
    onDragEnd,
    onGenerateAI,
    onNewQuiz,
    onEdit,
    onDelete,
    onPreview,
}: ChapterQuizzesTabProps) {
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <h2 className="font-mono text-lg font-bold flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-green-400" />
                    Quizzes
                </h2>
                <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                    <Button
                        className="font-mono text-xs bg-purple-600 hover:bg-purple-700 text-white border-0 w-full sm:w-auto"
                        onClick={onGenerateAI}
                    >
                        <Wand2 className="mr-2 h-4 w-4" />
                        Generate with AI
                    </Button>
                    <Button className="font-mono text-xs w-full sm:w-auto" onClick={onNewQuiz}>
                        <Plus className="mr-2 h-4 w-4" />
                        New Quiz
                    </Button>
                </div>
            </div>

            {quizzes.length === 0 ? (
                <Card className="py-12">
                    <div className="flex flex-col items-center justify-center">
                        <HelpCircle className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="font-mono text-muted-foreground mb-4">No quizzes in this chapter</p>
                        <Button className="font-mono text-xs" onClick={onNewQuiz}>
                            <Plus className="mr-2 h-4 w-4" />
                            Create First Quiz
                        </Button>
                    </div>
                </Card>
            ) : (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={onDragEnd}
                >
                    <SortableContext
                        items={quizzes.map((q) => `quiz-${q.id}`)}
                        strategy={verticalListSortingStrategy}
                    >
                        <div className="space-y-2">
                            {quizzes.map((quiz) => (
                                <SortableQuizCard
                                    key={quiz.id}
                                    id={`quiz-${quiz.id}`}
                                    quiz={quiz}
                                    chapter={chapter}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                    onPreview={onPreview}
                                />
                            ))}
                        </div>
                    </SortableContext>
                </DndContext>
            )}
        </div>
    );
}

