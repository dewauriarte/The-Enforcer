import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminCourseState {
    selectedCourseId: string;
    setSelectedCourseId: (courseId: string) => void;
}

const STORAGE_KEY = 'admin-selected-course';

export const useAdminCourseStore = create<AdminCourseState>()(
    persist(
        (set) => ({
            selectedCourseId: 'en',
            setSelectedCourseId: (courseId: string) => set({ selectedCourseId: courseId }),
        }),
        {
            name: STORAGE_KEY,
        }
    )
);
