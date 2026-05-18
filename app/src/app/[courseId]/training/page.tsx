// ============================================
// TRAINING MAP PAGE
// Drills, Quizzes, Perform Tasks in a zigzag
// map grouped by Volume → Chapter → Lesson
// ============================================

'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useCourseContext } from '@/lib/course-context';
import { useAuth } from '@/lib/firebase/auth';
import {
    getAllPublishedDrills,
    getAllPublishedQuizzes,
    getPublishedPerformTasks,
    getPublishedVolumes,
    getVolumeChapters,
    getChapterLessons,
} from '@/lib/firebase/content';
import { TrainingNode, TrainingItemType } from '@/components/recruit/training-node';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Drill, Quiz, PerformTask, Volume, Chapter, Lesson } from '@/types';
import {
    ArrowLeft,
    Zap,
    Target,
    Mic,
    Map as MapIcon,
    Loader2,
    BookOpen,
    Hammer,
} from 'lucide-react';

// ============================================
// TYPES
// ============================================

interface TrainingItem {
    id: string;
    title: string;
    type: TrainingItemType;
    subType: string;
    difficulty?: number;
    volumeId: string;
    chapterId?: string;
    lessonId?: string;
    order: number;
}

interface TrainingLesson {
    id: string;
    title: string;
    lessonNumber: number;
    mode: string;
    items: TrainingItem[];
}

interface TrainingChapter {
    id: string;
    title: string;
    chapterNumber: number;
    lessons: TrainingLesson[];
    unassigned: TrainingItem[]; // chapter-level items without lesson
}

interface TrainingVolume {
    id: string;
    title: string;
    volumeNumber: number;
    cefrStart: string;
    cefrEnd: string;
    chapters: TrainingChapter[];
    unassigned: TrainingItem[];
    totalItems: number;
}

// ============================================
// DATA LOADER
// ============================================

async function loadTrainingData(courseId: string): Promise<{
    volumes: TrainingVolume[];
    totals: { drills: number; quizzes: number; perform: number };
}> {
    // Phase 1: Fetch volumes + all content in parallel
    const [volumes, drills, quizzes, performTasks] = await Promise.all([
        getPublishedVolumes(courseId),
        getAllPublishedDrills(500, courseId),
        getAllPublishedQuizzes(500, courseId),
        getPublishedPerformTasks(undefined, 500, courseId),
    ]);

    // Phase 2: Fetch chapters for all volumes
    const allChapters: Chapter[] = [];
    const chapterResults = await Promise.all(
        volumes.map(v => getVolumeChapters(v.id))
    );
    chapterResults.forEach(chs => allChapters.push(...chs));

    // Phase 3: Fetch lessons for all chapters
    const allLessons: Lesson[] = [];
    const lessonResults = await Promise.all(
        allChapters.map(ch => getChapterLessons(ch.id))
    );
    lessonResults.forEach(ls => allLessons.push(...ls));

    // Normalize all items
    const allItems: TrainingItem[] = [
        ...drills.map(d => ({
            id: d.id,
            title: d.title,
            type: 'drill' as TrainingItemType,
            subType: d.type,
            difficulty: d.difficulty,
            volumeId: d.volumeId,
            chapterId: d.chapterId,
            lessonId: d.lessonId,
            order: d.order,
        })),
        ...quizzes.map(q => ({
            id: q.id,
            title: q.title,
            type: 'quiz' as TrainingItemType,
            subType: q.type,
            difficulty: undefined,
            volumeId: q.volumeId || '',
            chapterId: q.chapterId,
            lessonId: q.lessonId,
            order: q.order || 0,
        })),
        ...performTasks.map(p => ({
            id: p.id,
            title: p.title,
            type: 'perform' as TrainingItemType,
            subType: p.type,
            difficulty: p.difficulty,
            volumeId: p.volumeId || '',
            chapterId: p.chapterId,
            lessonId: p.lessonId,
            order: p.order,
        })),
    ];

    // Index items by lessonId and chapterId
    const itemsByLesson = new Map<string, TrainingItem[]>();
    const itemsByChapter = new Map<string, TrainingItem[]>();
    const itemsByVolume = new Map<string, TrainingItem[]>();

    for (const item of allItems) {
        if (item.lessonId) {
            const arr = itemsByLesson.get(item.lessonId) || [];
            arr.push(item);
            itemsByLesson.set(item.lessonId, arr);
        } else if (item.chapterId) {
            const arr = itemsByChapter.get(item.chapterId) || [];
            arr.push(item);
            itemsByChapter.set(item.chapterId, arr);
        } else if (item.volumeId) {
            const arr = itemsByVolume.get(item.volumeId) || [];
            arr.push(item);
            itemsByVolume.set(item.volumeId, arr);
        }
    }

    // Index lessons by chapterId
    const lessonsByChapter = new Map<string, Lesson[]>();
    for (const lesson of allLessons) {
        const arr = lessonsByChapter.get(lesson.chapterId) || [];
        arr.push(lesson);
        lessonsByChapter.set(lesson.chapterId, arr);
    }

    // Index chapters by volumeId
    const chaptersByVolume = new Map<string, Chapter[]>();
    for (const ch of allChapters) {
        const arr = chaptersByVolume.get(ch.volumeId) || [];
        arr.push(ch);
        chaptersByVolume.set(ch.volumeId, arr);
    }

    // Build hierarchy
    const sortedVolumes = [...volumes].sort((a, b) => (a.volumeNumber || a.order) - (b.volumeNumber || b.order));

    const trainingVolumes: TrainingVolume[] = sortedVolumes.map(volume => {
        const chapters = (chaptersByVolume.get(volume.id) || []).sort((a, b) => a.chapterNumber - b.chapterNumber);

        const trainingChapters: TrainingChapter[] = chapters.map(ch => {
            const lessons = (lessonsByChapter.get(ch.id) || []).sort((a, b) => a.lessonNumber - b.lessonNumber);

            const trainingLessons: TrainingLesson[] = lessons.map(lesson => ({
                id: lesson.id,
                title: lesson.title,
                lessonNumber: lesson.lessonNumber,
                mode: lesson.mode,
                items: (itemsByLesson.get(lesson.id) || []).sort((a, b) => a.order - b.order),
            })).filter(l => l.items.length > 0);

            return {
                id: ch.id,
                title: ch.title,
                chapterNumber: ch.chapterNumber,
                lessons: trainingLessons,
                unassigned: (itemsByChapter.get(ch.id) || []).sort((a, b) => a.order - b.order),
            };
        }).filter(ch => ch.lessons.length > 0 || ch.unassigned.length > 0);

        const volUnassigned = (itemsByVolume.get(volume.id) || []).sort((a, b) => a.order - b.order);
        const totalItems = trainingChapters.reduce((sum, ch) =>
            sum + ch.lessons.reduce((s, l) => s + l.items.length, 0) + ch.unassigned.length, 0
        ) + volUnassigned.length;

        return {
            id: volume.id,
            title: volume.title,
            volumeNumber: volume.volumeNumber || volume.order,
            cefrStart: volume.cefrLevelStart,
            cefrEnd: volume.cefrLevelEnd,
            chapters: trainingChapters,
            unassigned: volUnassigned,
            totalItems,
        };
    }).filter(v => v.totalItems > 0);

    return {
        volumes: trainingVolumes,
        totals: {
            drills: drills.length,
            quizzes: quizzes.length,
            perform: performTasks.length,
        },
    };
}

// ============================================
// MODE BADGE
// ============================================

function ModeBadge({ mode }: { mode: string }) {
    const config: Record<string, { label: string; color: string; icon: typeof BookOpen }> = {
        ACQUIRE: { label: 'ACQ', color: 'text-[#00f3ff] border-[#00f3ff]/30', icon: BookOpen },
        FORGE: { label: 'FRG', color: 'text-[#ffa500] border-[#ffa500]/30', icon: Hammer },
        PERFORM: { label: 'PFM', color: 'text-[#ff0033] border-[#ff0033]/30', icon: Target },
    };
    const c = config[mode] || config.ACQUIRE;
    const Icon = c.icon;
    return (
        <span className={cn('inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9px] font-mono', c.color)}>
            <Icon className="w-2.5 h-2.5" />
            {c.label}
        </span>
    );
}

// ============================================
// FILTER PILLS
// ============================================

function TypeFilter({
    active,
    onChange,
    totals,
}: {
    active: TrainingItemType | null;
    onChange: (type: TrainingItemType | null) => void;
    totals: { drills: number; quizzes: number; perform: number };
}) {
    const filters: { type: TrainingItemType | null; icon: typeof Zap; label: string; color: string; count: number }[] = [
        { type: null, icon: MapIcon, label: 'ALL', color: 'text-[#00f3ff]', count: totals.drills + totals.quizzes + totals.perform },
        { type: 'drill', icon: Zap, label: 'DRILLS', color: 'text-[#ffa500]', count: totals.drills },
        { type: 'quiz', icon: Target, label: 'QUIZZES', color: 'text-[#ff0033]', count: totals.quizzes },
        { type: 'perform', icon: Mic, label: 'PERFORM', color: 'text-[#9333ea]', count: totals.perform },
    ];

    return (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {filters.map(f => {
                const Icon = f.icon;
                const isActive = active === f.type;
                return (
                    <button
                        key={f.label}
                        onClick={() => onChange(f.type)}
                        className={cn(
                            'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono border transition-all whitespace-nowrap',
                            isActive
                                ? cn('border-current', f.color, 'bg-current/10')
                                : 'border-zinc-700 text-zinc-500 hover:border-zinc-500'
                        )}
                    >
                        <Icon className="w-3.5 h-3.5" />
                        {f.label}
                        <span className="text-[10px] opacity-70">{f.count}</span>
                    </button>
                );
            })}
        </div>
    );
}

// ============================================
// ITEM NODES (render zigzag within a group)
// ============================================

function ItemNodes({
    items,
    onNodeClick,
}: {
    items: TrainingItem[];
    onNodeClick: (item: TrainingItem) => void;
}) {
    return (
        <div className="flex flex-col items-center space-y-4">
            {items.map((item, idx) => {
                const offset = idx % 3 === 1 ? 'ml-20' : idx % 3 === 2 ? 'mr-20' : '';
                return (
                    <div key={item.id} className={`relative ${offset}`}>
                        {idx > 0 && (
                            <div className="absolute left-1/2 -translate-x-1/2 -top-4 w-0.5 h-4 bg-zinc-800" />
                        )}
                        <TrainingNode
                            id={item.id}
                            title={item.title}
                            type={item.type}
                            subType={item.subType}
                            difficulty={item.difficulty}
                            onClick={() => onNodeClick(item)}
                            size="lg"
                        />
                    </div>
                );
            })}
        </div>
    );
}

// ============================================
// MAIN PAGE
// ============================================

export default function TrainingMapPage() {
    const { courseId } = useCourseContext();
    const { user } = useAuth();
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<{ volumes: TrainingVolume[]; totals: { drills: number; quizzes: number; perform: number } } | null>(null);
    const [typeFilter, setTypeFilter] = useState<TrainingItemType | null>(null);

    useEffect(() => {
        if (!user) return;
        setLoading(true);
        loadTrainingData(courseId)
            .then(setData)
            .catch(err => console.error('Error loading training map:', err))
            .finally(() => setLoading(false));
    }, [user, courseId]);

    const handleNodeClick = useCallback((item: TrainingItem) => {
        switch (item.type) {
            case 'drill':
                router.push(`/${courseId}/forge?drillId=${item.id}`);
                break;
            case 'quiz':
                router.push(`/${courseId}/perform?quizId=${item.id}`);
                break;
            case 'perform':
                router.push(`/${courseId}/perform?taskId=${item.id}`);
                break;
        }
    }, [router, courseId]);

    // Apply type filter through the hierarchy
    const filteredVolumes = useMemo(() => {
        if (!data) return [];
        if (!typeFilter) return data.volumes;

        return data.volumes.map(v => ({
            ...v,
            chapters: v.chapters.map(ch => ({
                ...ch,
                lessons: ch.lessons.map(l => ({
                    ...l,
                    items: l.items.filter(i => i.type === typeFilter),
                })).filter(l => l.items.length > 0),
                unassigned: ch.unassigned.filter(i => i.type === typeFilter),
            })).filter(ch => ch.lessons.length > 0 || ch.unassigned.length > 0),
            unassigned: v.unassigned.filter(i => i.type === typeFilter),
        })).filter(v => v.chapters.length > 0 || v.unassigned.length > 0);
    }, [data, typeFilter]);

    if (loading) {
        return (
            <div className="font-mono max-w-4xl mx-auto pb-16">
                <Skeleton className="h-12 w-full mb-8" />
                <div className="flex flex-col items-center space-y-6 py-8">
                    <Skeleton className="h-24 w-full max-w-xl rounded-lg" />
                    {[1, 2, 3].map(i => (
                        <Skeleton key={i} className="h-16 w-16 rounded-full" />
                    ))}
                </div>
            </div>
        );
    }

    const totalItems = data ? data.totals.drills + data.totals.quizzes + data.totals.perform : 0;

    return (
        <div className="font-mono max-w-4xl mx-auto pb-16">
            {/* Header */}
            <div className="sticky top-20 z-40 bg-background/95 backdrop-blur border-b border-zinc-800 -mx-4 px-4 py-4 mb-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/${courseId}`)}
                            className="text-zinc-500 hover:text-[#ffa500]"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Panel
                        </Button>
                        <div className="h-4 w-px bg-zinc-700" />
                        <div className="flex items-center gap-2 text-[#ffa500]">
                            <Zap className="w-5 h-5" />
                            <span className="font-bold tracking-wider">TRAINING MAP</span>
                        </div>
                    </div>
                    <span className="text-xs text-zinc-500">{totalItems} actividades</span>
                </div>
            </div>

            {/* Filters */}
            {data && (
                <div className="mb-8">
                    <TypeFilter active={typeFilter} onChange={setTypeFilter} totals={data.totals} />
                </div>
            )}

            {/* Legend */}
            <div className="flex justify-center gap-6 mb-8 text-xs text-zinc-500">
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-[#ffa500]" />
                    <span>Drill</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-[#ff0033]" />
                    <span>Quiz</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-[#9333ea]" />
                    <span>Perform</span>
                </div>
            </div>

            {/* Map */}
            {filteredVolumes.length === 0 ? (
                <div className="text-center py-16">
                    <Zap className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                    <p className="text-zinc-400">No training items found</p>
                    {typeFilter && (
                        <Button variant="ghost" size="sm" onClick={() => setTypeFilter(null)} className="mt-3 text-[#ffa500]">
                            Clear Filter
                        </Button>
                    )}
                </div>
            ) : (
                <div className="flex flex-col items-center">
                    {filteredVolumes.map(volume => (
                        <div key={volume.id} className="w-full max-w-xl mb-10">
                            {/* Volume header */}
                            <div className="relative p-5 rounded-lg border bg-zinc-900/30 border-zinc-800 mb-6">
                                <div className="flex items-center gap-3 mb-1">
                                    <span className="px-2 py-0.5 text-xs font-mono rounded bg-[#ffa500]/20 text-[#ffa500]">
                                        VOL {volume.volumeNumber}
                                    </span>
                                    <span className="text-xs text-zinc-500">
                                        {volume.cefrStart} → {volume.cefrEnd}
                                    </span>
                                </div>
                                <h2 className="text-lg font-bold text-white">{volume.title}</h2>
                                <div className="flex items-center gap-3 mt-2 text-[10px] text-zinc-500 font-mono">
                                    <span>{volume.totalItems} items</span>
                                    <span>•</span>
                                    <span>{volume.chapters.length} chapters</span>
                                </div>
                            </div>

                            {/* Volume-level unassigned */}
                            {volume.unassigned.length > 0 && (
                                <div className="mb-6">
                                    <div className="text-center mb-3">
                                        <span className="text-[10px] font-mono text-zinc-600">— VOLUME LEVEL —</span>
                                    </div>
                                    <ItemNodes items={volume.unassigned} onNodeClick={handleNodeClick} />
                                </div>
                            )}

                            {/* Chapters */}
                            {volume.chapters.map(chapter => (
                                <div key={chapter.id} className="mb-6">
                                    {/* Chapter divider */}
                                    <div className="flex items-center gap-3 py-4">
                                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
                                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border bg-zinc-900/50 border-zinc-700">
                                            <span className="text-[10px] font-mono text-[#00f3ff]">CAP {chapter.chapterNumber}</span>
                                            <span className="text-xs font-bold text-zinc-300">{chapter.title}</span>
                                        </div>
                                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
                                    </div>

                                    {/* Lessons within chapter */}
                                    {chapter.lessons.map(lesson => (
                                        <div key={lesson.id} className="mb-5">
                                            {/* Lesson label */}
                                            <div className="flex items-center justify-center gap-2 mb-3">
                                                <span className="text-[10px] font-mono text-zinc-500">
                                                    L{lesson.lessonNumber}
                                                </span>
                                                <span className="text-xs text-zinc-400">{lesson.title}</span>
                                                <ModeBadge mode={lesson.mode} />
                                                <span className="text-[10px] text-zinc-600">({lesson.items.length})</span>
                                            </div>

                                            {/* Nodes */}
                                            <ItemNodes items={lesson.items} onNodeClick={handleNodeClick} />
                                        </div>
                                    ))}

                                    {/* Chapter-level unassigned */}
                                    {chapter.unassigned.length > 0 && (
                                        <div className="mb-4">
                                            <div className="text-center mb-3">
                                                <span className="text-[10px] font-mono text-zinc-600">— CHAPTER LEVEL —</span>
                                            </div>
                                            <ItemNodes items={chapter.unassigned} onNodeClick={handleNodeClick} />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ))}

                    {/* End marker */}
                    <div className="mt-4 px-6 py-3 border border-[#ffa500]/30 bg-[#ffa500]/5 rounded-full">
                        <span className="text-[#ffa500] font-mono text-sm">⚡ TRAINING COMPLETE</span>
                    </div>
                </div>
            )}
        </div>
    );
}
