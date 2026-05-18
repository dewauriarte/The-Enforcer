'use client';

import Link from 'next/link';
import type { Dispatch, SetStateAction } from 'react';
import { closestCenter, DndContext, DragEndEvent, SensorDescriptor, SensorOptions } from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy, verticalListSortingStrategy } from '@dnd-kit/sortable';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { SortableDrillCard } from '@/components/admin/sortable-drill-card';
import { SortableMediaTile } from '@/components/admin/sortable-media-tile';
import { SortableObjectiveItem } from '@/components/admin/sortable-objective-item';
import { SortableQuizCard } from '@/components/admin/sortable-quiz-card';
import { SortableResourceCard } from '@/components/admin/sortable-resource-card';
import type { Chapter, Drill, Lesson, MediaAsset, Quiz, ResourceItem, CEFRLevel, ContentStatus } from '@/types';
import type { ObjectiveItem, SectionsOpenState } from './types';
import { cn } from '@/lib/utils';

interface VolumeOverviewTabProps {
    title: string;
    setTitle: (value: string) => void;
    description: string;
    setDescription: (value: string) => void;
    cefrLevelStart: CEFRLevel;
    cefrLevelEnd: CEFRLevel;
    estimatedWeeks: number;
    estimatedHoursPerDay: number;
    status: ContentStatus;

    chapters: Chapter[];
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

    sensors: SensorDescriptor<SensorOptions>[];
    onMediaDragEnd: (event: DragEndEvent) => void;
    onDrillDragEnd: (event: DragEndEvent) => void;
    onQuizDragEnd: (event: DragEndEvent) => void;
    onResourceDragEnd: (event: DragEndEvent) => void;

    onUploadMedia: () => void;
    onOpenMediaPreview: (media: MediaAsset) => void;

    onEditDrill: (drill: Drill) => void;
    onDeleteDrill: (drill: Drill) => void;

    onEditQuiz: (quiz: Quiz) => void;
    onDeleteQuiz: (quiz: Quiz) => void;
    onPreviewQuiz: (quiz: Quiz) => void;

    onEditResource: (resource: ResourceItem) => void;
    onDeleteResource: (resource: ResourceItem) => void;
}

export function VolumeOverviewTab({
    title,
    setTitle,
    description,
    setDescription,
    cefrLevelStart,
    cefrLevelEnd,
    estimatedWeeks,
    estimatedHoursPerDay,
    status,
    chapters,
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
    sensors,
    onMediaDragEnd,
    onDrillDragEnd,
    onQuizDragEnd,
    onResourceDragEnd,
    onUploadMedia,
    onOpenMediaPreview,
    onEditDrill,
    onDeleteDrill,
    onEditQuiz,
    onDeleteQuiz,
    onPreviewQuiz,
    onEditResource,
    onDeleteResource,
}: VolumeOverviewTabProps) {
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
                                    <BookOpen className="h-4 w-4 text-terminal-cyan" />
                                    VOLUME INFORMATION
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
                                    placeholder="Volume title..."
                                    className="font-mono text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Description</Label>
                                <Textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Volume description..."
                                    className="font-mono text-sm min-h-[80px]"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="font-mono text-xs">
                                    Media Attachments
                                </Label>
                                <div className="border rounded-lg p-3 space-y-3">
                                    {media.length === 0 ? (
                                        <p className="font-mono text-xs text-muted-foreground text-center py-2">
                                            No media attached. Add images, videos, or links.
                                        </p>
                                    ) : (
                                        <DndContext
                                            sensors={sensors}
                                            collisionDetection={closestCenter}
                                            onDragEnd={onMediaDragEnd}
                                        >
                                            <SortableContext
                                                items={media.slice(0, 6).map((m) => `overview-media-${m.id}`)}
                                                strategy={rectSortingStrategy}
                                            >
                                                <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                                                    {media.slice(0, 6).map((item) => (
                                                        <SortableMediaTile
                                                            key={item.id}
                                                            id={`overview-media-${item.id}`}
                                                            media={item}
                                                            href={`/admin/media?edit=${item.id}`}
                                                            onView={onOpenMediaPreview}
                                                        />
                                                    ))}
                                                    {media.length > 6 && (
                                                        <div className="aspect-square rounded-lg border bg-accent/30 flex items-center justify-center">
                                                            <span className="font-mono text-xs text-muted-foreground">
                                                                +{media.length - 6}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </SortableContext>
                                        </DndContext>
                                    )}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full font-mono text-xs"
                                        onClick={onUploadMedia}
                                    >
                                        <Plus className="mr-1 h-3 w-3" />
                                        Upload Media
                                    </Button>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 text-sm">
                                <Badge variant="outline" className="font-mono">
                                    {cefrLevelStart} → {cefrLevelEnd}
                                </Badge>
                                <Badge variant="outline" className="font-mono">
                                    {estimatedWeeks}w × {estimatedHoursPerDay}h/day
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
                open={sectionsOpen.content}
                onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, content: open }))}
            >
                <Card>
                    <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                            <div className="flex items-center justify-between">
                                <CardTitle className="font-mono text-sm flex items-center gap-2">
                                    <Layers className="h-4 w-4 text-purple-400" />
                                    CONTENT SUMMARY
                                </CardTitle>
                                {sectionsOpen.content ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </div>
                        </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <CardContent className="pt-0">
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                                <div className="bg-yellow-400/10 rounded-lg p-3 text-center">
                                    <FileText className="h-5 w-5 text-yellow-400 mx-auto mb-1" />
                                    <p className="font-mono text-xl font-bold">{chapters.length}</p>
                                    <p className="font-mono text-xs text-muted-foreground">Chapters</p>
                                </div>
                                <div className="bg-purple-400/10 rounded-lg p-3 text-center">
                                    <GraduationCap className="h-5 w-5 text-purple-400 mx-auto mb-1" />
                                    <p className="font-mono text-xl font-bold">{lessons.length}</p>
                                    <p className="font-mono text-xs text-muted-foreground">Lessons</p>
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
                                <div className="bg-blue-400/10 rounded-lg p-3 text-center">
                                    <Globe className="h-5 w-5 text-blue-400 mx-auto mb-1" />
                                    <p className="font-mono text-xl font-bold">{resources.length}</p>
                                    <p className="font-mono text-xs text-muted-foreground">Resources</p>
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
                open={sectionsOpen.chapters}
                onOpenChange={(open) => setSectionsOpen((prev) => ({ ...prev, chapters: open }))}
            >
                <Card>
                    <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                            <div className="flex items-center justify-between">
                                <CardTitle className="font-mono text-sm flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-yellow-400" />
                                    CHAPTERS ({chapters.length})
                                </CardTitle>
                                {sectionsOpen.chapters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </div>
                        </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <CardContent className="pt-0 space-y-2">
                            {chapters.length === 0 ? (
                                <p className="font-mono text-xs text-muted-foreground text-center py-4">
                                    No chapters yet. Create your first chapter.
                                </p>
                            ) : (
                                chapters.map((chapter) => {
                                    const chapterLessons = lessons.filter((l) => l.chapterId === chapter.id);
                                    return (
                                        <Link
                                            key={chapter.id}
                                            href={`/admin/curriculum/chapters/${chapter.id}`}
                                            className="flex items-start gap-3 p-3 rounded-lg border hover:border-yellow-400/50 hover:bg-accent/30 transition-colors group"
                                        >
                                            <div className="w-8 h-8 rounded bg-yellow-400/10 flex items-center justify-center shrink-0 mt-0.5">
                                                <span className="font-mono text-sm font-bold text-yellow-400">
                                                    {chapter.chapterNumber}
                                                </span>
                                            </div>
                                            <div className="flex-1 min-w-0 flex flex-col gap-2">
                                                <div className="space-y-1">
                                                    <p className="font-mono text-sm font-medium break-words leading-tight">
                                                        {chapter.title}
                                                    </p>
                                                    <p className="font-mono text-xs text-muted-foreground break-words leading-tight line-clamp-2">
                                                        {chapter.description || 'No description'}
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Badge
                                                        variant="secondary"
                                                        className="font-mono text-[10px] h-5 px-1.5"
                                                    >
                                                        {chapterLessons.length} lessons
                                                    </Badge>
                                                    <Badge
                                                        variant="outline"
                                                        className={cn(
                                                            'font-mono text-[10px] h-5 px-1.5',
                                                            chapter.status === 'published' && 'text-terminal-green',
                                                            chapter.status === 'draft' && 'text-yellow-400'
                                                        )}
                                                    >
                                                        {chapter.status}
                                                    </Badge>
                                                </div>
                                            </div>
                                            <ExternalLink className="h-4 w-4 opacity-0 group-hover:opacity-100 text-muted-foreground shrink-0 mt-0.5" />
                                        </Link>
                                    );
                                })
                            )}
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
                                        No drills assigned to this volume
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
                                                {drills.slice(0, 5).map((drill) => {
                                                    const chapter = chapters.find((c) => c.id === drill.chapterId);
                                                    const lesson = lessons.find((l) => l.id === drill.lessonId);
                                                    return (
                                                        <SortableDrillCard
                                                            key={drill.id}
                                                            id={`overview-${drill.id}`}
                                                            drill={drill}
                                                            chapter={chapter}
                                                            lesson={lesson}
                                                            onEdit={onEditDrill}
                                                            onDelete={onDeleteDrill}
                                                        />
                                                    );
                                                })}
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
                                        No quizzes assigned to this volume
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
                                                {quizzes.slice(0, 5).map((quiz) => {
                                                    const chapter = chapters.find((c) => c.id === quiz.chapterId);
                                                    const lesson = lessons.find((l) => l.id === quiz.lessonId);
                                                    return (
                                                        <SortableQuizCard
                                                            key={quiz.id}
                                                            id={`overview-${quiz.id}`}
                                                            quiz={quiz}
                                                            chapter={chapter}
                                                            lesson={lesson}
                                                            onEdit={onEditQuiz}
                                                            onDelete={onDeleteQuiz}
                                                            onPreview={onPreviewQuiz}
                                                        />
                                                    );
                                                })}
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
                                <p className="font-mono text-xs text-muted-foreground text-center py-4">
                                    No external resources yet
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
                                            {resources.slice(0, 5).map((resource) => (
                                                <SortableResourceCard
                                                    key={resource.id}
                                                    id={`overview-${resource.id}`}
                                                    resource={resource}
                                                    onEdit={onEditResource}
                                                    onDelete={onDeleteResource}
                                                />
                                            ))}
                                            {resources.length > 5 && (
                                                <p className="font-mono text-xs text-muted-foreground text-center py-1">
                                                    +{resources.length - 5} more resources
                                                </p>
                                            )}
                                        </div>
                                    </SortableContext>
                                </DndContext>
                            )}
                        </CardContent>
                    </CollapsibleContent>
                </Card>
            </Collapsible>
        </div>
    );
}

