'use client';

import Link from 'next/link';
import { closestCenter, DndContext, DragEndEvent, SensorDescriptor, SensorOptions } from '@dnd-kit/core';
import type { Dispatch, SetStateAction } from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import {
    BookOpen,
    ChevronDown,
    ChevronUp,
    ExternalLink,
    FileText,
    Globe,
    GraduationCap,
    HelpCircle,
    Image as ImageIcon,
    Layers,
    Plus,
    Target,
    Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { SortableDrillCard } from '@/components/admin/sortable-drill-card';
import { SortableObjectiveItem } from '@/components/admin/sortable-objective-item';
import { SortableQuizCard } from '@/components/admin/sortable-quiz-card';
import { SortableResourceCard } from '@/components/admin/sortable-resource-card';
import type { Chapter, ContentStatus, Drill, Lesson, MediaAsset, Quiz, ResourceItem, SessionMode, ContentPage } from '@/types';
import type { ObjectiveItem, SectionsOpenState } from './types';
import { cn } from '@/lib/utils';

interface ChapterOverviewTabProps {
    chapter: Chapter;
    title: string;
    setTitle: (value: string) => void;
    description: string;
    setDescription: (value: string) => void;
    estimatedMinutes: number;
    status: ContentStatus;
    contentPages: ContentPage[];
    lessons: Lesson[];
    drills: Drill[];
    quizzes: Quiz[];
    resources: ResourceItem[];
    media: MediaAsset[];
    sectionsOpen: SectionsOpenState;
    setSectionsOpen: Dispatch<SetStateAction<SectionsOpenState>>;
    objectives: ObjectiveItem[];
    addObjective: () => void;
    removeObjective: (index: number) => void;
    updateObjective: (index: number, value: string) => void;
    onObjectiveDragEnd: (event: DragEndEvent) => void;
    onCreateLesson: (mode: SessionMode) => void;
    getModeColor: (mode: SessionMode) => string;
    sensors: SensorDescriptor<SensorOptions>[];
    onDrillDragEnd: (event: DragEndEvent) => void;
    onQuizDragEnd: (event: DragEndEvent) => void;
    onResourceDragEnd: (event: DragEndEvent) => void;
    onNewResource: () => void;
    onEditDrill: (drill: Drill) => void;
    onDeleteDrill: (drill: Drill) => void;
    onPreviewDrill: (drill: Drill) => void;
    onEditQuiz: (quiz: Quiz) => void;
    onDeleteQuiz: (quiz: Quiz) => void;
    onPreviewQuiz: (quiz: Quiz) => void;
    onEditResource: (resource: ResourceItem) => void;
    onDeleteResource: (resource: ResourceItem) => void;
}

export function ChapterOverviewTab({
    chapter,
    title,
    setTitle,
    description,
    setDescription,
    estimatedMinutes,
    status,
    contentPages,
    lessons,
    drills,
    quizzes,
    resources,
    media,
    sectionsOpen,
    setSectionsOpen,
    objectives,
    addObjective,
    removeObjective,
    updateObjective,
    onObjectiveDragEnd,
    onCreateLesson,
    getModeColor,
    sensors,
    onDrillDragEnd,
    onQuizDragEnd,
    onResourceDragEnd,
    onNewResource,
    onEditDrill,
    onDeleteDrill,
    onPreviewDrill,
    onEditQuiz,
    onDeleteQuiz,
    onPreviewQuiz,
    onEditResource,
    onDeleteResource,
}: ChapterOverviewTabProps) {
    return (
        <div className="space-y-4">
            <Collapsible
                open={sectionsOpen.info}
                onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, info: open }))}
            >
                <Card>
                    <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                            <div className="flex items-center justify-between">
                                <CardTitle className="font-mono text-sm flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-yellow-400" />
                                    CHAPTER INFORMATION
                                </CardTitle>
                                {sectionsOpen.info ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </div>
                        </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <CardContent className="space-y-4 pt-0">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Title</Label>
                                <Input
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Chapter title..."
                                    className="font-mono text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Description</Label>
                                <Textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Chapter description..."
                                    className="font-mono text-sm min-h-[80px]"
                                />
                            </div>

                            <div className="flex items-center gap-4 text-sm">
                                <Badge variant="outline" className="font-mono">
                                    {estimatedMinutes} min
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        'font-mono',
                                        status === 'published' && 'text-terminal-green',
                                        status === 'draft' && 'text-yellow-400'
                                    )}
                                >
                                    {status}
                                </Badge>
                            </div>
                        </CardContent>
                    </CollapsibleContent>
                </Card>
            </Collapsible>

            <Collapsible
                open={sectionsOpen.contentPreview}
                onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, contentPreview: open }))}
            >
                <Card>
                    <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                            <div className="flex items-center justify-between">
                                <CardTitle className="font-mono text-sm flex items-center gap-2">
                                    <BookOpen className="h-4 w-4 text-purple-400" />
                                    CHAPTER CONTENT PREVIEW
                                </CardTitle>
                                {sectionsOpen.contentPreview ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </div>
                            <CardDescription className="font-mono text-xs mt-1">
                                {contentPages.length} {contentPages.length === 1 ? 'page' : 'pages'}
                            </CardDescription>
                        </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <CardContent>
                            {contentPages.length === 0 ? (
                                <p className="font-mono text-xs text-muted-foreground text-center py-4 border border-dashed rounded-lg">
                                    No content pages created yet.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {contentPages.map((page, idx) => (
                                        <div key={page.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30 border">
                                            <Badge variant="outline" className="font-mono text-xs h-6 w-6 flex items-center justify-center shrink-0">
                                                {idx + 1}
                                            </Badge>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-mono text-xs font-bold truncate">{page.label || `Page ${idx + 1}`}</p>
                                                {page.content && (
                                                    <p className="font-mono text-[10px] text-muted-foreground truncate">
                                                        {page.content.substring(0, 80)}...
                                                    </p>
                                                )}
                                            </div>
                                            {page.estimatedMinutes && (
                                                <Badge variant="secondary" className="font-mono text-[10px] shrink-0">
                                                    {page.estimatedMinutes} min
                                                </Badge>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </CollapsibleContent>
                </Card>
            </Collapsible>

            <Collapsible
                open={sectionsOpen.summary}
                onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, summary: open }))}
            >
                <Card>
                    <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                            <div className="flex items-center justify-between">
                                <CardTitle className="font-mono text-sm flex items-center gap-2">
                                    <Layers className="h-4 w-4 text-purple-400" />
                                    CONTENT SUMMARY
                                </CardTitle>
                                {sectionsOpen.summary ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </div>
                        </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <CardContent className="pt-0">
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                                <div className="bg-purple-400/10 rounded-lg p-3 text-center">
                                    <GraduationCap className="h-5 w-5 text-purple-400 mx-auto mb-1" />
                                    <p className="font-mono text-xl font-bold">{lessons.length}</p>
                                    <p className="font-mono text-xs text-muted-foreground">Lessons</p>
                                </div>
                                <div className="bg-blue-400/10 rounded-lg p-3 text-center">
                                    <span className="font-mono text-xs text-blue-400">ACQUIRE</span>
                                    <p className="font-mono text-xl font-bold">{lessons.filter((l) => l.mode === 'ACQUIRE').length}</p>
                                </div>
                                <div className="bg-yellow-400/10 rounded-lg p-3 text-center">
                                    <span className="font-mono text-xs text-yellow-400">FORGE</span>
                                    <p className="font-mono text-xl font-bold">{lessons.filter((l) => l.mode === 'FORGE').length}</p>
                                </div>
                                <div className="bg-orange-400/10 rounded-lg p-3 text-center">
                                    <Zap className="h-5 w-5 text-orange-400 mx-auto mb-1" />
                                    <p className="font-mono text-xl font-bold">{drills.length}</p>
                                    <p className="font-mono text-xs text-muted-foreground">Drills</p>
                                </div>
                                <div className="bg-green-400/10 rounded-lg p-3 text-center">
                                    <HelpCircle className="h-5 w-5 text-green-400 mx-auto mb-1" />
                                    <p className="font-mono text-xl font-bold">{quizzes.length}</p>
                                    <p className="font-mono text-xs text-muted-foreground">Quizzes</p>
                                </div>
                                <div className="bg-pink-400/10 rounded-lg p-3 text-center">
                                    <ImageIcon className="h-5 w-5 text-pink-400 mx-auto mb-1" />
                                    <p className="font-mono text-xl font-bold">{media.length}</p>
                                    <p className="font-mono text-xs text-muted-foreground">Media</p>
                                </div>
                            </div>
                        </CardContent>
                    </CollapsibleContent>
                </Card>
            </Collapsible>

            <Collapsible
                open={sectionsOpen.lessons}
                onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, lessons: open }))}
            >
                <Card>
                    <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                            <div className="flex items-center justify-between">
                                <CardTitle className="font-mono text-sm flex items-center gap-2">
                                    <GraduationCap className="h-4 w-4 text-purple-400" />
                                    LESSONS ({lessons.length})
                                </CardTitle>
                                {sectionsOpen.lessons ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </div>
                        </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <CardContent className="pt-0 space-y-2">
                            {lessons.length === 0 ? (
                                <p className="font-mono text-xs text-muted-foreground text-center py-4">
                                    No lessons yet. Create your first lesson.
                                </p>
                            ) : (
                                lessons.map((lesson) => (
                                    <Link
                                        key={lesson.id}
                                        href={`/admin/curriculum/lessons/${lesson.id}`}
                                        className="flex items-start gap-3 p-3 rounded-lg border hover:border-purple-400/50 hover:bg-accent/30 transition-colors group"
                                    >
                                        <div className={cn('w-8 h-8 rounded flex items-center justify-center shrink-0 mt-0.5', getModeColor(lesson.mode))}>
                                            <span className="font-mono text-xs font-bold">
                                                {lesson.lessonNumber}
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0 flex flex-col gap-2">
                                            <div className="space-y-1">
                                                <p className="font-mono text-sm font-medium break-words leading-tight">{lesson.title}</p>
                                                <p className="font-mono text-xs text-muted-foreground">
                                                    {lesson.mode} {lesson.estimatedMinutes ? `• ${lesson.estimatedMinutes} min` : ''}
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge
                                                    variant="outline"
                                                    className={cn(
                                                        'font-mono text-[10px] h-5 px-1.5',
                                                        lesson.status === 'published' && 'text-terminal-green',
                                                        lesson.status === 'draft' && 'text-yellow-400'
                                                    )}
                                                >
                                                    {lesson.status}
                                                </Badge>
                                            </div>
                                        </div>
                                        <ExternalLink className="h-4 w-4 opacity-0 group-hover:opacity-100 text-muted-foreground shrink-0 mt-0.5" />
                                    </Link>
                                ))
                            )}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" size="sm" className="w-full font-mono text-xs mt-2">
                                        <Plus className="mr-2 h-3 w-3" />
                                        Add Lesson
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuItem onClick={() => onCreateLesson('ACQUIRE')}>
                                        <span className="text-blue-400 font-mono">ACQUIRE</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => onCreateLesson('FORGE')}>
                                        <span className="text-yellow-400 font-mono">FORGE</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => onCreateLesson('PERFORM')}>
                                        <span className="text-terminal-red font-mono">PERFORM</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </CardContent>
                    </CollapsibleContent>
                </Card>
            </Collapsible>

            <Collapsible
                open={sectionsOpen.objectives}
                onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, objectives: open }))}
            >
                <Card>
                    <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                            <div className="flex items-center justify-between">
                                <CardTitle className="font-mono text-sm flex items-center gap-2">
                                    <Target className="h-4 w-4 text-terminal-green" />
                                    LEARNING OBJECTIVES ({objectives.filter((o) => o.text.trim()).length})
                                </CardTitle>
                                {sectionsOpen.objectives ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </div>
                        </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <CardContent className="pt-0 space-y-2">
                            <DndContext
                                sensors={sensors}
                                collisionDetection={closestCenter}
                                onDragEnd={onObjectiveDragEnd}
                            >
                                <SortableContext
                                    items={objectives.map((o) => o.id)}
                                    strategy={verticalListSortingStrategy}
                                >
                                    {objectives.map((obj, index) => (
                                        <SortableObjectiveItem
                                            key={obj.id}
                                            id={obj.id}
                                            value={obj.text}
                                            index={index}
                                            onChange={(value) => updateObjective(index, value)}
                                            onDelete={() => removeObjective(index)}
                                            disabled={objectives.length <= 1}
                                        />
                                    ))}
                                </SortableContext>
                            </DndContext>
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full font-mono text-xs mt-2"
                                onClick={addObjective}
                            >
                                <Plus className="mr-2 h-3 w-3" />
                                Add Objective
                            </Button>
                        </CardContent>
                    </CollapsibleContent>
                </Card>
            </Collapsible>

            <Collapsible
                open={sectionsOpen.exercises}
                onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, exercises: open }))}
            >
                <Card>
                    <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                            <div className="flex items-center justify-between">
                                <CardTitle className="font-mono text-sm flex items-center gap-2">
                                    <Zap className="h-4 w-4 text-orange-400" />
                                    EXERCISES & EXAMS ({drills.length + quizzes.length})
                                </CardTitle>
                                {sectionsOpen.exercises ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </div>
                        </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <CardContent className="pt-0 space-y-4">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between border-b border-orange-400/30 pb-2">
                                    <h4 className="font-mono text-xs text-orange-400 font-bold flex items-center gap-1">
                                        📚 DRILLS
                                        <span className="text-muted-foreground font-normal">
                                            (Practice)
                                        </span>
                                    </h4>
                                    <Badge variant="outline" className="font-mono text-xs">
                                        {drills.length} total
                                    </Badge>
                                </div>
                                {drills.length === 0 ? (
                                    <p className="font-mono text-xs text-muted-foreground py-2 text-center border border-dashed rounded-lg">
                                        No drills assigned to this chapter
                                    </p>
                                ) : (
                                    <DndContext
                                        sensors={sensors}
                                        collisionDetection={closestCenter}
                                        onDragEnd={onDrillDragEnd}
                                    >
                                        <SortableContext
                                            items={drills.map((d) => `overview-${d.id}`)}
                                            strategy={verticalListSortingStrategy}
                                        >
                                            <div className="space-y-2">
                                                {drills.slice(0, 5).map((drill) => (
                                                    <SortableDrillCard
                                                        key={drill.id}
                                                        id={`overview-${drill.id}`}
                                                        drill={drill}
                                                        chapter={chapter}
                                                        onEdit={onEditDrill}
                                                        onDelete={onDeleteDrill}
                                                        onPreview={onPreviewDrill}
                                                    />
                                                ))}
                                                {drills.length > 5 && (
                                                    <p className="font-mono text-xs text-muted-foreground text-center py-1">
                                                        +{drills.length - 5} more drills
                                                    </p>
                                                )}
                                            </div>
                                        </SortableContext>
                                    </DndContext>
                                )}
                            </div>

                            <Separator />

                            <div className="space-y-2">
                                <div className="flex items-center justify-between border-b border-green-400/30 pb-2">
                                    <h4 className="font-mono text-xs text-green-400 font-bold flex items-center gap-1">
                                        📝 QUIZZES
                                        <span className="text-muted-foreground font-normal">
                                            (Progress Checks)
                                        </span>
                                    </h4>
                                    <Badge variant="outline" className="font-mono text-xs">
                                        {quizzes.length} total
                                    </Badge>
                                </div>
                                {quizzes.length === 0 ? (
                                    <p className="font-mono text-xs text-muted-foreground py-2 text-center border border-dashed rounded-lg">
                                        No quizzes assigned to this chapter
                                    </p>
                                ) : (
                                    <DndContext
                                        sensors={sensors}
                                        collisionDetection={closestCenter}
                                        onDragEnd={onQuizDragEnd}
                                    >
                                        <SortableContext
                                            items={quizzes.map((q) => `overview-${q.id}`)}
                                            strategy={verticalListSortingStrategy}
                                        >
                                            <div className="space-y-1">
                                                {quizzes.slice(0, 5).map((quiz) => (
                                                    <SortableQuizCard
                                                        key={quiz.id}
                                                        id={`overview-${quiz.id}`}
                                                        quiz={quiz}
                                                        chapter={chapter}
                                                        onEdit={onEditQuiz}
                                                        onDelete={onDeleteQuiz}
                                                        onPreview={onPreviewQuiz}
                                                    />
                                                ))}
                                                {quizzes.length > 5 && (
                                                    <p className="font-mono text-xs text-muted-foreground text-center py-1">
                                                        +{quizzes.length - 5} more quizzes
                                                    </p>
                                                )}
                                            </div>
                                        </SortableContext>
                                    </DndContext>
                                )}
                            </div>
                        </CardContent>
                    </CollapsibleContent>
                </Card>
            </Collapsible>

            <Collapsible
                open={sectionsOpen.resources}
                onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, resources: open }))}
            >
                <Card>
                    <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                            <div className="flex items-center justify-between">
                                <CardTitle className="font-mono text-sm flex items-center gap-2">
                                    <Globe className="h-4 w-4 text-blue-400" />
                                    EXTERNAL RESOURCES ({resources.length})
                                </CardTitle>
                                {sectionsOpen.resources ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </div>
                        </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <CardContent className="pt-0 space-y-2">
                            {resources.length === 0 ? (
                                <p className="font-mono text-xs text-muted-foreground text-center py-4 border border-dashed rounded-lg">
                                    No external resources added yet
                                </p>
                            ) : (
                                <DndContext
                                    sensors={sensors}
                                    collisionDetection={closestCenter}
                                    onDragEnd={onResourceDragEnd}
                                >
                                    <SortableContext
                                        items={resources.map((r) => `overview-${r.id}`)}
                                        strategy={verticalListSortingStrategy}
                                    >
                                        <div className="space-y-2">
                                            {resources.map((resource) => (
                                                <SortableResourceCard
                                                    key={resource.id}
                                                    id={`overview-${resource.id}`}
                                                    resource={resource}
                                                    onEdit={onEditResource}
                                                    onDelete={onDeleteResource}
                                                />
                                            ))}
                                        </div>
                                    </SortableContext>
                                </DndContext>
                            )}
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full font-mono text-xs mt-2"
                                onClick={onNewResource}
                            >
                                <Plus className="mr-2 h-3 w-3" />
                                Add Resource
                            </Button>
                        </CardContent>
                    </CollapsibleContent>
                </Card>
            </Collapsible>
        </div>
    );
}
