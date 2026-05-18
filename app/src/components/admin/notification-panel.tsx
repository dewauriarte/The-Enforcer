"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell, Check, Trash2, Megaphone, User, Info } from "lucide-react";
import {
  markNotificationRead,
  deleteNotification,
  notificationsCollection,
} from "@/lib/firebase/admin";
import type { AppNotification } from "@/types";
import { useAuth } from "@/lib/firebase/auth";
import { onSnapshot, query, where, orderBy, limit } from "firebase/firestore";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";

export function NotificationPanel() {
  const { user, appUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);

  // Track if component is mounted to prevent state updates after unmount
  const isMountedRef = useRef(true);
  const unsubscribeGlobalRef = useRef<(() => void) | null>(null);
  const unsubscribePersonalRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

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
    if (!targetId) {
      return;
    }

    // Small delay to prevent rapid subscription/unsubscription race conditions
    const timeoutId = setTimeout(() => {
      if (!isMountedRef.current) return;

      try {
        let globalItems: AppNotification[] = [];
        let personalItems: AppNotification[] = [];

        const recompute = () => {
          if (!isMountedRef.current) return;
          const merged = new Map<string, AppNotification>();
          for (const item of [...globalItems, ...personalItems]) {
            merged.set(item.id, item);
          }
          const sorted = [...merged.values()]
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            .slice(0, 50);
          setNotifications(sorted);
          setUnreadCount(sorted.filter((n) => !n.read).length);
        };

        const mapSnapshot = (snapshot: Parameters<typeof onSnapshot>[1] extends (s: infer S) => any ? S : any) =>
          snapshot.docs.map((doc: { data: () => Record<string, unknown>; id: string }) => ({
            ...doc.data(),
            id: doc.id,
            createdAt: (doc.data() as any).createdAt?.toDate?.() || new Date(),
          })) as AppNotification[];


        const globalQuery = query(
          notificationsCollection,
          where("targetUserId", "==", "global"),
          orderBy("createdAt", "desc"),
          limit(50),
        );

        const personalQuery = query(
          notificationsCollection,
          where("targetUserId", "==", targetId),
          orderBy("createdAt", "desc"),
          limit(50),
        );

        unsubscribeGlobalRef.current = onSnapshot(
          globalQuery,
          (snapshot) => {
            globalItems = mapSnapshot(snapshot);
            recompute();
          },
          (err) => {
            console.warn("Global notification listener error:", err.message);
            if (isMountedRef.current) {
              globalItems = [];
              recompute();
            }
          },
        );
        unsubscribePersonalRef.current = onSnapshot(
          personalQuery,
          (snapshot) => {
            personalItems = mapSnapshot(snapshot);
            recompute();
          },
          (err) => {
            console.warn("Personal notification listener error:", err.message);
            if (isMountedRef.current) {
              personalItems = [];
              recompute();
            }
          },
        );
      } catch (err) {
        console.warn("Failed to set up notification listener:", err);
      }
    }, 100);
    return () => {
      clearTimeout(timeoutId);
      if (unsubscribeGlobalRef.current) {
        unsubscribeGlobalRef.current();
        unsubscribeGlobalRef.current = null;
      }
      if (unsubscribePersonalRef.current) {
        unsubscribePersonalRef.current();
        unsubscribePersonalRef.current = null;
      }
      // Clear state on cleanup when user changes
      setNotifications([]);
      setUnreadCount(0);
    };
  }, [appUser?.id, user?.uid]);
  const handleMarkAsRead = useCallback(
    async (id: string, e?: React.MouseEvent) => {
      e?.stopPropagation();
      try {
        await markNotificationRead(id);
      } catch (err) {
        console.error("Error marking as read:", err);
      }
    },
    [],
  );
  const handleDelete = useCallback(async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteNotification(id);
      toast.success("Notification removed");
    } catch (err) {
      console.error("Error deleting notification:", err);
      toast.error("Failed to remove notification");
    }
  }, []);
  const handleMarkAllRead = useCallback(async () => {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    try {
      await Promise.all(unreadIds.map((id) => markNotificationRead(id)));
      toast.success("All marked as read");
    } catch {
      toast.error("Failed to update notifications");
    }
  }, [notifications]);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button 
                variant="ghost" 
                size="icon" 
                className="relative h-8 w-8 text-zinc-400 hover:text-[#00f3ff] hover:bg-[#00f3ff]/10 transition-all duration-300 group"
            >
              <Bell className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-terminal-red animate-pulse shadow-[0_0_8px_rgba(255,0,51,0.5)]" />
              )}
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent 
            side="bottom" 
            className="bg-zinc-950/95 backdrop-blur border-zinc-800 p-3 shadow-xl"
            sideOffset={10}
        >
            <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-4">
                    <p className="font-mono text-xs font-bold text-[#00f3ff] tracking-wide">
                        NOTIFICATIONS
                    </p>
                    {unreadCount > 0 && (
                        <Badge variant="outline" className="text-[9px] h-4 px-1 border-terminal-red/50 text-terminal-red bg-terminal-red/10">
                            {unreadCount} NEW
                        </Badge>
                    )}
                </div>
                <p className="text-[10px] text-zinc-400">
                    System alerts and updates
                </p>
            </div>
        </TooltipContent>
      </Tooltip>
      <PopoverContent
        className="w-[calc(100vw-2rem)] sm:w-80 p-0 bg-zinc-950 border-zinc-800 ml-4 sm:ml-0"
        align="end"
        sideOffset={8}
      >
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <h4 className="font-mono text-xs font-bold text-[#00f3ff]">
            NOTIFICATIONS
          </h4>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-0 text-[10px] text-zinc-500 hover:text-[#00f3ff]"
              onClick={handleMarkAllRead}
            >
              Mark all read
            </Button>
          )}
        </div>
        <ScrollArea className="h-75">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-4 text-center">
              <Bell className="h-8 w-8 text-zinc-800 mb-2" />
              <p className="font-mono text-xs text-zinc-500">
                No verified communications
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-800">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    "p-4 hover:bg-zinc-900/50 transition-colors group relative",
                    !notification.read && "bg-zinc-900/20",
                  )}
                  onClick={async () => {
                    const isAdmin = pathname?.startsWith("/admin");
                    setOpen(false);
                    if (!notification.read) {
                      await handleMarkAsRead(notification.id);
                    }
                    router.push(
                      isAdmin
                        ? `/admin/comms?tab=inbox&messageId=${notification.id}`
                        : `/inbox?messageId=${notification.id}`,
                    );
                  }}
                >
                  <div className="flex gap-3">
                    <div className="mt-1">
                      {notification.type === "announcement" ? (
                        <Megaphone className="h-4 w-4 text-yellow-400" />
                      ) : notification.type === "personal" ? (
                        <User className="h-4 w-4 text-[#00f3ff]" />
                      ) : (
                        <Info className="h-4 w-4 text-zinc-400" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-start justify-between">
                        <p
                          className={cn(
                            "font-mono text-xs font-medium leading-none",
                            !notification.read
                              ? "text-[#00f3ff]"
                              : "text-zinc-300",
                          )}
                        >
                          {notification.title}
                        </p>
                        <span className="text-[10px] text-zinc-500 whitespace-nowrap ml-2">
                          {formatDistanceToNow(notification.createdAt, {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-2">
                        {notification.message}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="absolute right-2 top-2 hidden group-hover:flex gap-1 bg-zinc-950/80 rounded-md p-0.5">
                    {!notification.read && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-zinc-400 hover:text-[#00f3ff]"
                        onClick={(e) => handleMarkAsRead(notification.id, e)}
                        title="Mark as read"
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-zinc-400 hover:text-terminal-red"
                      onClick={(e) => handleDelete(notification.id, e)}
                      title="Remove"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <div className="border-t border-zinc-800 p-3 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            className="font-mono text-xs w-full"
            onClick={() => {
              setOpen(false);
              const isAdmin = pathname?.startsWith("/admin");
              router.push(isAdmin ? "/admin/comms" : "/inbox");
            }}
          >
            View all
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}