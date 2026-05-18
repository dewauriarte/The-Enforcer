// ============================================
// COURSE LAYOUT
// Wraps all course-specific routes with CourseProvider
// ============================================

'use client';

import { useParams, useRouter, notFound } from 'next/navigation';
import { useAuth } from '@/lib/firebase';
import { useEffect, useState } from 'react';
import { CourseProvider } from '@/lib/course-context';

import { Sidebar } from '@/components/dashboard/sidebar';
import { TopBar } from '@/components/dashboard/top-bar';

// Valid course IDs
const VALID_COURSES = ['en', 'fr', 'de'];

function LoadingScreen({ courseId }: { courseId: string }) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-[#00f3ff] font-mono">
            <div className="flex flex-col items-center gap-4">
                <div className="relative">
                    <div className="w-16 h-16 border-2 border-[#00f3ff]/30 rounded-full"></div>
                    <div className="absolute top-0 left-0 w-16 h-16 border-2 border-[#00f3ff] border-t-transparent rounded-full animate-spin"></div>
                </div>
                <div suppressHydrationWarning translate="no" className="animate-pulse text-sm tracking-widest notranslate">LOADING_{courseId.toUpperCase()}...</div>
            </div>
        </div>
    );
}

function CourseLayoutContent({ 
    children, 
    courseId 
}: { 
    children: React.ReactNode;
    courseId: string;
}) {
    const { user, appUser, loading, signOut } = useAuth();
    const router = useRouter();
    const [accessDenied, setAccessDenied] = useState(false);

    // Sidebar state
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        if (typeof window === 'undefined') return false;
        const saved = localStorage.getItem('dashboard-sidebar-collapsed');
        return saved ? JSON.parse(saved) : false;
    });

    const toggleSidebar = () => {
        const newState = !sidebarCollapsed;
        setSidebarCollapsed(newState);
        localStorage.setItem('dashboard-sidebar-collapsed', JSON.stringify(newState));
    };

    // Check if course is valid
    useEffect(() => {
        if (!VALID_COURSES.includes(courseId)) {
            notFound();
        }
    }, [courseId]);

    // Redirect unauthenticated users
    useEffect(() => {
        if (!loading && !user) {
            router.push('/');
        }
    }, [user, loading, router]);

    // Check course enrollment/access
    useEffect(() => {
        if (!loading && user && appUser) {
            // Check if user has access to this course
            // Access is granted if:
            // 1. User is admin
            // 2. User is enrolled in this course
            // 3. Course is in user's activeCourses array
            const isAdmin = appUser.role === 'COMMANDER';
            const enrolledCourses = appUser.enrolledCourses || [];
            const activeCourses = appUser.activeCourses || [];
            
            const hasAccess = isAdmin || 
                enrolledCourses.includes(courseId) || 
                activeCourses.includes(courseId) ||
                // Default: allow access to 'en' course for all users (starter course)
                courseId === 'en';
            
            if (!hasAccess) {
                setAccessDenied(true);
            }
        }
    }, [loading, user, appUser, courseId]);

    if (loading) {
        return <LoadingScreen courseId={courseId} />;
    }

    if (!user || !VALID_COURSES.includes(courseId)) {
        return null;
    }

    // Show access denied screen
    if (accessDenied) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white font-mono">
                <div className="text-center space-y-4 max-w-md mx-auto p-8">
                    <div className="text-6xl mb-4">🔒</div>
                    <h1 className="text-2xl font-bold text-[#ff0033]">ACCESS DENIED</h1>
                    <p className="text-zinc-400">
                        You don't have access to this course. Please enroll first or contact support.
                    </p>
                    <button
                        onClick={() => router.push('/')}
                        className="mt-6 px-6 py-2 bg-[#00f3ff] text-black font-bold rounded hover:bg-[#00f3ff]/80 transition-colors"
                    >
                        RETURN TO COURSE SELECTION
                    </button>
                </div>
            </div>
        );
    }

    const userData = {
        displayName: appUser?.displayName || user.displayName || 'Operator',
        email: appUser?.email || user.email || '',
        currentVolume: appUser?.currentVolume || 0,
        role: appUser?.role || 'USER',
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-[#00f3ff]/20 selection:text-[#00f3ff]">
            {/* Background Grid Effect */}
            <div className="fixed inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

            <div className="flex h-screen overflow-hidden relative">
                {/* Sidebar - Desktop Only */}
                <Sidebar
                    isCollapsed={sidebarCollapsed}
                    onToggle={toggleSidebar}
                    className="hidden md:flex z-20"
                    courseId={courseId}
                />

                <div className="flex-1 flex flex-col overflow-hidden relative z-10">
                    {/* Top Bar */}
                    <TopBar user={userData} onSignOut={signOut} />

                    {/* Main Content */}
                    <main className="flex-1 overflow-auto">
                        <div className="container mx-auto p-4 md:p-6 pb-20 md:pb-6 max-w-7xl">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}

export default function CourseLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const params = useParams();
    const courseId = params.courseId as string;

    return (
        <CourseProvider courseId={courseId}>
            <CourseLayoutContent courseId={courseId}>
                {children}
            </CourseLayoutContent>
        </CourseProvider>
    );
}
