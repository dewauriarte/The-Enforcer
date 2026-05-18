import { create } from 'zustand';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { getCourses } from '@/lib/firebase/courses';
import type { Course } from '@/types';

interface RecruitCourseState {
    activeCourseId: string;
    activeCourse: Course | null;
    courses: Course[];
    loading: boolean;
    loadCourses: () => Promise<void>;
    syncFromUser: (activeCourseId?: string, enrolledCourses?: string[]) => void;
    setActiveCourseId: (courseId: string, uid?: string) => Promise<void>;
}

const FALLBACK_COURSE: Course = {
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
};

export const useRecruitCourseStore = create<RecruitCourseState>()((set, get) => ({
    activeCourseId: 'en',
    activeCourse: null,
    courses: [],
    loading: true,

    loadCourses: async () => {
        try {
            const availableCourses = await getCourses();
            const activeCourses = availableCourses.filter(c => c.status === 'active');
            const courses = activeCourses.length > 0 ? activeCourses : [FALLBACK_COURSE];
            const { activeCourseId } = get();
            set({
                courses,
                activeCourse: courses.find(c => c.id === activeCourseId) || null,
            });
        } catch (error) {
            console.error('Error loading courses:', error);
            set({ courses: [FALLBACK_COURSE] });
        }
    },

    syncFromUser: (activeCourseId?: string, enrolledCourses?: string[]) => {
        const courseId = activeCourseId || enrolledCourses?.[0] || 'en';
        const { courses } = get();
        set({
            activeCourseId: courseId,
            activeCourse: courses.find(c => c.id === courseId) || null,
            loading: false,
        });
    },

    setActiveCourseId: async (courseId: string, uid?: string) => {
        const { courses } = get();
        set({
            activeCourseId: courseId,
            activeCourse: courses.find(c => c.id === courseId) || null,
        });

        if (uid) {
            try {
                const userRef = doc(db, 'users', uid);
                await updateDoc(userRef, { activeCourseId: courseId });
            } catch (error) {
                console.error('Error updating active course:', error);
            }
        }
    },
}));
