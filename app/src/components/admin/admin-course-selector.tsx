// ============================================
// ADMIN COURSE SELECTOR
// Dropdown to select active course in admin panel
// ============================================

'use client';

import { useState, useEffect } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { getCourses, COMING_SOON_COURSES } from '@/lib/firebase';
import type { Course } from '@/types';

interface AdminCourseSelectorProps {
    value: string;
    onValueChange: (courseId: string) => void;
    className?: string;
}

export function AdminCourseSelector({
    value,
    onValueChange,
    className
}: AdminCourseSelectorProps) {
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const data = await getCourses();
                // If no courses in DB, use default English
                if (data.length === 0) {
                    setCourses([{
                        id: 'en',
                        name: 'English',
                        targetLanguage: 'en',
                        nativeName: 'English',
                        flag: '🇺🇸',
                        description: 'English course',
                        status: 'active',
                        order: 1,
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    }]);
                } else {
                    setCourses(data);
                }
            } catch (error) {
                console.error('Error fetching courses:', error);
                // Fallback to default
                setCourses([{
                    id: 'en',
                    name: 'English',
                    targetLanguage: 'en',
                    nativeName: 'English',
                    flag: '🇺🇸',
                    description: 'English course',
                    status: 'active',
                    order: 1,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                }]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchCourses();
    }, []);

    const selectedCourse = courses.find(c => c.id === value);

    return (
        <Select value={value} onValueChange={onValueChange} disabled={isLoading}>
            <SelectTrigger className={className}>
                <SelectValue>
                    {isLoading ? (
                        <span className="text-muted-foreground">Loading...</span>
                    ) : selectedCourse ? (
                        <span className="flex items-center gap-2">
                            <span>{selectedCourse.flag}</span>
                            <span className="font-mono text-xs truncate">{selectedCourse.name.toUpperCase()}</span>
                        </span>
                    ) : (
                        <span className="text-muted-foreground">Select course</span>
                    )}
                </SelectValue>
            </SelectTrigger>
            <SelectContent>
                {courses.map((course) => (
                    <SelectItem
                        key={course.id}
                        value={course.id}
                        disabled={course.status !== 'active'}
                    >
                        <div className="flex items-center gap-2">
                            <span>{course.flag}</span>
                            <span className="font-mono text-xs">{course.name.toUpperCase()}</span>
                            {course.status === 'coming_soon' && (
                                <Badge variant="outline" className="text-[10px] text-yellow-400 border-yellow-400/50">
                                    SOON
                                </Badge>
                            )}
                        </div>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
