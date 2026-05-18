'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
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
    BookOpen,
    Hammer,
    Target,
    BarChart3,
    Brain,
    Flame,
    AlertCircle,
    Inbox,
    Settings,
    HelpCircle,
    Shield,
    LogOut,
    Zap,
    User,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface MobileNavProps {
    user: {
        displayName?: string;
        email?: string;
        currentVolume?: number;
        role?: string;
    };
    onSignOut: () => void;
}

interface NavItem {
    title: string;
    href: string;
    icon: React.ReactNode;
    color?: string;
}

const mainNavItems: NavItem[] = [
    {
        title: 'ACQUIRE',
        href: '/acquire',
        icon: <BookOpen className="w-5 h-5" />,
        color: 'text-[#00f3ff]',
    },
    {
        title: 'FORGE',
        href: '/forge',
        icon: <Hammer className="w-5 h-5" />,
        color: 'text-[#00ff41]',
    },
    {
        title: 'PERFORM',
        href: '/perform',
        icon: <Target className="w-5 h-5" />,
        color: 'text-[#ff0033]',
    },
];

const toolsNavItems: NavItem[] = [
    {
        title: 'INBOX',
        href: '/inbox',
        icon: <Inbox className="w-5 h-5" />,
        color: 'text-[#00f3ff]',
    },
    {
        title: 'STATS',
        href: '/stats',
        icon: <BarChart3 className="w-5 h-5" />,
    },
    {
        title: 'SRS CARDS',
        href: '/srs',
        icon: <Brain className="w-5 h-5" />,
    },
    {
        title: 'STREAKS',
        href: '/streaks',
        icon: <Flame className="w-5 h-5" />,
    },
    {
        title: 'ERROR BANK',
        href: '/errors',
        icon: <AlertCircle className="w-5 h-5" />,
    },
];

const bottomNavItems: NavItem[] = [
    {
        title: 'SETTINGS',
        href: '/settings',
        icon: <Settings className="w-5 h-5" />,
    },
    {
        title: 'HELP',
        href: '/help',
        icon: <HelpCircle className="w-5 h-5" />,
    },
];

export function MobileNav({ user, onSignOut }: MobileNavProps) {
    const pathname = usePathname();

    const getInitials = (name?: string) => {
        if (!name) return 'OP';
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const NavLink = ({ item, onClose }: { item: NavItem; onClose: () => void }) => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

        return (
            <SheetClose asChild>
                <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                        'flex items-center gap-4 rounded-none px-4 py-3 text-sm font-medium transition-all duration-300 relative overflow-hidden group',
                        'hover:bg-zinc-900',
                        isActive 
                            ? 'bg-[#00f3ff]/10 text-[#00f3ff] shadow-[inset_3px_0_0_0_#00f3ff]' 
                            : 'text-zinc-400 hover:text-[#00f3ff] hover:pl-6'
                    )}
                >
                    {isActive && (
                        <div className="absolute inset-0 bg-gradient-to-r from-[#00f3ff]/5 to-transparent pointer-events-none" />
                    )}
                    <span className={cn(
                        "transition-all duration-300 group-hover:scale-110",
                        item.color, 
                        isActive && 'text-[#00f3ff] drop-shadow-[0_0_5px_rgba(0,243,255,0.5)]'
                    )}>
                        {item.icon}
                    </span>
                    <span className="tracking-wider relative z-10">{item.title}</span>
                </Link>
            </SheetClose>
        );
    };

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden text-zinc-400 hover:text-[#00f3ff] hover:bg-[#00f3ff]/10 transition-colors duration-300"
                >
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent
                side="left"
                className="w-72 bg-zinc-950 border-r border-zinc-800 p-0"
            >
                <SheetHeader className="border-b border-zinc-800 p-4">
                    <SheetTitle className="flex items-center gap-3 group">
                        <div className="relative">
                            <span className="text-xl text-[#00f3ff] transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(0,243,255,0.8)]">█</span>
                            <span className="absolute inset-0 text-xl text-[#00f3ff] animate-ping opacity-0 group-hover:opacity-30">█</span>
                        </div>
                        <span className="text-[#00f3ff] font-bold tracking-widest transition-all duration-300 group-hover:drop-shadow-[0_0_5px_rgba(0,243,255,0.5)]">THE ENFORCER</span>
                    </SheetTitle>
                </SheetHeader>

                <ScrollArea className="flex-1 h-[calc(100vh-180px)]">
                    {/* User Info */}
                    <div className="p-4 border-b border-zinc-800">
                        <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10 border border-[#00f3ff]/50">
                                <AvatarFallback className="bg-zinc-900 text-[#00f3ff] font-mono">
                                    {getInitials(user.displayName)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-zinc-200 truncate">
                                    {user.displayName || 'OPERATOR'}
                                </p>
                                <div className="flex items-center gap-2 text-xs text-zinc-500">
                                    <span>V{user.currentVolume || 0}</span>
                                    {user.role === 'COMMANDER' && (
                                        <>
                                            <span>•</span>
                                            <span className="text-[#00f3ff]">COMMANDER</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Navigation */}
                    <div className="py-4">
                        <h3 className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                            MODES
                        </h3>
                        <nav className="flex flex-col">
                            {mainNavItems.map((item) => (
                                <NavLink key={item.href} item={item} onClose={() => {}} />
                            ))}
                        </nav>
                    </div>

                    <Separator className="bg-zinc-800 mx-4" />

                    {/* Tools Navigation */}
                    <div className="py-4">
                        <h3 className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                            TOOLS
                        </h3>
                        <nav className="flex flex-col">
                            {toolsNavItems.map((item) => (
                                <NavLink key={item.href} item={item} onClose={() => {}} />
                            ))}
                        </nav>
                    </div>

                    <Separator className="bg-zinc-800 mx-4" />

                    {/* Admin Link */}
                    {user.role === 'COMMANDER' && (
                        <div className="py-4">
                            <SheetClose asChild>
                                <Link
                                    href="/admin"
                                    className="flex items-center gap-4 mx-4 px-4 py-3 rounded-none text-sm font-medium text-[#00f3ff] bg-[#00f3ff]/10 hover:bg-[#00f3ff]/20 transition-all"
                                >
                                    <Shield className="w-5 h-5" />
                                    <span className="tracking-wider">ADMIN PANEL</span>
                                </Link>
                            </SheetClose>
                        </div>
                    )}

                    {/* Bottom Navigation */}
                    <div className="py-4">
                        <nav className="flex flex-col">
                            {bottomNavItems.map((item) => (
                                <NavLink key={item.href} item={item} onClose={() => {}} />
                            ))}
                        </nav>
                    </div>
                </ScrollArea>

                {/* Footer */}
                <div className="absolute bottom-0 left-0 right-0 border-t border-zinc-800 p-4 bg-zinc-950">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 text-xs text-zinc-500">
                            <Zap className="w-3 h-3 text-[#00ff41]" />
                            <span>SYSTEM ONLINE</span>
                        </div>
                    </div>
                    <SheetClose asChild>
                        <Button
                            variant="outline"
                            className="w-full border-zinc-700 hover:bg-[#ff0033] hover:text-white hover:border-[#ff0033] transition-all rounded-none gap-2"
                            onClick={onSignOut}
                        >
                            <LogOut className="w-4 h-4" />
                            LOGOUT
                        </Button>
                    </SheetClose>
                </div>
            </SheetContent>
        </Sheet>
    );
}
