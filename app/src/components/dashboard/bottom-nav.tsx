'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { BookOpen, Hammer, Target, BarChart3, User } from 'lucide-react';

interface BottomNavProps {
    className?: string;
}

const navItems = [
    {
        title: 'Acquire',
        href: '/acquire',
        icon: BookOpen,
        activeColor: 'text-[#00f3ff]',
        activeBg: 'bg-[#00f3ff]/10',
    },
    {
        title: 'Forge',
        href: '/forge',
        icon: Hammer,
        activeColor: 'text-[#00ff41]',
        activeBg: 'bg-[#00ff41]/10',
    },
    {
        title: 'Perform',
        href: '/perform',
        icon: Target,
        activeColor: 'text-[#ff0033]',
        activeBg: 'bg-[#ff0033]/10',
    },
    {
        title: 'Stats',
        href: '/stats',
        icon: BarChart3,
        activeColor: 'text-[#00f3ff]',
        activeBg: 'bg-[#00f3ff]/10',
    },
    {
        title: 'Profile',
        href: '/profile',
        icon: User,
        activeColor: 'text-[#00f3ff]',
        activeBg: 'bg-[#00f3ff]/10',
    },
];

export function BottomNav({ className }: BottomNavProps) {
    const pathname = usePathname();

    return (
        <nav
            className={cn(
                'fixed bottom-0 left-0 right-0 z-50 md:hidden',
                'bg-zinc-950/95 backdrop-blur border-t border-zinc-800',
                'pb-safe',
                className
            )}
        >
            <div className="flex items-center justify-around h-16">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'flex flex-col items-center justify-center flex-1 h-full',
                                'transition-all duration-200 active:scale-95',
                                isActive
                                    ? cn(item.activeColor, item.activeBg)
                                    : 'text-zinc-500 hover:text-zinc-300'
                            )}
                        >
                            <Icon
                                className={cn(
                                    'w-5 h-5 mb-1',
                                    isActive && 'animate-pulse'
                                )}
                            />
                            <span className="text-[10px] font-medium tracking-wider">
                                {item.title.toUpperCase()}
                            </span>
                            {isActive && (
                                <div
                                    className={cn(
                                        'absolute bottom-1 w-1 h-1 rounded-full',
                                        item.activeColor.replace('text-', 'bg-')
                                    )}
                                />
                            )}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
