'use client';

import { Plus, Wand2, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    rectSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableQuizCard } from '@/components/admin/sortable-quiz-card';
import type { Quiz, Chapter, Lesson } from '@/types';

interface QuizzesTabContentProps {
    quizzes: Quiz[];
    chapters?: Chapter[];
    lessons?: Lesson[];
    onCreateQuiz: () => void;
    onEditQuiz: (quiz: Quiz) => void;
    onDeleteQuiz: (quiz: Quiz) => void;
    onPreviewQuiz?: (quiz: Quiz) => void;
    onOpenAIGenerator?: () => void;
    onQuizDragEnd: (event: DragEndEvent) => void;
    showAIGenerator?: boolean;
}

export function QuizzesTabContent({
    quizzes,
    chapters = [],
    lessons = [],
    onCreateQuiz,
    onEditQuiz,
    onDeleteQuiz,
    onPreviewQuiz,
    onOpenAIGenerator,
    onQuizDragEnd,
    showAIGenerator = true,
}: QuizzesTabContentProps) {
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="font-mono text-lg font-bold flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-green-400" />
                    Quizzes & Exams
                </h2>
                <div className="flex items-center gap-2 w-full md:w-auto">
                    {showAIGenerator && onOpenAIGenerator && (
                        <Button
                            className="font-mono text-xs flex-1 md:flex-none bg-purple-600 hover:bg-purple-700 text-white"
                            onClick={onOpenAIGenerator}
                        >
                            <Wand2 className="mr-2 h-4 w-4" />
                            Generate with AI
                        </Button>
                    )}
                    <Button
                        className="font-mono text-xs bg-green-600 hover:bg-green-700 text-white flex-1 md:flex-none"
                        onClick={onCreateQuiz}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        New Quiz
                    </Button>
                </div>
            </div>

            {quizzes.length === 0 ? (
                <Card className="py-12">
                    <div className="flex flex-col items-center justify-center">
                        <HelpCircle className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="font-mono text-muted-foreground mb-4">No quizzes yet</p>
                        <Button
                            className="font-mono text-xs"
                            onClick={onCreateQuiz}
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Create First Quiz
                        </Button>
                    </div>
                </Card>
            ) : (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={onQuizDragEnd}
                >
                    <SortableContext
                        items={quizzes.map(q => `tab-${q.id}`)}
                        strategy={rectSortingStrategy}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {quizzes.map((quiz) => {
                                const chapter = chapters.find(c => c.id === quiz.chapterId);
                                const lesson = lessons.find(l => l.id === quiz.lessonId);
                                return (
                                    <SortableQuizCard
                                        key={quiz.id}
                                        id={`tab-${quiz.id}`}
                                        quiz={quiz}
                                        chapter={chapter}
                                        lesson={lesson}
                                        onEdit={onEditQuiz}
                                        onDelete={onDeleteQuiz}
                                        onPreview={onPreviewQuiz}
                                    />
                                );
                            })}
                        </div>
                    </SortableContext>
                </DndContext>
            )}
        </div>
    );
}
