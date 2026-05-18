// ============================================
// COURSE CARD COMPONENT
// Display card for course selection on landing page
// ============================================

'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, ChevronRight } from 'lucide-react';
import type { Course } from '@/types';
import { cn } from '@/lib/utils';

export interface CourseCardProps {
    course: Course;
    isEnrolled?: boolean;
    onNotifyMe?: (courseId: string) => void;
}

export function CourseCard({ course, isEnrolled = false, onNotifyMe }: CourseCardProps) {
    const isActive = course.status === 'active';
    const isComingSoon = course.status === 'coming_soon';

    return (
        <Card className={cn(
            'border-zinc-800 bg-zinc-900/30 transition-all h-full',
            isActive && 'hover:bg-zinc-900/50 hover:border-[#00f3ff]/50 cursor-pointer group',
            isComingSoon && 'opacity-70'
        )}>
            <CardHeader className="pb-3">
                {/* Flag */}
                <div className="text-5xl mb-3 filter drop-shadow-lg">
                    {course.flag}
                </div>

                {/* Status Badge */}
                {isComingSoon && (
                    <Badge variant="outline" className="w-fit font-mono text-xs text-yellow-400 border-yellow-400/50 mb-2">
                        COMING SOON
                    </Badge>
                )}

                {/* Title */}
                <CardTitle className={cn(
                    'font-mono text-xl tracking-wider uppercase transition-colors',
                    isActive && 'group-hover:text-[#00f3ff]'
                )}>
                    {course.name}
                </CardTitle>

                <CardDescription className="font-mono text-xs line-clamp-2">
                    {course.description}
                </CardDescription>
            </CardHeader>

            <CardContent>
                {isActive ? (
                    <Link href={`/${course.id}`}>
                        <Button
                            className={cn(
                                'w-full font-mono text-sm rounded-none transition-all',
                                'bg-zinc-800 hover:bg-[#00f3ff] hover:text-black',
                                'border border-zinc-700 hover:border-[#00f3ff]'
                            )}
                            variant="secondary"
                        >
                            {isEnrolled ? 'CONTINUE' : 'DEPLOY'}
                            <ChevronRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                ) : (
                    <Button
                        variant="outline"
                        className="w-full font-mono text-sm rounded-none border-zinc-700 text-zinc-500"
                        onClick={() => onNotifyMe?.(course.id)}
                        disabled
                    >
                        <Bell className="mr-2 h-4 w-4" />
                        NOTIFY ME
                    </Button>
                )}
            </CardContent>
        </Card>
    );
}
