// ============================================
// COURSE CONTEXT PROVIDER
// Provides course data to all child components
// ============================================

'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useCourse } from '@/hooks/useCourse';
import type { Course } from '@/types';

interface CourseContextValue {
    courseId: string;
    course: Course | null;
    isLoading: boolean;
    error: string | null;
}

const CourseContext = createContext<CourseContextValue | undefined>(undefined);

interface CourseProviderProps {
    courseId: string;
    children: ReactNode;
}

export function CourseProvider({ courseId, children }: CourseProviderProps) {
    const { course, isLoading, error } = useCourse(courseId);

    return (
        <CourseContext.Provider
            value={{
                courseId,
                course,
                isLoading,
                error,
            }}
        >
            {children}
        </CourseContext.Provider>
    );
}

export function useCourseContext() {
    const context = useContext(CourseContext);
    if (context === undefined) {
        throw new Error('useCourseContext must be used within a CourseProvider');
    }
    return context;
}

// Default export for convenience
export { CourseContext };
