'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetClose,
} from '@/components/ui/sheet';
import {
    Menu,
    LayoutDashboard,
    BookOpen,
    Zap,
    HelpCircle,
    Image,
    Link as LinkIcon,
    Users,
    Activity,
    Settings,
    Shield,
    LogOut,
    Trash2,
    Eye,
    MessageSquare,
    Globe,
    Database,
} from 'lucide-react';

interface AdminMobileNavProps {
    user: {
        displayName?: string;
    };
    onSignOut: () => void;
}

const sidebarGroups = [
    {
        label: 'Overview',
        items: [
            {
                title: 'Dashboard',
                href: '/admin',
                icon: LayoutDashboard,
            },
        ],
    },
    {
        label: 'Content',
        items: [
            {
                title: 'Curriculum',
                href: '/admin/curriculum',
                icon: BookOpen,
            },
            {
                title: 'Trash',
                href: '/admin/curriculum/trash',
                icon: Trash2,
            },
            {
                title: 'Drills',
                href: '/admin/drills',
                icon: Zap,
            },
            {
                title: 'Quizzes',
                href: '/admin/quizzes',
                icon: HelpCircle,
            },
        ],
    },
    {
        label: 'Assets',
        items: [
            {
                title: 'Media Library',
                href: '/admin/media',
                icon: Image,
            },
            {
                title: 'Resources',
                href: '/admin/resources',
                icon: LinkIcon,
            },
        ],
    },
    {
        label: 'System',
        items: [
            {
                title: 'Comms',
                href: '/admin/comms',
                icon: MessageSquare,
            },
            {
                title: 'Users',
                href: '/admin/users',
                icon: Users,
            },
            {
                title: 'Courses',
                href: '/admin/courses',
                icon: Globe,
            },
            {
                title: 'Activity Log',
                href: '/admin/activity',
                icon: Activity,
            },
            {
                title: 'Migration',
                href: '/admin/migration',
                icon: Database,
            },
            {
                title: 'AI Settings',
                href: '/admin/settings',
                icon: Settings,
            },
        ],
    },
];

export function AdminMobileNav({ user, onSignOut }: AdminMobileNavProps) {
    const pathname = usePathname();

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden text-zinc-400 hover:text-[#00f3ff] hover:bg-[#00f3ff]/10"
                >
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent
                side="left"
                className="w-72 bg-zinc-950 border-zinc-800 p-0 flex flex-col h-full max-h-[100dvh]"
            >
                <SheetHeader className="border-b border-zinc-800 p-4">
                    <SheetTitle className="flex items-center gap-3">
                        <Shield className="h-6 w-6 text-[#00f3ff]" />
                        <div>
                            <span className="text-[#00f3ff] font-bold tracking-widest block">
                                THE ENFORCER
                            </span>
                            <span className="text-xs text-zinc-500">COMMAND CENTER</span>
                        </div>
                    </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto overscroll-contain">
                    {/* User Info */}
                    <div className="p-4 border-b border-zinc-800">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00f3ff]/20 shrink-0">
                                <span className="font-mono text-sm font-bold text-[#00f3ff]">
                                    {user.displayName?.[0]?.toUpperCase() || 'C'}
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-zinc-200 truncate">
                                    {user.displayName || 'COMMANDER'}
                                </p>
                                <p className="text-xs text-[#00f3ff]">COMMANDER</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation with Groups */}
                    <nav className="py-2">
                        {sidebarGroups.map((group, groupIndex) => (
                            <div key={group.label}>
                                {/* Group Label */}
                                <div className="px-4 py-2">
                                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                                        {group.label}
                                    </span>
                                </div>
                                
                                {/* Group Items */}
                                <div className="flex flex-col">
                                    {group.items.map((link) => {
                                        const isActive = pathname === link.href;
                                        const Icon = link.icon;

                                        return (
                                            <SheetClose asChild key={link.href}>
                                                <Link
                                                    href={link.href}
                                                    className={cn(
                                                        'flex items-center gap-4 px-4 py-3 text-sm font-mono transition-all duration-200',
                                                        'hover:bg-[#00f3ff]/10 hover:text-[#00f3ff] active:bg-[#00f3ff]/20',
                                                        isActive
                                                            ? 'bg-[#00f3ff]/15 text-[#00f3ff] border-l-2 border-[#00f3ff]'
                                                            : 'text-zinc-400 border-l-2 border-transparent'
                                                    )}
                                                >
                                                    <Icon className="h-5 w-5 shrink-0" />
                                                    <span>{link.title}</span>
                                                </Link>
                                            </SheetClose>
                                        );
                                    })}
                                </div>
                                
                                {/* Separator between groups */}
                                {groupIndex < sidebarGroups.length - 1 && (
                                    <Separator className="my-2 mx-4 bg-zinc-800" />
                                )}
                            </div>
                        ))}
                    </nav>
                </div>

                {/* Footer */}
                <div className="shrink-0 border-t border-zinc-800 p-4 bg-zinc-950">
                    <SheetClose asChild>
                        <Button
                            variant="outline"
                            className="w-full border-zinc-700 text-zinc-400 hover:text-red-400 hover:bg-red-950/30 hover:border-red-900/50 gap-2"
                            onClick={onSignOut}
                        >
                            <LogOut className="w-4 h-4" />
                            Sign Out
                        </Button>
                    </SheetClose>
                </div>
            </SheetContent>
        </Sheet>
    );
}
