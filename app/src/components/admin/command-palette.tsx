'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from '@/components/ui/command';
import {
    LayoutDashboard,
    BookOpen,
    Zap,
    HelpCircle,
    Image,
    Globe,
    Link as LinkIcon,
    Users,
    Activity,
    Settings,
    Plus,
    Search,
    Eye,
    MessageSquare,
    Database,
    Trash2,
} from 'lucide-react';

interface CommandPaletteProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const navigationCommands = [
    { label: 'Dashboard', icon: LayoutDashboard, href: '/admin', keywords: ['home', 'main'] },
    { label: 'Curriculum', icon: BookOpen, href: '/admin/curriculum', keywords: ['overview', 'content', 'hierarchy', 'volumes', 'chapters', 'lessons'] },
    { label: 'Trash', icon: Trash2, href: '/admin/curriculum/trash', keywords: ['deleted', 'restore', 'purge'] },
    { label: 'Drills', icon: Zap, href: '/admin/drills', keywords: ['practice', 'exercises'] },
    { label: 'Quizzes', icon: HelpCircle, href: '/admin/quizzes', keywords: ['tests', 'questions'] },
    { label: 'Media Library', icon: Image, href: '/admin/media', keywords: ['images', 'videos', 'audio'] },
    { label: 'Resources', icon: LinkIcon, href: '/admin/resources', keywords: ['links', 'external'] },
    { label: 'Comms', icon: MessageSquare, href: '/admin/comms', keywords: ['messages', 'inbox', 'broadcasts'] },
    { label: 'Users', icon: Users, href: '/admin/users', keywords: ['students', 'recruits'] },
    { label: 'Courses', icon: Globe, href: '/admin/courses', keywords: ['languages', 'course', 'multi-course'] },
    { label: 'Activity Log', icon: Activity, href: '/admin/activity', keywords: ['logs', 'recent'] },
    { label: 'Migration', icon: Database, href: '/admin/migration', keywords: ['data', 'legacy', 'multi-course'] },
    { label: 'AI Settings', icon: Settings, href: '/admin/settings', keywords: ['api', 'models', 'gemini'] },
];

const createCommands = [
    { label: 'New Volume', icon: BookOpen, href: '/admin/curriculum?action=newVolume', keywords: ['create'] },
    { label: 'New Drill', icon: Zap, href: '/admin/drills?action=new', keywords: ['create', 'exercise'] },
    { label: 'New Quiz', icon: HelpCircle, href: '/admin/quizzes?action=new', keywords: ['create', 'test'] },
    { label: 'Upload Media', icon: Image, href: '/admin/media?action=upload', keywords: ['create', 'upload'] },
    { label: 'New Resource', icon: LinkIcon, href: '/admin/resources?action=new', keywords: ['create', 'link'] },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
    const router = useRouter();

    const runCommand = useCallback((href: string) => {
        onOpenChange(false);
        router.push(href);
    }, [router, onOpenChange]);

    return (
        <CommandDialog open={open} onOpenChange={onOpenChange}>
            <CommandInput
                placeholder="Type a command or search..."
                className="font-mono"
            />
            <CommandList>
                <CommandEmpty className="font-mono text-xs py-6 text-center text-muted-foreground">
                    No results found.
                </CommandEmpty>

                <CommandGroup heading="Navigation" className="font-mono text-xs text-muted-foreground">
                    {navigationCommands.map((cmd) => (
                        <CommandItem
                            key={cmd.href}
                            value={`${cmd.label} ${cmd.keywords.join(' ')}`}
                            onSelect={() => runCommand(cmd.href)}
                            className="font-mono text-sm cursor-pointer"
                        >
                            <cmd.icon className="mr-2 h-4 w-4 text-terminal-cyan" />
                            {cmd.label}
                        </CommandItem>
                    ))}
                </CommandGroup>

                <CommandSeparator />

                <CommandGroup heading="Create" className="font-mono text-xs text-muted-foreground">
                    {createCommands.map((cmd) => (
                        <CommandItem
                            key={cmd.href}
                            value={`create ${cmd.label} ${cmd.keywords.join(' ')}`}
                            onSelect={() => runCommand(cmd.href)}
                            className="font-mono text-sm cursor-pointer"
                        >
                            <Plus className="mr-2 h-4 w-4 text-terminal-green" />
                            {cmd.label}
                        </CommandItem>
                    ))}
                </CommandGroup>

                <CommandSeparator />

                <CommandGroup heading="Quick Actions" className="font-mono text-xs text-muted-foreground">
                    <CommandItem
                        value="search content"
                        onSelect={() => runCommand('/admin/curriculum')}
                        className="font-mono text-sm cursor-pointer"
                    >
                        <Search className="mr-2 h-4 w-4 text-yellow-400" />
                        Search Curriculum
                    </CommandItem>
                    <CommandItem
                        value="generate ai drill"
                        onSelect={() => runCommand('/admin/drills?action=ai')}
                        className="font-mono text-sm cursor-pointer"
                    >
                        <Zap className="mr-2 h-4 w-4 text-purple-400" />
                        Generate AI Drill
                    </CommandItem>
                    <CommandItem
                        value="generate ai quiz"
                        onSelect={() => runCommand('/admin/quizzes?action=ai')}
                        className="font-mono text-sm cursor-pointer"
                    >
                        <HelpCircle className="mr-2 h-4 w-4 text-purple-400" />
                        Generate AI Quiz
                    </CommandItem>
                </CommandGroup>
            </CommandList>
        </CommandDialog>
    );
}
