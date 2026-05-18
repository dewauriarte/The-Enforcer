// ============================================
// COURSE HOOK
// Context and helper hook for multi-language courses
// ============================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import { getCourse, getActiveCourses } from '@/lib/firebase';
import type { Course } from '@/types';

/**
 * Hook to fetch and manage course data
 * @param courseId - The course ID (e.g., 'en', 'fr')
 */
export function useCourse(courseId: string | undefined) {
    const [course, setCourse] = useState<Course | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchCourse = useCallback(async () => {
        if (!courseId) {
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const data = await getCourse(courseId);
            if (data) {
                setCourse(data);
            } else {
                setError(`Course "${courseId}" not found`);
            }
        } catch (err) {
            console.error('Error fetching course:', err);
            setError('Failed to load course');
        } finally {
            setIsLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        fetchCourse();
    }, [fetchCourse]);

    return {
        course,
        courseId: courseId || 'en',
        isLoading,
        error,
        refetch: fetchCourse,
    };
}

/**
 * Hook to fetch all available courses
 * Includes fallback to ENGLISH_COURSE if database is empty
 */
export function useAvailableCourses() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const data = await getActiveCourses();
                // If no courses in database, provide fallback English course
                if (data.length === 0) {
                    setCourses([{
                        id: 'en',
                        name: 'English',
                        targetLanguage: 'en',
                        nativeName: 'English',
                        flag: '🇺🇸',
                        description: 'Master English with the DLI/FSI military protocol. Brutal efficiency, zero compromise.',
                        status: 'active',
                        order: 1,
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    }]);
                } else {
                    setCourses(data);
                }
            } catch (err) {
                console.error('Error fetching courses:', err);
                // Even on error, provide fallback
                setCourses([{
                    id: 'en',
                    name: 'English',
                    targetLanguage: 'en',
                    nativeName: 'English',
                    flag: '🇺🇸',
                    description: 'Master English with the DLI/FSI military protocol.',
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

    return { courses, isLoading };
}

/**
 * Default course ID constant
 */
export const DEFAULT_COURSE_ID = 'en';
