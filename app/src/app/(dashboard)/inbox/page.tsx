'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { onSnapshot, orderBy, limit, query, where } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { Bell, Check, Info, Megaphone, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/firebase/auth';
import {
  deleteNotification,
  markNotificationRead,
  notificationsCollection,
} from '@/lib/firebase/admin';
import type { AppNotification } from '@/types';
import { toast } from 'sonner';

type InboxFilter = 'all' | 'unread' | 'announcements' | 'personal';

export default function InboxPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, appUser } = useAuth();

  const [filter, setFilter] = useState<InboxFilter>('all');
  const [items, setItems] = useState<AppNotification[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const unsubscribeGlobalRef = useRef<(() => void) | null>(null);
  const unsubscribePersonalRef = useRef<(() => void) | null>(null);

  // Handle deep linking
  useEffect(() => {
    const messageId = searchParams?.get('messageId');
    if (messageId) {
      setSelectedId(messageId);
    }
  }, [searchParams]);

  useEffect(() => {
    if (unsubscribeGlobalRef.current) {
      unsubscribeGlobalRef.current();
      unsubscribeGlobalRef.current = null;
    }
    if (unsubscribePersonalRef.current) {
      unsubscribePersonalRef.current();
      unsubscribePersonalRef.current = null;
    }

    const targetId = appUser?.id || user?.uid;
    if (!targetId) return;

    let globalItems: AppNotification[] = [];
    let personalItems: AppNotification[] = [];

    const recompute = () => {
      const merged = new Map<string, AppNotification>();
      for (const item of [...globalItems, ...personalItems]) merged.set(item.id, item);
      const sorted = [...merged.values()].sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
      setItems(sorted.slice(0, 100));
      // If selectedId is not in the list anymore (e.g. deleted), clear it?
      // Actually we might want to keep it if we navigated to it directly even if old?
      // But for now let's keep logic simple.
      // if (selectedId && !merged.has(selectedId)) {
      //   setSelectedId(null);
      // }
    };

    const mapSnapshot = (
      snapshot: Parameters<typeof onSnapshot>[1] extends (s: infer S) => any ? S : any,
    ) =>
      snapshot.docs.map((doc: any) => ({
        ...doc.data(),
        id: doc.id,
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        readAt: doc.data().readAt?.toDate?.() || undefined,
      })) as AppNotification[];

    const globalQuery = query(
      notificationsCollection,
      where('targetUserId', '==', 'global'),
      orderBy('createdAt', 'desc'),
      limit(100),
    );

    const personalQuery = query(
      notificationsCollection,
      where('targetUserId', '==', targetId),
      orderBy('createdAt', 'desc'),
      limit(100),
    );

    unsubscribeGlobalRef.current = onSnapshot(
      globalQuery,
      (snapshot) => {
        globalItems = mapSnapshot(snapshot);
        recompute();
      },
      () => {
        globalItems = [];
        recompute();
      },
    );

    unsubscribePersonalRef.current = onSnapshot(
      personalQuery,
      (snapshot) => {
        personalItems = mapSnapshot(snapshot);
        recompute();
      },
      () => {
        personalItems = [];
        recompute();
      },
    );

    return () => {
      if (unsubscribeGlobalRef.current) {
        unsubscribeGlobalRef.current();
        unsubscribeGlobalRef.current = null;
      }
      if (unsubscribePersonalRef.current) {
        unsubscribePersonalRef.current();
        unsubscribePersonalRef.current = null;
      }
    };
  }, [appUser?.id, user?.uid]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filter === 'unread') return !item.read;
      if (filter === 'announcements') return item.type === 'announcement';
      if (filter === 'personal') return item.type === 'personal';
      return true;
    });
  }, [items, filter]);

  const unreadCount = useMemo(() => items.filter((n) => !n.read).length, [items]);

  const selected = useMemo(
    () => (selectedId ? items.find((n) => n.id === selectedId) ?? null : null),
    [items, selectedId],
  );

  const markRead = useCallback(async (id: string) => {
    try {
      await markNotificationRead(id);
    } catch {
      toast.error('No se pudo marcar como leído');
    }
  }, []);

  const markAllRead = useCallback(async () => {
    const unreadIds = items.filter((n) => !n.read).map((n) => n.id);
    try {
      await Promise.all(unreadIds.map((id) => markNotificationRead(id)));
      toast.success('Todo marcado como leído');
    } catch {
      toast.error('Error al actualizar');
    }
  }, [items]);

  const removeItem = useCallback(async (id: string) => {
    try {
      await deleteNotification(id);
      toast.success('Eliminado');
      if (selectedId === id) setSelectedId(null);
    } catch {
      toast.error('No se pudo eliminar');
    }
  }, [selectedId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan">INBOX</h1>
          <p className="font-mono text-xs sm:text-sm text-muted-foreground">
            Anuncios y mensajes directos
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="font-mono text-xs"
            onClick={() => router.push('/')}
          >
            Home
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="font-mono text-xs"
            onClick={markAllRead}
            disabled={unreadCount === 0}
          >
            <Check className="mr-2 h-3 w-3" />
            Mark all read
          </Button>
        </div>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as InboxFilter)}>
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="all" className="font-mono text-xs">
            All
          </TabsTrigger>
          <TabsTrigger value="unread" className="font-mono text-xs">
            Unread {unreadCount > 0 ? `(${unreadCount})` : ''}
          </TabsTrigger>
          <TabsTrigger value="announcements" className="font-mono text-xs">
            Announcements
          </TabsTrigger>
          <TabsTrigger value="personal" className="font-mono text-xs">
            Personal
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Mobile: Sheet for details */}
        <Sheet
          open={!!selectedId && (typeof window !== 'undefined' ? window.innerWidth < 1024 : false)}
          onOpenChange={(open) => !open && setSelectedId(null)}
        >
          <SheetContent side="bottom" className="h-[80vh] rounded-t-xl lg:hidden">
            <SheetHeader className="text-left">
              <SheetTitle className="font-mono text-sm text-terminal-cyan">
                MESSAGE DETAIL
              </SheetTitle>
            </SheetHeader>
            <ScrollArea className="h-[calc(100vh-6rem)] px-4">
              <Detail notification={selected} onMarkRead={markRead} onDelete={removeItem} />
            </ScrollArea>
          </SheetContent>
        </Sheet>

        <Card className="bg-zinc-950 border-zinc-800 lg:col-span-4 h-[calc(100vh-14rem)] flex flex-col">
          <CardHeader className="pb-3 shrink-0">
            <CardTitle className="font-mono text-sm text-zinc-100 flex items-center gap-2">
              <Bell className="h-4 w-4 text-terminal-cyan" />
              MESSAGES
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              {filteredItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 p-8 text-center">
                  <Bell className="h-10 w-10 text-zinc-800 mb-3" />
                  <p className="font-mono text-sm text-zinc-500">No hay mensajes</p>
                </div>
              ) : (
                <div className="divide-y divide-zinc-800">
                  {filteredItems.map((n) => (
                    <div
                      key={n.id}
                      className={cn(
                        'p-4 transition-colors cursor-pointer',
                        selectedId === n.id ? 'bg-zinc-900/40' : 'hover:bg-zinc-900/30',
                        !n.read && 'bg-zinc-900/10',
                      )}
                      onClick={async () => {
                        setSelectedId(n.id);
                        if (!n.read) await markRead(n.id);
                        // Only update URL if it's not already set to this ID to avoid redundant pushes
                        const currentParams = new URLSearchParams(window.location.search);
                        if (currentParams.get('messageId') !== n.id) {
                           const url = new URL(window.location.href);
                           url.searchParams.set('messageId', n.id);
                           window.history.pushState({}, '', url.toString());
                        }
                      }}
                    >
                      <div className="flex gap-3">
                        <div className="mt-1 shrink-0">{getIcon(n)}</div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p
                              className={cn(
                                'font-mono text-xs font-medium leading-none truncate',
                                !n.read ? 'text-terminal-cyan' : 'text-zinc-200',
                              )}
                            >
                              {n.title}
                            </p>
                            <span className="text-[10px] text-zinc-500 whitespace-nowrap">
                              {formatDistanceToNow(n.createdAt, { addSuffix: true })}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 line-clamp-2">{n.message}</p>
                          <div className="flex items-center justify-between pt-1">
                            <span className="font-mono text-[10px] text-zinc-600 truncate">
                              {n.type.toUpperCase()}
                            </span>
                            <div className="flex items-center gap-2">
                              {!n.read && (
                                <span className="font-mono text-[10px] text-terminal-red">UNREAD</span>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 font-mono text-[10px] text-zinc-400 hover:text-terminal-red"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeItem(n.id);
                                }}
                              >
                                Delete
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Desktop Detail View */}
        <Card className="hidden lg:flex lg:col-span-8 bg-zinc-950 border-zinc-800 h-[calc(100vh-14rem)] flex-col">
          <CardHeader className="pb-3 shrink-0 border-b border-zinc-900">
            <CardTitle className="font-mono text-sm text-zinc-100">DETAIL</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto p-6">
            <Detail notification={selected} onMarkRead={markRead} onDelete={removeItem} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function getIcon(n: Pick<AppNotification, 'type'>) {
  if (n.type === 'announcement') return <Megaphone className="h-4 w-4 text-yellow-400" />;
  if (n.type === 'personal') return <User className="h-4 w-4 text-terminal-cyan" />;
  return <Info className="h-4 w-4 text-zinc-400" />;
}

interface DetailProps {
  notification: AppNotification | null;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
}

function Detail({ notification, onMarkRead, onDelete }: DetailProps) {
  if (!notification) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-zinc-500">
        <div className="p-4 rounded-full bg-zinc-900/50 mb-3">
          <Info className="h-8 w-8 opacity-50" />
        </div>
        <p className="font-mono text-sm">Selecciona un mensaje para ver el contenido</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-start gap-4">
        <div className="mt-1 p-2 rounded-full bg-zinc-900 shrink-0">{getIcon(notification)}</div>
        <div className="min-w-0 flex-1">
          <h3 className="font-mono text-lg font-bold text-zinc-100 break-words leading-tight">
            {notification.title}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-mono text-xs text-zinc-500">
              {formatDistanceToNow(notification.createdAt, { addSuffix: true })}
            </span>
            <span className="text-zinc-700">•</span>
            <span className="font-mono text-xs text-zinc-500">
              FROM: {notification.createdBy?.slice(0, 8) || 'SYSTEM'}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-zinc-800 bg-zinc-900/20 p-6 min-h-[200px]">
        <p className="text-sm md:text-base text-zinc-200 whitespace-pre-wrap break-words leading-relaxed">
          {notification.message}
        </p>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-900">
        {!notification.read && (
          <Button
            variant="outline"
            size="sm"
            className="font-mono text-xs"
            onClick={() => onMarkRead(notification.id)}
          >
            <Check className="mr-2 h-3 w-3" />
            Mark as Read
          </Button>
        )}
        <Button
          variant="destructive"
          size="sm"
          className="font-mono text-xs bg-red-900/20 text-red-400 hover:bg-red-900/40 border border-red-900/50"
          onClick={() => onDelete(notification.id)}
        >
          Delete Message
        </Button>
      </div>
    </div>
  );
}
