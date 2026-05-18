'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    ChevronLeft,
    ChevronRight,
    BookOpen,
    Hammer,
    Target,
    BarChart3,
    Brain,
    Flame,
    AlertCircle,
    Zap,
    Gamepad2,
    Library,
    LayoutDashboard,
    List,
} from 'lucide-react';

interface SidebarProps {
    isCollapsed: boolean;
    onToggle: () => void;
    className?: string;
    courseId?: string;
}

interface NavItem {
    title: string;
    href: string;
    icon: React.ReactNode;
    description?: string;
    color?: string;
}

interface NavLinkProps {
    item: NavItem;
    isCollapsed: boolean;
    pathname: string;
}

function NavLink({ item, isCollapsed, pathname }: NavLinkProps) {
    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

    const linkContent = (
        <Link
            href={item.href}
            className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all duration-200 group relative',
                isActive
                    ? 'bg-[#00f3ff]/10 text-[#00f3ff]'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800',
                isCollapsed && 'justify-center px-2'
            )}
        >
            <span className={cn(
                "transition-all duration-300 transform group-hover:scale-110",
                item.color,
                !isActive && "text-zinc-400 group-hover:text-zinc-200",
                isActive && "text-[#00f3ff]"
            )}>
                {item.icon}
            </span>
            {!isCollapsed && (
                <span className="font-medium">{item.title}</span>
            )}
        </Link>
    );

    if (isCollapsed) {
        return (
            <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                <TooltipContent
                    side="right"
                    className="bg-zinc-950/95 backdrop-blur border-zinc-800 ml-2 p-3 shadow-xl"
                    sideOffset={10}
                >
                    <div className="flex flex-col gap-1">
                        <p className={cn("font-mono text-sm font-bold tracking-wide", item.color || "text-[#00f3ff]")}>
                            {item.title}
                        </p>
                        {item.description && (
                            <p className="text-xs text-zinc-400 max-w-[200px] leading-relaxed">
                                {item.description}
                            </p>
                        )}
                    </div>
                </TooltipContent>
            </Tooltip>
        );
    }

    return linkContent;
}

// MODES
const getCourseNavItems = (courseId: string): NavItem[] => [
    {
        title: 'ACQUIRE',
        href: `/${courseId}/acquire`,
        icon: <BookOpen className="w-5 h-5" />,
        description: 'Learn new content',
        color: 'text-[#00f3ff]',
    },
    {
        title: 'FORGE',
        href: `/${courseId}/forge`,
        icon: <Hammer className="w-5 h-5" />,
        description: 'Practice & drill',
        color: 'text-[#00ff41]',
    },
    {
        title: 'PERFORM',
        href: `/${courseId}/perform`,
        icon: <Target className="w-5 h-5" />,
        description: 'Test your skills',
        color: 'text-[#ff0033]',
    },
];

// CONTENT: Curriculum + Training + Library
const getCourseContentNavItems = (courseId: string): NavItem[] => [
    {
        title: 'CURRICULUM',
        href: `/${courseId}/curriculum`,
        icon: <List className="w-5 h-5" />,
        description: 'Full course map',
        color: 'text-white',
    },
    {
        title: 'TRAINING',
        href: `/${courseId}/training`,
        icon: <Zap className="w-5 h-5" />,
        description: 'Drills, quizzes & tasks',
        color: 'text-[#ffa500]',
    },
    {
        title: 'LIBRARY',
        href: `/${courseId}/library`,
        icon: <Library className="w-5 h-5" />,
        description: 'Minigames, media & resources',
        color: 'text-[#00f3ff]',
    },
];

// TOOLS
const getCourseToolsNavItems = (courseId: string): NavItem[] => [
    {
        title: 'STATS',
        href: `/${courseId}/stats`,
        icon: <BarChart3 className="w-5 h-5" />,
        description: 'View statistics',
    },
    {
        title: 'SRS CARDS',
        href: `/${courseId}/srs`,
        icon: <Brain className="w-5 h-5" />,
        description: 'Spaced repetition',
    },
    {
        title: 'STREAKS',
        href: `/${courseId}/streaks`,
        icon: <Flame className="w-5 h-5" />,
        description: 'Daily progress',
    },
    {
        title: 'ERROR BANK',
        href: `/${courseId}/errors`,
        icon: <AlertCircle className="w-5 h-5" />,
        description: 'Review mistakes',
    },
];

export function Sidebar({ isCollapsed, onToggle, className, courseId }: SidebarProps) {
    const pathname = usePathname();

    const mainNavItems = courseId ? getCourseNavItems(courseId) : [];
    const contentNavItems = courseId ? getCourseContentNavItems(courseId) : [];
    const toolsNavItems = courseId ? getCourseToolsNavItems(courseId) : [];

    return (
        <TooltipProvider>
            <aside
                className={cn(
                    'relative flex flex-col border-r border-zinc-800 bg-background/95 backdrop-blur transition-all duration-300',
                    isCollapsed ? 'w-16' : 'w-56',
                    className
                )}
            >
                {/* Toggle Button */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onToggle}
                    className="absolute -right-3 top-6 z-10 h-6 w-6 rounded-full border border-zinc-700 bg-zinc-900 hover:bg-[#00f3ff] hover:text-black hover:border-[#00f3ff] transition-all"
                >
                    {isCollapsed ? (
                        <ChevronRight className="h-3 w-3" />
                    ) : (
                        <ChevronLeft className="h-3 w-3" />
                    )}
                </Button>

                <ScrollArea className="flex-1 py-4">
                    {courseId ? (
                        <>
                            {/* Dashboard */}
                            <div className="px-2 mb-4">
                                <NavLink isCollapsed={isCollapsed} pathname={pathname} item={{
                                    title: 'PANEL',
                                    href: `/${courseId}`,
                                    icon: <LayoutDashboard className="w-5 h-5" />,
                                    description: 'Main dashboard',
                                    color: 'text-white',
                                }} />
                            </div>

                            <Separator className="bg-zinc-800 mx-2" />

                            {/* MODES */}
                            <div className="px-2 mt-4 mb-4">
                                {!isCollapsed && (
                                    <h3 className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                                        MODES
                                    </h3>
                                )}
                                <nav className="flex flex-col gap-1">
                                    {mainNavItems.map((item) => (
                                        <NavLink key={item.href} item={item} isCollapsed={isCollapsed} pathname={pathname} />
                                    ))}
                                </nav>
                            </div>

                            <Separator className="bg-zinc-800 mx-2" />

                            {/* CONTENT */}
                            <div className="px-2 mt-4 mb-4">
                                {!isCollapsed && (
                                    <h3 className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                                        CONTENT
                                    </h3>
                                )}
                                <nav className="flex flex-col gap-1">
                                    {contentNavItems.map((item) => (
                                        <NavLink key={item.href} item={item} isCollapsed={isCollapsed} pathname={pathname} />
                                    ))}
                                </nav>
                            </div>

                            <Separator className="bg-zinc-800 mx-2" />

                            {/* TOOLS */}
                            <div className="px-2 mt-4">
                                {!isCollapsed && (
                                    <h3 className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                                        TOOLS
                                    </h3>
                                )}
                                <nav className="flex flex-col gap-1">
                                    {toolsNavItems.map((item) => (
                                        <NavLink key={item.href} item={item} isCollapsed={isCollapsed} pathname={pathname} />
                                    ))}
                                </nav>
                            </div>
                        </>
                    ) : (
                        !isCollapsed && (
                            <div className="px-4 py-8 text-center">
                                <p className="text-xs text-zinc-500">
                                    Select a course to view navigation
                                </p>
                            </div>
                        )
                    )}
                </ScrollArea>

                {/* System Status */}
                {!isCollapsed && (
                    <div className="border-t border-zinc-800 p-3">
                        <div className="flex items-center gap-2 text-xs text-zinc-500">
                            <Zap className="w-3 h-3 text-[#00ff41]" />
                            <span>SYSTEM ONLINE</span>
                        </div>
                    </div>
                )}
            </aside>
        </TooltipProvider>
    );
}
