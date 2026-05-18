// ============================================
// COURSE SELECTION PAGE COMPONENT
// Landing page content for course selection
// ============================================

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CourseGrid } from './course-grid';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/firebase';
import { getActiveCourses } from '@/lib/firebase';
import { SubjectFile } from '@/components/ui/subject-file';
import { Shield } from 'lucide-react';
import Link from 'next/link';
import type { Course } from '@/types';

export function CourseSelectionPage() {
    const { appUser, signOut } = useAuth();
    const router = useRouter();
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Fetch courses
    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const data = await getActiveCourses();
                setCourses(data);
            } catch (error) {
                console.error('Error fetching courses:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchCourses();
    }, []);

    // If only one course and user has it, redirect to it
    useEffect(() => {
        if (!isLoading && courses.length === 1 && appUser?.enrolledCourses?.includes(courses[0].id)) {
            router.push(`/${courses[0].id}`);
        }
    }, [isLoading, courses, appUser, router]);

    const isCommander = (appUser?.role as string) === 'COMMANDER';
    const enrolledCourseIds = appUser?.enrolledCourses || ['en'];

    return (
        <div className="min-h-screen bg-background text-foreground font-mono">
            {/* Header */}
            <header className="border-b border-zinc-800 bg-background/95 backdrop-blur sticky top-0 z-50">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl animate-pulse text-[#00f3ff]">█</span>
                        <h1 className="text-xl font-bold text-[#00f3ff] tracking-widest">
                            THE ENFORCER
                        </h1>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Subject File (Profile) */}
                        <SubjectFile
                            name={appUser?.displayName || 'UNKNOWN'}
                            rank={appUser?.role || 'RECRUIT'}
                            volume={appUser?.currentVolume || 1}
                            integrity={98}
                        />

                        {/* Admin Link */}
                        {isCommander && (
                            <Link href="/admin">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-10 border-[#00f3ff]/50 text-[#00f3ff] hover:bg-[#00f3ff] hover:text-black hover:border-[#00f3ff] transition-all rounded-none gap-2"
                                >
                                    <Shield className="w-4 h-4" />
                                    ADMIN
                                </Button>
                            </Link>
                        )}

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={signOut}
                            className="h-10 border-zinc-700 hover:bg-[#ff0033] hover:text-white hover:border-[#ff0033] transition-all rounded-none"
                        >
                            [ LOGOUT ]
                        </Button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-12">
                {/* Title Section */}
                <div className="text-center mb-12">
                    <p className="text-[#00f3ff] text-sm mb-2">&gt; SELECT_TARGET_LANGUAGE</p>
                    <h2 className="text-3xl font-bold tracking-tight mb-4">
                        COURSE SELECTION
                    </h2>
                    <p className="text-zinc-500 text-sm max-w-md mx-auto">
                        // CHOOSE YOUR TRAINING PROTOCOL. EACH COURSE IS A COMPLETE LANGUAGE ACQUISITION SYSTEM.
                    </p>
                </div>

                {/* Course Grid */}
                <div className="max-w-4xl mx-auto">
                    <CourseGrid
                        courses={courses}
                        isLoading={isLoading}
                        enrolledCourseIds={enrolledCourseIds}
                    />
                </div>

                {/* Footer Info */}
                <div className="text-center mt-12 text-zinc-600 text-xs">
                    <p>// DLI/FSI MILITARY PROTOCOL • BRUTAL EFFICIENCY • ZERO COMPROMISE</p>
                </div>
            </main>
        </div>
    );
}
