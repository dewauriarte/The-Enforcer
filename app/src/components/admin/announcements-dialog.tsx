'use client';

import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Check, Megaphone, Send, Loader2, Users, User, X, ChevronsUpDown } from 'lucide-react';
import { createNotification, getUsers } from '@/lib/firebase/admin';
import { useAuth } from '@/lib/firebase/auth';
import { toast } from 'sonner';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import type { AppUser } from '@/types';

export function AnnouncementsDialog() {
    const { user, appUser } = useAuth();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<AppUser[]>([]);
    const [recipientPickerOpen, setRecipientPickerOpen] = useState(false);

    // Form State
    const [type, setType] = useState<'global' | 'personal'>('global');
    const [targetUserIds, setTargetUserIds] = useState<string[]>([]);
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (open && type === 'personal') {
            loadUsers();
        }
    }, [open, type]);

    useEffect(() => {
        if (type === 'global') {
            setTargetUserIds([]);
            setRecipientPickerOpen(false);
        }
    }, [type]);

    const loadUsers = async () => {
        try {
            const fetchedUsers = await getUsers();
            setUsers(fetchedUsers);
        } catch (error) {
            console.error('Error loading users:', error);
            toast.error('Failed to load users');
        }
    };

    const selectedUsers = users.filter((u) => targetUserIds.includes(u.id));

    const toggleRecipient = (userId: string) => {
        setTargetUserIds((prev) =>
            prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
        );
    };

    const handleSend = async () => {
        const senderId = appUser?.id || user?.uid;
        if (!senderId) return;
        if (!title.trim() || !message.trim()) {
            toast.error('Please enter title and message');
            return;
        }
        if (type === 'personal' && targetUserIds.length === 0) {
            toast.error('Please select at least one recipient');
            return;
        }

        setLoading(true);
        try {
            const broadcastId =
                typeof crypto !== 'undefined' && 'randomUUID' in crypto
                    ? crypto.randomUUID()
                    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

            const payload = {
                title: title.trim(),
                message: message.trim(),
                broadcastId,
            };

            if (type === 'global') {
                await createNotification(
                    {
                        type: 'announcement',
                        ...payload,
                        targetUserId: 'global',
                    },
                    senderId,
                );
                toast.success('Announcement sent globally');
            } else {
                await Promise.all(
                    targetUserIds.map((userId) =>
                        createNotification(
                            {
                                type: 'personal',
                                ...payload,
                                targetUserId: userId,
                            },
                            senderId,
                        ),
                    ),
                );
                toast.success(
                    targetUserIds.length === 1
                        ? 'Message sent to 1 recipient'
                        : `Message sent to ${targetUserIds.length} recipients`,
                );
            }

            setOpen(false);
            // Reset form
            setTitle('');
            setMessage('');
            setTargetUserIds([]);
            setType('global');
        } catch (error) {
            console.error('Error sending announcement:', error);
            toast.error('Failed to send message');
        } finally {
            setLoading(false);
        }
    };
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-zinc-400 hover:text-yellow-400 hover:bg-yellow-400/10 transition-all duration-300 group"
                >
                    <Megaphone className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 font-mono text-yellow-400">
                        <Megaphone className="h-5 w-5" />
                        BROADCAST CENTER
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Send announcements to all recruits or specific commanders.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Destination Channel</Label>
                        <div className="grid grid-cols-2 gap-2">
                            <Button
                                variant={type === 'global' ? 'default' : 'outline'}
                                onClick={() => setType('global')}
                                className="font-mono text-xs justify-start"
                            >
                                <Users className="mr-2 h-4 w-4" />
                                Global Broadcast
                            </Button>
                            <Button
                                variant={type === 'personal' ? 'default' : 'outline'}
                                onClick={() => setType('personal')}
                                className="font-mono text-xs justify-start"
                            >
                                <User className="mr-2 h-4 w-4" />
                                Personal Comms
                            </Button>
                        </div>
                    </div>

                    {type === 'personal' && (
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Recipient</Label>
                            <Popover open={recipientPickerOpen} onOpenChange={setRecipientPickerOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        role="combobox"
                                        className="w-full justify-between font-mono text-xs"
                                        disabled={loading}
                                    >
                                        {targetUserIds.length === 0
                                            ? 'Select recruits...'
                                            : `${targetUserIds.length} selected`}
                                        <ChevronsUpDown className="h-4 w-4 opacity-60" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="p-0 w-[--radix-popover-trigger-width] max-w-[500px]">
                                    <Command>
                                        <CommandInput placeholder="Search users..." className="font-mono text-xs" />
                                        <CommandList>
                                            <CommandEmpty className="font-mono text-xs py-6 text-center text-muted-foreground">
                                                No users found.
                                            </CommandEmpty>
                                            <CommandGroup className="max-h-[240px] overflow-auto">
                                                {users.map((user) => {
                                                    const selected = targetUserIds.includes(user.id);
                                                    return (
                                                        <CommandItem
                                                            key={user.id}
                                                            value={`${user.displayName} ${user.email} ${user.role}`}
                                                            onSelect={() => toggleRecipient(user.id)}
                                                            className="font-mono text-xs cursor-pointer"
                                                        >
                                                            <Check
                                                                className={cn(
                                                                    'h-4 w-4',
                                                                    selected ? 'opacity-100' : 'opacity-0',
                                                                )}
                                                            />
                                                            <span className="ml-2 truncate">
                                                                {user.displayName} ({user.role})
                                                            </span>
                                                        </CommandItem>
                                                    );
                                                })}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>

                            {selectedUsers.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                    {selectedUsers.map((u) => (
                                        <Badge
                                            key={u.id}
                                            variant="outline"
                                            className="font-mono text-[10px] pr-1.5"
                                        >
                                            <span className="truncate max-w-[220px]">{u.displayName}</span>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-5 w-5 ml-1"
                                                onClick={() => toggleRecipient(u.id)}
                                                disabled={loading}
                                            >
                                                <X className="h-3 w-3" />
                                            </Button>
                                        </Badge>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Subject Line</Label>
                        <Input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Mandatory Maintenance Update"
                            className="font-mono text-sm"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Message</Label>
                        <Textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Transmission content..."
                            className="min-h-[100px] font-mono text-sm"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
                        Cancel
                    </Button>
                    <Button onClick={handleSend} disabled={loading} className="font-mono">
                        {loading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Send className="mr-2 h-4 w-4" />
                        )}
                        Transmit
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
