'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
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
    LayoutDashboard,
    BookOpen,
    Zap,
    HelpCircle,
    Image,
    Link as LinkIcon,
    FileText,
    Users,
    Activity,
    Settings,
    Shield,
    LogOut,
    Trash2,
    GripVertical,
    MessageSquare,
    Globe,
    Database,
    Gamepad2,
} from 'lucide-react';

interface AdminSidebarProps {
    isCollapsed: boolean;
    onToggle: () => void;
    width: number;
    onWidthChange: (width: number) => void;
    user: {
        displayName?: string;
    };
    onSignOut: () => void;
    className?: string;
}

const sidebarGroups = [
    {
        label: 'Overview',
        items: [
            {
                title: 'Dashboard',
                href: '/admin',
                icon: LayoutDashboard,
                description: 'System Overview & Analytics',
            },
        ],
    },
    {
        label: 'Curriculum',
        separator: true,
        items: [
            {
                title: 'Curriculum',
                href: '/admin/curriculum',
                icon: BookOpen,
                description: 'Volumes, Chapters & Lessons',
            },
            {
                title: 'Drills',
                href: '/admin/drills',
                icon: Zap,
                description: 'Drill Bank Management',
            },
            {
                title: 'Quizzes',
                href: '/admin/quizzes',
                icon: HelpCircle,
                description: 'Quiz Builder & AI Generation',
            },
            {
                title: 'Perform Tasks',
                href: '/admin/perform',
                icon: FileText,
                description: 'Speaking & Writing Tasks',
            },
            {
                title: 'Minigames',
                href: '/admin/minigames',
                icon: Gamepad2,
                description: 'Minigame Item Bank',
            },
        ],
    },
    {
        label: 'Assets',
        separator: true,
        items: [
            {
                title: 'Media Library',
                href: '/admin/media',
                icon: Image,
                description: 'Audio, Video, Documents',
            },
            {
                title: 'Resources',
                href: '/admin/resources',
                icon: LinkIcon,
                description: 'External Links & References',
            },
        ],
    },
    {
        label: 'Management',
        separator: true,
        items: [
            {
                title: 'Users',
                href: '/admin/users',
                icon: Users,
                description: 'User Management & Roles',
            },
            {
                title: 'Courses',
                href: '/admin/courses',
                icon: Globe,
                description: 'Language Course Management',
            },
            {
                title: 'Comms',
                href: '/admin/comms',
                icon: MessageSquare,
                description: 'Inbox / Outbox / Broadcasts',
            },
        ],
    },
    {
        label: 'System',
        separator: true,
        items: [
            {
                title: 'Trash',
                href: '/admin/curriculum/trash',
                icon: Trash2,
                description: 'Deleted Content (30d)',
            },
            {
                title: 'Activity Log',
                href: '/admin/activity',
                icon: Activity,
                description: 'Admin Actions History',
            },
            {
                title: 'Migration',
                href: '/admin/migration',
                icon: Database,
                description: 'Multi-course Data Migration',
            },
            {
                title: 'AI Settings',
                href: '/admin/settings',
                icon: Settings,
                description: 'Gemini API & Model Config',
            },
        ],
    },
];

export function AdminSidebar({
    isCollapsed,
    onToggle,
    width,
    onWidthChange,
    user,
    onSignOut,
    className,
}: AdminSidebarProps) {
    const pathname = usePathname();
    const [isResizing, setIsResizing] = useState(false);
    const sidebarRef = useRef<HTMLElement>(null);

    const startResizing = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        setIsResizing(true);
    }, []);

    const stopResizing = useCallback(() => {
        setIsResizing(false);
    }, []);

    const resize = useCallback(
        (mouseMoveEvent: MouseEvent) => {
            if (isResizing) {
                const newWidth = mouseMoveEvent.clientX;
                // Limit width between 200px and 480px
                if (newWidth > 200 && newWidth < 480) {
                    onWidthChange(newWidth);
                }
            }
        },
        [isResizing, onWidthChange]
    );

    useEffect(() => {
        if (isResizing) {
            window.addEventListener('mousemove', resize);
            window.addEventListener('mouseup', stopResizing);
            // Add global cursor style to body while resizing
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none'; // Prevent text selection
        } else {
            window.removeEventListener('mousemove', resize);
            window.removeEventListener('mouseup', stopResizing);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        }

        return () => {
            window.removeEventListener('mousemove', resize);
            window.removeEventListener('mouseup', stopResizing);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [isResizing, resize, stopResizing]);

    return (
        <TooltipProvider>
            <aside
                ref={sidebarRef}
                className={cn(
                    'relative flex flex-col border-r border-zinc-800 bg-zinc-950/95 backdrop-blur transition-all duration-300 ease-in-out',
                    isResizing && 'transition-none duration-0', // Disable transition while resizing for smooth feel
                    className
                )}
                style={{ width: isCollapsed ? '4rem' : width }}
            >
                {/* Resize Handle */}
                {!isCollapsed && (
                    <div
                        className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize hover:bg-[#00f3ff]/50 active:bg-[#00f3ff] z-50 group transition-colors touch-none"
                        onMouseDown={startResizing}
                    >
                        {/* Visual indicator for resize handle */}
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-8 -mr-2 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            <div className="w-1 h-6 bg-[#00f3ff] rounded-full shadow-[0_0_8px_#00f3ff]" />
                        </div>
                    </div>
                )}

                {/* Toggle Button */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onToggle}
                    className="absolute -right-3 top-6 z-10 h-6 w-6 rounded-full border border-zinc-700 bg-zinc-900 text-zinc-400 hover:bg-[#00f3ff] hover:text-black hover:border-[#00f3ff] transition-all shadow-lg"
                >
                    {isCollapsed ? (
                        <ChevronRight className="h-3 w-3" />
                    ) : (
                        <ChevronLeft className="h-3 w-3" />
                    )}
                </Button>

                {/* Header */}
                <div
                    className={cn(
                        'flex h-16 items-center gap-3 border-b border-zinc-800 px-4 overflow-hidden',
                        isCollapsed && 'justify-center px-2'
                    )}
                >
                    <Shield className="h-6 w-6 text-[#00f3ff] shrink-0" />
                    {!isCollapsed && (
                        <div className="min-w-0 flex-1">
                            <h1 className="font-mono text-sm font-bold text-[#00f3ff] truncate">
                                THE ENFORCER
                            </h1>
                            <p className="font-mono text-xs text-zinc-500 truncate">COMMAND CENTER</p>
                        </div>
                    )}
                </div>

                {/* Navigation */}
                <ScrollArea className="flex-1 overflow-y-auto overflow-x-hidden">
                    <nav className="flex flex-col px-2 py-2">
                        {sidebarGroups.map((group, groupIndex) => (
                            <div key={group.label}>
                                {/* Separator before group (except first) */}
                                {groupIndex > 0 && group.separator && (
                                    <Separator className={cn(
                                        "bg-zinc-800",
                                        isCollapsed ? "my-3" : "my-4"
                                    )} />
                                )}
                                
                                <div className="mb-3">
                                    {/* Group Label */}
                                    {!isCollapsed && (
                                        <div className="px-3 py-2 mb-1">
                                            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                                                {group.label}
                                            </span>
                                        </div>
                                    )}

                                    {/* Group Items */}
                                    <div className="flex flex-col gap-0.5">
                                        {group.items.map((link) => {
                                            const isActive = pathname === link.href;
                                            const Icon = link.icon;

                                            const linkContent = (
                                                <Link
                                                    key={link.href}
                                                    href={link.href}
                                                    className={cn(
                                                        'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all duration-200 group',
                                                        isActive
                                                            ? 'bg-[#00f3ff]/10 text-[#00f3ff]'
                                                            : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100',
                                                        isCollapsed && 'justify-center px-2'
                                                    )}
                                                >
                                                    <Icon className={cn(
                                                        "h-4 w-4 shrink-0 transition-colors",
                                                        isActive ? "text-[#00f3ff]" : "text-zinc-400 group-hover:text-zinc-100"
                                                    )} />

                                                    {!isCollapsed && (
                                                        <span className="font-medium truncate">{link.title}</span>
                                                    )}
                                                </Link>
                                            );

                                            if (isCollapsed) {
                                                return (
                                                    <Tooltip key={link.href} delayDuration={0}>
                                                        <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                                                        <TooltipContent
                                                            side="right"
                                                            className="bg-zinc-950/95 backdrop-blur border-zinc-800 ml-2 p-3 shadow-xl"
                                                            sideOffset={10}
                                                        >
                                                            <div className="flex flex-col gap-1">
                                                                <p className="font-mono text-sm font-bold text-[#00f3ff] tracking-wide">
                                                                    {link.title}
                                                                </p>
                                                                {link.description && (
                                                                    <p className="text-xs text-zinc-400 max-w-[200px] leading-relaxed">
                                                                        {link.description}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                );
                                            }

                                            return <div key={link.href}>{linkContent}</div>;
                                        })}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </nav>
                </ScrollArea>

                {/* Footer */}
                <div className="shrink-0 border-t border-zinc-800 p-4 bg-zinc-950/50">
                    {!isCollapsed && (
                        <div className="mb-4 flex items-center gap-3 px-2">
                            <div className="h-8 w-8 rounded-full bg-[#00f3ff]/10 border border-[#00f3ff]/20 flex items-center justify-center shrink-0">
                                <span className="font-mono text-xs font-bold text-[#00f3ff]">
                                    {user.displayName?.[0]?.toUpperCase() || 'C'}
                                </span>
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-zinc-200">
                                    {user.displayName}
                                </p>
                                <p className="truncate text-[10px] text-zinc-500">
                                    COMMANDER
                                </p>
                            </div>
                        </div>
                    )}
                    <div className="flex flex-col gap-2">
                        {isCollapsed ? (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="w-full text-zinc-400 hover:text-red-400 hover:bg-red-950/30"
                                        onClick={onSignOut}
                                    >
                                        <LogOut className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="right">Sign Out</TooltipContent>
                            </Tooltip>
                        ) : (
                            <Button
                                variant="outline"
                                className="w-full justify-start text-zinc-400 hover:text-red-400 hover:bg-red-950/30 border-zinc-800 hover:border-red-900/50"
                                onClick={onSignOut}
                            >
                                <LogOut className="mr-2 h-4 w-4" />
                                Sign Out
                            </Button>
                        )}
                    </div>
                </div>
            </aside>
        </TooltipProvider>
    );
}
