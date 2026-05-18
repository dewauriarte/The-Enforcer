// ============================================
// RECRUIT COURSE CONTEXT
// Stores active course for recruit/learner panel
// Uses user's activeCourseId from Firebase
// ============================================

'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { getCourses } from '@/lib/firebase/courses';
import type { Course } from '@/types';

interface RecruitCourseContextValue {
    activeCourseId: string;
    activeCourse: Course | null;
    courses: Course[];
    loading: boolean;
    setActiveCourseId: (courseId: string) => Promise<void>;
}

const RecruitCourseContext = createContext<RecruitCourseContextValue | undefined>(undefined);

interface RecruitCourseProviderProps {
    children: ReactNode;
}

export function RecruitCourseProvider({ children }: RecruitCourseProviderProps) {
    const { user, appUser } = useAuth();
    const [activeCourseId, setActiveCourseIdState] = useState<string>('en');
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);

    // Load available courses
    useEffect(() => {
        const loadCourses = async () => {
            try {
                const availableCourses = await getCourses();
                // Only show active courses to recruits
                const activeCourses = availableCourses.filter(c => c.status === 'active');
                setCourses(activeCourses);
            } catch (error) {
                console.error('Error loading courses:', error);
                // Fallback to default English course
                setCourses([{
                    id: 'en',
                    name: 'English',
                    targetLanguage: 'en',
                    nativeName: 'English',
                    flag: '🇺🇸',
                    description: 'Learn English',
                    status: 'active',
                    order: 1,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                }]);
            }
        };
        loadCourses();
    }, []);

    // Sync with user's activeCourseId from Firebase
    useEffect(() => {
        if (appUser?.activeCourseId) {
            setActiveCourseIdState(appUser.activeCourseId);
        } else if (appUser?.enrolledCourses?.length) {
            // Default to first enrolled course
            setActiveCourseIdState(appUser.enrolledCourses[0]);
        }
        setLoading(false);
    }, [appUser]);

    // Update active course in Firebase and local state
    const setActiveCourseId = useCallback(async (courseId: string) => {
        setActiveCourseIdState(courseId);
        
        // Update in Firebase if user is logged in
        if (user?.uid) {
            try {
                const userRef = doc(db, 'users', user.uid);
                await updateDoc(userRef, {
                    activeCourseId: courseId,
                });
            } catch (error) {
                console.error('Error updating active course:', error);
            }
        }
    }, [user]);

    // Get the active course object
    const activeCourse = courses.find(c => c.id === activeCourseId) || null;

    return (
        <RecruitCourseContext.Provider value={{ 
            activeCourseId, 
            activeCourse,
            courses, 
            loading,
            setActiveCourseId 
        }}>
            {children}
        </RecruitCourseContext.Provider>
    );
}

export function useRecruitCourse() {
    const context = useContext(RecruitCourseContext);
    if (context === undefined) {
        throw new Error('useRecruitCourse must be used within RecruitCourseProvider');
    }
    return context;
}

export function useRecruitCourseOptional() {
    return useContext(RecruitCourseContext);
}
