'use client';

import { X, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { Volume, Chapter, Lesson } from '@/types';

interface CurriculumFiltersProps {
    volumes: Volume[];
    allChapters: Chapter[];
    allLessons: Lesson[];
    filterVolume: string;
    setFilterVolume: (value: string) => void;
    filterChapter: string;
    setFilterChapter: (value: string) => void;
    filterLesson: string;
    setFilterLesson: (value: string) => void;
    // Optional additional filters
    filterType?: string;
    setFilterType?: (value: string) => void;
    typeOptions?: { value: string; label: string }[];
    filterStatus?: string;
    setFilterStatus?: (value: string) => void;
    showClearButton?: boolean;
}

export function CurriculumFilters({
    volumes,
    allChapters,
    allLessons,
    filterVolume,
    setFilterVolume,
    filterChapter,
    setFilterChapter,
    filterLesson,
    setFilterLesson,
    filterType,
    setFilterType,
    typeOptions,
    filterStatus,
    setFilterStatus,
    showClearButton = true,
}: CurriculumFiltersProps) {
    const filteredChapters = filterVolume !== 'all'
        ? allChapters.filter(c => c.volumeId === filterVolume)
        : [];

    const filteredLessons = filterChapter !== 'all'
        ? allLessons.filter(l => l.chapterId === filterChapter)
        : [];

    const hasActiveFilters = filterVolume !== 'all' || filterChapter !== 'all' || filterLesson !== 'all' ||
        (filterType && filterType !== 'all') || (filterStatus && filterStatus !== 'all');

    const clearAllFilters = () => {
        setFilterVolume('all');
        setFilterChapter('all');
        setFilterLesson('all');
        if (setFilterType) setFilterType('all');
        if (setFilterStatus) setFilterStatus('all');
    };

    const handleVolumeChange = (value: string) => {
        setFilterVolume(value);
        setFilterChapter('all');
        setFilterLesson('all');
    };

    const handleChapterChange = (value: string) => {
        setFilterChapter(value);
        setFilterLesson('all');
    };

    // Calculate grid columns based on number of filters
    const hasTypeFilter = filterType !== undefined && setFilterType && typeOptions;
    const hasStatusFilter = filterStatus !== undefined && setFilterStatus;
    const totalFilters = 3 + (hasTypeFilter ? 1 : 0) + (hasStatusFilter ? 1 : 0);
    const gridCols = totalFilters <= 3 ? 'lg:grid-cols-3' : totalFilters === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-5';

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 font-mono text-sm">
                        <Filter className="h-4 w-4" />
                        FILTERS
                    </CardTitle>
                    {showClearButton && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="font-mono text-xs h-6 px-2 text-muted-foreground hover:text-terminal-red"
                            onClick={clearAllFilters}
                            disabled={!hasActiveFilters}
                        >
                            <X className="h-3 w-3 mr-1" />
                            Clear
                        </Button>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                <div className={`grid grid-cols-1 sm:grid-cols-2 ${gridCols} gap-3`}>
                    <Select value={filterVolume} onValueChange={handleVolumeChange}>
                        <SelectTrigger className="font-mono text-sm w-full">
                            <SelectValue placeholder="All Volumes" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Volumes</SelectItem>
                            {volumes.map((vol) => (
                                <SelectItem key={vol.id} value={vol.id}>
                                    Vol {vol.volumeNumber}: {vol.title}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select
                        value={filterChapter}
                        onValueChange={handleChapterChange}
                        disabled={filterVolume === 'all'}
                    >
                        <SelectTrigger className="font-mono text-sm w-full">
                            <SelectValue placeholder="All Chapters" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Chapters</SelectItem>
                            {filteredChapters.map((ch) => (
                                <SelectItem key={ch.id} value={ch.id}>
                                    Ch {ch.chapterNumber}: {ch.title}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select
                        value={filterLesson}
                        onValueChange={setFilterLesson}
                        disabled={filterChapter === 'all'}
                    >
                        <SelectTrigger className="font-mono text-sm w-full">
                            <SelectValue placeholder="All Lessons" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Lessons</SelectItem>
                            {filteredLessons.map((lesson) => (
                                <SelectItem key={lesson.id} value={lesson.id}>
                                    L{lesson.lessonNumber}: {lesson.title}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {hasTypeFilter && (
                        <Select value={filterType} onValueChange={setFilterType}>
                            <SelectTrigger className="font-mono text-sm w-full">
                                <SelectValue placeholder="All Types" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                {typeOptions.map(({ value, label }) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                    {hasStatusFilter && (
                        <Select value={filterStatus} onValueChange={setFilterStatus}>
                            <SelectTrigger className="font-mono text-sm w-full">
                                <SelectValue placeholder="All Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="draft">Draft</SelectItem>
                                <SelectItem value="published">Published</SelectItem>
                                <SelectItem value="archived">Archived</SelectItem>
                            </SelectContent>
                        </Select>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
