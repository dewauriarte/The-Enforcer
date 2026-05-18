'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SystemMonitor } from '@/components/ui/system-monitor';
import { MobileNav } from './mobile-nav';
import { NotificationPanel } from '@/components/admin/notification-panel';
import {
    Shield,
    User,
    Settings,
    HelpCircle,
    LogOut,
    ChevronDown,
    Inbox,
    BookOpen,
    Hammer,
    Target,
} from 'lucide-react';

interface TopBarProps {
    user: {
        displayName?: string;
        email?: string;
        currentVolume?: number;
        role?: string;
    };
    onSignOut: () => void;
}

export function TopBar({ user, onSignOut }: TopBarProps) {
    const getInitials = (name?: string) => {
        if (!name) return 'OP';
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <header className="border-b border-zinc-800 bg-background/95 backdrop-blur sticky top-0 z-50">
            <div className="flex h-14 items-center justify-between px-2 sm:px-4 md:px-6">
                {/* Left Section */}
                <div className="flex items-center gap-2 sm:gap-4">
                    {/* Mobile Menu */}
                    <MobileNav user={user} onSignOut={onSignOut} />

                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group relative">
                        <div className="relative">
                            <span className="text-xl text-[#00f3ff] transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(0,243,255,0.8)]">█</span>
                            <span className="absolute inset-0 text-xl text-[#00f3ff] animate-ping opacity-0 group-hover:opacity-30">█</span>
                        </div>
                        <h1 className="text-base md:text-lg font-bold text-[#00f3ff] tracking-widest hidden sm:block transition-all duration-300 group-hover:drop-shadow-[0_0_5px_rgba(0,243,255,0.5)]">
                            THE ENFORCER
                        </h1>
                    </Link>

                    {/* Desktop Navigation - Quick Access */}
                    <nav className="hidden lg:flex items-center gap-1 ml-4 border-l border-zinc-800 pl-4">
                        <Link href="/acquire">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-zinc-400 hover:text-[#00f3ff] hover:bg-[#00f3ff]/10 gap-2 text-xs border border-transparent hover:border-[#00f3ff]/30 transition-all duration-300"
                            >
                                <BookOpen className="w-4 h-4" />
                                ACQUIRE
                            </Button>
                        </Link>
                        <Link href="/forge">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-zinc-400 hover:text-[#00ff41] hover:bg-[#00ff41]/10 gap-2 text-xs border border-transparent hover:border-[#00ff41]/30 transition-all duration-300"
                            >
                                <Hammer className="w-4 h-4" />
                                FORGE
                            </Button>
                        </Link>
                        <Link href="/perform">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-zinc-400 hover:text-[#ff0033] hover:bg-[#ff0033]/10 gap-2 text-xs border border-transparent hover:border-[#ff0033]/30 transition-all duration-300"
                            >
                                <Target className="w-4 h-4" />
                                PERFORM
                            </Button>
                        </Link>
                    </nav>
                </div>

                {/* Right Section */}
                <div className="flex items-center gap-1 sm:gap-2 md:gap-4">
                    {/* System Monitor - Desktop Only */}
                    <div className="hidden md:block">
                        <SystemMonitor />
                    </div>

                    <Link href="/inbox" className="hidden sm:flex">
                        <Button
                            variant="outline"
                            size="sm"
                            className="font-mono text-xs border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-900 hover:text-[#00f3ff] hover:border-[#00f3ff]/30"
                        >
                            <Inbox className="mr-2 h-4 w-4" />
                            INBOX
                        </Button>
                    </Link>

                    <NotificationPanel />

                    {/* Admin Button - Desktop */}
                    {user.role === 'COMMANDER' && (
                        <Link href="/admin" className="hidden md:block">
                            <Button
                                variant="outline"
                                size="sm"
                                className="border-[#00f3ff]/50 text-[#00f3ff] hover:bg-[#00f3ff] hover:text-black hover:border-[#00f3ff] transition-all rounded-none gap-2"
                            >
                                <Shield className="w-4 h-4" />
                                <span className="hidden lg:inline">ADMIN</span>
                            </Button>
                        </Link>
                    )}

                    {/* User Menu */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                className="flex items-center gap-2 px-2 hover:bg-zinc-800/50"
                            >
                                <Avatar className="h-8 w-8 border border-[#00f3ff]/50">
                                    <AvatarFallback className="bg-zinc-900 text-[#00f3ff] font-mono text-xs">
                                        {getInitials(user.displayName)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="hidden md:flex flex-col items-start">
                                    <span className="text-xs font-medium text-zinc-200">
                                        {user.displayName?.split(' ')[0]?.toUpperCase() || 'OPERATOR'}
                                    </span>
                                    <span className="text-[10px] text-zinc-500">V{user.currentVolume || 0}</span>
                                </div>
                                <ChevronDown className="h-4 w-4 text-zinc-500 hidden md:block" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            className="w-56 bg-zinc-950 border-zinc-800"
                        >
                            <DropdownMenuLabel className="font-mono">
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium text-zinc-200">
                                        {user.displayName || 'OPERATOR'}
                                    </p>
                                    <p className="text-xs text-zinc-500">{user.email}</p>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-zinc-800" />
                            <DropdownMenuGroup>
                                <DropdownMenuItem asChild>
                                    <Link href="/settings" className="text-zinc-400 hover:text-[#00f3ff] hover:bg-[#00f3ff]/10 cursor-pointer flex items-center">
                                        <User className="mr-2 h-4 w-4" />
                                        <span>Profile</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/settings" className="text-zinc-400 hover:text-[#00f3ff] hover:bg-[#00f3ff]/10 cursor-pointer flex items-center">
                                        <Settings className="mr-2 h-4 w-4" />
                                        <span>Settings</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/help" className="text-zinc-400 hover:text-[#00f3ff] hover:bg-[#00f3ff]/10 cursor-pointer flex items-center">
                                        <HelpCircle className="mr-2 h-4 w-4" />
                                        <span>Help</span>
                                    </Link>
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                            {user.role === 'COMMANDER' && (
                                <>
                                    <DropdownMenuSeparator className="bg-zinc-800" />
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href="/admin"
                                            className="text-[#00f3ff] hover:bg-[#00f3ff]/10 cursor-pointer flex items-center"
                                        >
                                            <Shield className="mr-2 h-4 w-4" />
                                            <span>Admin Panel</span>
                                        </Link>
                                    </DropdownMenuItem>
                                </>
                            )}
                            <DropdownMenuSeparator className="bg-zinc-800" />
                            <DropdownMenuItem
                                className="text-[#ff0033] hover:bg-[#ff0033]/10 cursor-pointer"
                                onClick={onSignOut}
                            >
                                <LogOut className="mr-2 h-4 w-4" />
                                <span>Logout</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    );
}
