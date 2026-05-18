// ============================================
// ADMIN COURSE CONTEXT
// Stores selected course for admin panel filtering
// ============================================

'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface AdminCourseContextValue {
    selectedCourseId: string;
    setSelectedCourseId: (courseId: string) => void;
}

const AdminCourseContext = createContext<AdminCourseContextValue | undefined>(undefined);

const STORAGE_KEY = 'admin-selected-course';

interface AdminCourseProviderProps {
    children: ReactNode;
}

export function AdminCourseProvider({ children }: AdminCourseProviderProps) {
    const [selectedCourseId, setSelectedCourseIdState] = useState<string>(() => {
        if (typeof window === 'undefined') return 'en';
        return localStorage.getItem(STORAGE_KEY) || 'en';
    });

    const setSelectedCourseId = (courseId: string) => {
        setSelectedCourseIdState(courseId);
        if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEY, courseId);
        }
    };

    return (
        <AdminCourseContext.Provider value={{ selectedCourseId, setSelectedCourseId }}>
            {children}
        </AdminCourseContext.Provider>
    );
}

export function useAdminCourse() {
    const context = useContext(AdminCourseContext);
    if (context === undefined) {
        throw new Error('useAdminCourse must be used within AdminCourseProvider');
    }
    return context;
}
