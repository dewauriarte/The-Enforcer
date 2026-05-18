// ============================================
// COURSE GRID COMPONENT
// Grid display of available courses
// ============================================

'use client';

import { CourseCard } from './course-card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Course } from '@/types';
import { COMING_SOON_COURSES } from '@/lib/firebase';

export interface CourseGridProps {
    courses: Course[];
    isLoading?: boolean;
    enrolledCourseIds?: string[];
}

export function CourseGrid({ courses, isLoading, enrolledCourseIds = [] }: CourseGridProps) {
    if (isLoading) {
        return (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-[280px] rounded-lg" />
                ))}
            </div>
        );
    }

    // Combine active courses with coming soon courses (filter out duplicates)
    const existingIds = new Set(courses.map(c => c.id));
    const allCourses: Course[] = [
        ...courses,
        ...COMING_SOON_COURSES
            .filter(c => !existingIds.has(c.id)) // Only add if not already in database
            .map(c => ({
                ...c,
                createdAt: new Date(),
                updatedAt: new Date(),
            })),
    ].sort((a, b) => a.order - b.order);

    return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allCourses.map((course) => (
                <CourseCard
                    key={course.id}
                    course={course}
                    isEnrolled={enrolledCourseIds.includes(course.id)}
                />
            ))}
        </div>
    );
}
