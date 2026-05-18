'use client';

import { useAuth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { TopBar } from "@/components/dashboard/top-bar";
import { useRecruitCourseStore } from "@/stores/recruit-course-store";

function LoadingScreen() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-[#00f3ff] font-mono">
            <div className="flex flex-col items-center gap-4">
                <div className="relative">
                    <div className="w-16 h-16 border-2 border-[#00f3ff]/30 rounded-full"></div>
                    <div className="absolute top-0 left-0 w-16 h-16 border-2 border-[#00f3ff] border-t-transparent rounded-full animate-spin"></div>
                </div>
                <div className="animate-pulse text-sm tracking-widest">SYSTEM_INIT...</div>
            </div>
        </div>
    );
}

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, appUser, loading, signOut } = useAuth();
    const router = useRouter();
    const activeCourseId = useRecruitCourseStore(s => s.activeCourseId);

    // Sidebar state
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        if (typeof window === "undefined") return false;
        const saved = localStorage.getItem("dashboard-sidebar-collapsed");
        return saved ? JSON.parse(saved) : false;
    });

    const toggleSidebar = () => {
        const newState = !sidebarCollapsed;
        setSidebarCollapsed(newState);
        localStorage.setItem("dashboard-sidebar-collapsed", JSON.stringify(newState));
    };

    useEffect(() => {
        if (!loading && !user) {
            router.push('/');
        }
    }, [user, loading, router]);

    if (loading) {
        return <LoadingScreen />;
    }

    if (!user) {
        return null;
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
                    courseId={activeCourseId}
                    className="hidden md:flex z-20"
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
