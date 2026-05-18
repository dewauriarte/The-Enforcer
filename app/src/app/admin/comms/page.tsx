"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { onSnapshot, orderBy, limit, query, where } from "firebase/firestore";
import { formatDistanceToNow } from "date-fns";
import { Check, ChevronsUpDown, Info, Megaphone, Send, User, Users, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/firebase/auth";
import {
  createNotification,
  deleteNotification,
  getUsers,
  markNotificationRead,
  notificationsCollection,
} from "@/lib/firebase/admin";
import type { AppNotification, AppUser } from "@/types";
import { toast } from "sonner";

type CommsTab = "send" | "outbox" | "inbox";
type SendMode = "global" | "personal";

type OutboxGroup = {
  key: string;
  broadcastId?: string;
  createdAt: Date;
  type: AppNotification["type"];
  title: string;
  message: string;
  target: "global" | "personal";
  recipientIds: string[];
  items: AppNotification[];
};

function getIcon(n: Pick<AppNotification, "type">) {
  if (n.type === "announcement") return <Megaphone className="h-4 w-4 text-yellow-400" />;
  if (n.type === "personal") return <User className="h-4 w-4 text-terminal-cyan" />;
  return <Info className="h-4 w-4 text-zinc-400" />;
}

export default function AdminCommsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, appUser } = useAuth();
  const [tab, setTab] = useState<CommsTab>("send");
  const [mode, setMode] = useState<SendMode>("global");
  const [recipientPickerOpen, setRecipientPickerOpen] = useState(false);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [targetUserIds, setTargetUserIds] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [outboxItems, setOutboxItems] = useState<AppNotification[]>([]);
  const [inboxItems, setInboxItems] = useState<AppNotification[]>([]);
  const [inboxSelectedId, setInboxSelectedId] = useState<string | null>(null);
  const [outboxSelectedKey, setOutboxSelectedKey] = useState<string | null>(null);
  const [inboxDetailOpen, setInboxDetailOpen] = useState(false);
  const [outboxDetailOpen, setOutboxDetailOpen] = useState(false);
  const [recipientsOpen, setRecipientsOpen] = useState(false);
  const [recipientsGroup, setRecipientsGroup] = useState<OutboxGroup | null>(null);

  const unsubscribeOutboxRef = useRef<(() => void) | null>(null);
  const unsubscribeGlobalInboxRef = useRef<(() => void) | null>(null);
  const unsubscribePersonalInboxRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (users.length > 0) return;
    if (!["send", "outbox", "inbox"].includes(tab)) return;
    getUsers()
      .then(setUsers)
      .catch(() => toast.error("No se pudieron cargar usuarios"));
  }, [tab, users.length]);

  useEffect(() => {
    if (mode === "global") {
      setTargetUserIds([]);
      setRecipientPickerOpen(false);
    }
  }, [mode]);

  const selectedUsers = useMemo(
    () => users.filter((u) => targetUserIds.includes(u.id)),
    [users, targetUserIds],
  );

  const toggleRecipient = (userId: string) => {
    setTargetUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  };

  const handleSend = useCallback(async () => {
    const targetId = appUser?.id || user?.uid;
    if (!targetId) return;
    if (!title.trim() || !message.trim()) {
      toast.error("Completa asunto y mensaje");
      return;
    }
    if (mode === "personal" && targetUserIds.length === 0) {
      toast.error("Selecciona al menos un destinatario");
      return;
    }

    setSending(true);
    try {
      const broadcastId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

      const payload = {
        title: title.trim(),
        message: message.trim(),
        broadcastId,
      };

      if (mode === "global") {
        await createNotification(
          {
            type: "announcement",
            ...payload,
            targetUserId: "global",
          },
          targetId,
        );
        toast.success("Enviado a Global");
      } else {
        await Promise.all(
          targetUserIds.map((userId) =>
            createNotification(
              {
                type: "personal",
                ...payload,
                targetUserId: userId,
              },
              targetId,
            ),
          ),
        );
        toast.success(
          targetUserIds.length === 1
            ? "Enviado a 1 destinatario"
            : `Enviado a ${targetUserIds.length} destinatarios`,
        );
      }

      setTitle("");
      setMessage("");
      setTargetUserIds([]);
      setMode("global");
      setTab("outbox");
      setOutboxSelectedKey(broadcastId);
      setOutboxDetailOpen(true);
    } catch {
      toast.error("No se pudo enviar");
    } finally {
      setSending(false);
    }
  }, [appUser, message, mode, targetUserIds, title]);

  useEffect(() => {
    if (unsubscribeOutboxRef.current) {
      unsubscribeOutboxRef.current();
      unsubscribeOutboxRef.current = null;
    }
    const targetId = appUser?.id || user?.uid;
    if (!targetId) return;

    const outboxQuery = query(
      notificationsCollection,
      // If we want to see ALL broadcasts sent by ANY admin, we remove the filter.
      // Or we can filter by type 'announcement' or 'personal'.
      // For now let's just order by date to see everything.
      orderBy("createdAt", "desc"),
      limit(300),
    );

    unsubscribeOutboxRef.current = onSnapshot(
      outboxQuery,
      (snapshot) => {
        const items = snapshot.docs.map((doc) => ({
          ...doc.data(),
          id: doc.id,
          createdAt: doc.data().createdAt?.toDate?.() || new Date(),
          readAt: doc.data().readAt?.toDate?.() || undefined,
        })) as AppNotification[];
        // Client-side filtering for current user's sent messages if needed, 
        // or just show all if it's an admin view.
        // Let's filter to ensure we only show what THIS user sent, IF targetId is valid.
        const filtered = targetId ? items.filter(i => i.createdBy === targetId) : items;
        setOutboxItems(filtered);
      },
      () => setOutboxItems([]),
    );

    return () => {
      if (unsubscribeOutboxRef.current) {
        unsubscribeOutboxRef.current();
        unsubscribeOutboxRef.current = null;
      }
    };
  }, [appUser?.id, user?.uid]);

  useEffect(() => {
    if (unsubscribeGlobalInboxRef.current) {
      unsubscribeGlobalInboxRef.current();
      unsubscribeGlobalInboxRef.current = null;
    }
    if (unsubscribePersonalInboxRef.current) {
      unsubscribePersonalInboxRef.current();
      unsubscribePersonalInboxRef.current = null;
    }
    const targetId = appUser?.id || user?.uid;
    if (!targetId) return;

    let globalItems: AppNotification[] = [];
    let personalItems: AppNotification[] = [];

    const recompute = () => {
      const merged = new Map<string, AppNotification>();
      for (const item of [...globalItems, ...personalItems]) merged.set(item.id, item);
      const sorted = [...merged.values()]
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 200);
      setInboxItems(sorted);
      if (inboxSelectedId && !merged.has(inboxSelectedId)) setInboxSelectedId(null);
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
      where("targetUserId", "==", "global"),
      orderBy("createdAt", "desc"),
      limit(200),
    );

    const personalQuery = query(
      notificationsCollection,
      where("targetUserId", "==", targetId),
      orderBy("createdAt", "desc"),
      limit(200),
    );

    unsubscribeGlobalInboxRef.current = onSnapshot(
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

    unsubscribePersonalInboxRef.current = onSnapshot(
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
      if (unsubscribeGlobalInboxRef.current) {
        unsubscribeGlobalInboxRef.current();
        unsubscribeGlobalInboxRef.current = null;
      }
      if (unsubscribePersonalInboxRef.current) {
        unsubscribePersonalInboxRef.current();
        unsubscribePersonalInboxRef.current = null;
      }
    };
  }, [appUser?.id, user?.uid]);

  const outboxGroups = useMemo<OutboxGroup[]>(() => {
    const groups = new Map<string, OutboxGroup>();
    for (const n of outboxItems) {
      const key = n.broadcastId || n.id;
      const existing = groups.get(key);
      const recipientIds = n.targetUserId && n.targetUserId !== "global" ? [n.targetUserId] : [];
      const target: OutboxGroup["target"] = n.targetUserId === "global" ? "global" : "personal";

      if (!existing) {
        groups.set(key, {
          key,
          broadcastId: n.broadcastId,
          createdAt: n.createdAt,
          type: n.type,
          title: n.title,
          message: n.message,
          target,
          recipientIds,
          items: [n],
        });
      } else {
        existing.items.push(n);
        if (n.createdAt.getTime() > existing.createdAt.getTime()) existing.createdAt = n.createdAt;
        if (target === "global") existing.target = "global";
        for (const rid of recipientIds) {
          if (!existing.recipientIds.includes(rid)) existing.recipientIds.push(rid);
        }
      }
    }
    return [...groups.values()].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }, [outboxItems]);

  const outboxSelected = useMemo(
    () => (outboxSelectedKey ? outboxGroups.find((g) => g.key === outboxSelectedKey) ?? null : null),
    [outboxGroups, outboxSelectedKey],
  );

  const userById = useMemo(() => {
    const map = new Map<string, AppUser>();
    for (const u of users) map.set(u.id, u);
    return map;
  }, [users]);

  const markRead = useCallback(async (id: string) => {
    try {
      await markNotificationRead(id);
    } catch {
      toast.error("No se pudo marcar como leído");
    }
  }, []);

  const deleteOne = useCallback(async (id: string) => {
    try {
      await deleteNotification(id);
      toast.success("Eliminado");
    } catch {
      toast.error("No se pudo eliminar");
    }
  }, []);

  const deleteOutboxGroup = useCallback(async (group: OutboxGroup) => {
    try {
      await Promise.all(group.items.map((item) => deleteNotification(item.id)));
      toast.success(group.items.length > 1 ? `${group.items.length} mensajes eliminados` : "Eliminado");
      setOutboxSelectedKey(null);
    } catch {
      toast.error("No se pudo eliminar");
    }
  }, []);

  const inboxUnreadCount = useMemo(() => inboxItems.filter((n) => !n.read).length, [inboxItems]);
  const inboxSelected = useMemo(
    () => {
      if (!inboxSelectedId) return null;
      return inboxItems.find((n) => n.id === inboxSelectedId) ?? null;
    },
    [inboxItems, inboxSelectedId],
  );

  useEffect(() => {
    const requestedTab = searchParams.get("tab") as CommsTab | null;
    if (requestedTab && ["send", "outbox", "inbox"].includes(requestedTab) && requestedTab !== tab) {
      setTab(requestedTab);
    }

    const messageId = searchParams.get("messageId");
    if (messageId && messageId !== inboxSelectedId) {
      setInboxSelectedId(messageId);
      if (window.innerWidth < 1024) setInboxDetailOpen(true);
    }

    const broadcastId = searchParams.get("broadcastId");
    if (broadcastId && broadcastId !== outboxSelectedKey) {
      setOutboxSelectedKey(broadcastId);
      if (window.innerWidth < 1024) setOutboxDetailOpen(true);
    }
  }, [searchParams, tab, inboxSelectedId, outboxSelectedKey]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let changed = false;

    if (params.get("tab") !== tab) {
      params.set("tab", tab);
      changed = true;
    }

    if (tab === "inbox") {
      if (params.has("broadcastId")) {
        params.delete("broadcastId");
        changed = true;
      }
      if (inboxSelectedId && params.get("messageId") !== inboxSelectedId) {
        params.set("messageId", inboxSelectedId);
        changed = true;
      } else if (!inboxSelectedId && params.has("messageId")) {
        params.delete("messageId");
        changed = true;
      }
    } else if (tab === "outbox") {
      if (params.has("messageId")) {
        params.delete("messageId");
        changed = true;
      }
      if (outboxSelectedKey && params.get("broadcastId") !== outboxSelectedKey) {
        params.set("broadcastId", outboxSelectedKey);
        changed = true;
      } else if (!outboxSelectedKey && params.has("broadcastId")) {
        params.delete("broadcastId");
        changed = true;
      }
    } else {
      if (params.has("messageId") || params.has("broadcastId")) {
        params.delete("messageId");
        params.delete("broadcastId");
        changed = true;
      }
    }

    if (changed) {
      const next = `/admin/comms?${params.toString()}`;
      router.replace(next, { scroll: false });
    }
  }, [router, tab, inboxSelectedId, outboxSelectedKey]);

  const InboxDetail = ({ notification }: { notification: AppNotification | null }) => {
    if (!notification) {
      return (
        <div className="text-center py-10">
          <p className="font-mono text-xs text-zinc-500">Selecciona un mensaje</p>
        </div>
      );
    }
    return (
      <div className="space-y-3">
        <div className="flex items-start gap-2">
          <div className="mt-1 shrink-0">{getIcon(notification)}</div>
          <div className="min-w-0">
            <h3 className="font-mono text-base font-bold text-zinc-100 break-words">
              {notification.title}
            </h3>
            <p className="font-mono text-[10px] text-zinc-500">
              {formatDistanceToNow(notification.createdAt, { addSuffix: true })}
            </p>
          </div>
        </div>
        <div className="rounded-md border border-zinc-800 bg-zinc-950/50 p-4">
          <p className="text-sm text-zinc-200 whitespace-pre-wrap break-words">{notification.message}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-[10px] text-zinc-500">
            FROM: {notification.createdBy?.slice(0, 10) || "SYSTEM"}
          </span>
          <div className="flex items-center gap-2">
            {!notification.read && (
              <Button
                variant="outline"
                size="sm"
                className="font-mono text-xs"
                onClick={() => markRead(notification.id)}
              >
                <Check className="mr-2 h-3 w-3" />
                Mark read
              </Button>
            )}
            <Button variant="outline" size="sm" className="font-mono text-xs" onClick={() => deleteOne(notification.id)}>
              Delete
            </Button>
          </div>
        </div>
      </div>
    );
  };

  const OutboxDetail = ({ group }: { group: OutboxGroup | null }) => {
    if (!group) {
      return (
        <div className="text-center py-10">
          <p className="font-mono text-xs text-zinc-500">Selecciona un envío</p>
        </div>
      );
    }

    const recipients =
      group.target === "global"
        ? []
        : group.recipientIds.map((id) => userById.get(id)?.displayName || id);

    return (
      <div className="space-y-3">
        <div className="flex items-start gap-2">
          <div className="mt-1 shrink-0">{getIcon(group)}</div>
          <div className="min-w-0">
            <h3 className="font-mono text-base font-bold text-zinc-100 break-words">{group.title}</h3>
            <p className="font-mono text-[10px] text-zinc-500">
              {formatDistanceToNow(group.createdAt, { addSuffix: true })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="font-mono text-[10px] border-zinc-800 text-zinc-400">
            {group.type.toUpperCase()}
          </Badge>
          <Badge
            variant="outline"
            className={cn(
              "font-mono text-[10px] border-zinc-800",
              group.target === "global" ? "text-yellow-400" : "text-terminal-cyan",
            )}
          >
            {group.target === "global" ? "GLOBAL" : `${group.recipientIds.length} destinatarios`}
          </Badge>
        </div>

        <div className="rounded-md border border-zinc-800 bg-zinc-950/50 p-4">
          <p className="text-sm text-zinc-200 whitespace-pre-wrap break-words">{group.message}</p>
        </div>

        {group.target !== "global" && group.recipientIds.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs text-zinc-400">Destinatarios</p>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 font-mono text-[10px] text-zinc-400 hover:text-terminal-cyan"
                onClick={() => {
                  setRecipientsGroup(group);
                  setRecipientsOpen(true);
                }}
              >
                Ver lista
              </Button>
            </div>
            <div className="rounded-md border border-zinc-800 bg-zinc-950/50 p-3">
              <p className="font-mono text-[10px] text-zinc-500 break-words">
                {recipients.slice(0, 6).join(", ")}
                {recipients.length > 6 ? "…" : ""}
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            className="font-mono text-xs"
            onClick={() => deleteOutboxGroup(group)}
          >
            Delete
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="font-mono text-xs"
            onClick={() => {
              setTitle(group.title);
              setMessage(group.message);
              setMode(group.target === "global" ? "global" : "personal");
              setTargetUserIds(group.target === "global" ? [] : group.recipientIds);
              setTab("send");
            }}
          >
            Resend
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 overflow-hidden">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan">COMMS CENTER</h1>
          <p className="font-mono text-xs sm:text-sm text-muted-foreground">
            Enviar y auditar comunicaciones
          </p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as CommsTab)}>
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="send" className="font-mono text-xs flex-1 sm:flex-none">
            Send
          </TabsTrigger>
          <TabsTrigger value="outbox" className="font-mono text-xs flex-1 sm:flex-none">
            Outbox
          </TabsTrigger>
          <TabsTrigger value="inbox" className="font-mono text-xs flex-1 sm:flex-none">
            Inbox {inboxUnreadCount > 0 ? `(${inboxUnreadCount})` : ""}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="send" className="space-y-4">
          <Card className="bg-zinc-950 border-zinc-800 overflow-hidden">
            <CardHeader className="pb-3 px-4 sm:px-6">
              <CardTitle className="font-mono text-sm text-zinc-100">SEND TRANSMISSION</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-4 sm:px-6">
              <div className="space-y-2">
                <Label className="font-mono text-xs">Destination Channel</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Button
                    variant={mode === "global" ? "default" : "outline"}
                    onClick={() => setMode("global")}
                    className="font-mono text-xs justify-start"
                    disabled={sending}
                  >
                    <Users className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">Global Broadcast</span>
                  </Button>
                  <Button
                    variant={mode === "personal" ? "default" : "outline"}
                    onClick={() => setMode("personal")}
                    className="font-mono text-xs justify-start"
                    disabled={sending}
                  >
                    <User className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">Personal Comms</span>
                  </Button>
                </div>
              </div>

              {mode === "personal" && (
                <div className="space-y-2">
                  <Label className="font-mono text-xs">Recipients</Label>
                  <Popover open={recipientPickerOpen} onOpenChange={setRecipientPickerOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        role="combobox"
                        className="w-full justify-between font-mono text-xs"
                        disabled={sending}
                      >
                        {targetUserIds.length === 0 ? "Select recruits..." : `${targetUserIds.length} selected`}
                        <ChevronsUpDown className="h-4 w-4 opacity-60" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="p-0 w-[--radix-popover-trigger-width] max-w-[600px]">
                      <Command>
                        <CommandInput placeholder="Search users..." className="font-mono text-xs" />
                        <CommandList>
                          <CommandEmpty className="font-mono text-xs py-6 text-center text-muted-foreground">
                            No users found.
                          </CommandEmpty>
                          <CommandGroup className="max-h-[280px] overflow-auto">
                            {users.map((u) => {
                              const selected = targetUserIds.includes(u.id);
                              return (
                                <CommandItem
                                  key={u.id}
                                  value={u.displayName + " " + u.email}
                                  onSelect={() => {
                                    toggleRecipient(u.id);
                                    // Optional: close popover if single select, but here is multi-select
                                    // setRecipientPickerOpen(false); 
                                  }}
                                  className="font-mono text-xs cursor-pointer"
                                >
                                  <Check className={cn("h-4 w-4", selected ? "opacity-100" : "opacity-0")} />
                                  <span className="ml-2 truncate">
                                    {u.displayName} ({u.role})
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
                        <Badge key={u.id} variant="outline" className="font-mono text-[10px] pr-1.5">
                          <span className="truncate max-w-[260px]">{u.displayName}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 ml-1"
                            onClick={() => toggleRecipient(u.id)}
                            disabled={sending}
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
                <Label htmlFor="subject-input" className="font-mono text-xs">Subject Line</Label>
                <Input
                  id="subject-input"
                  name="subject"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Mandatory Maintenance Update"
                  className="font-mono text-sm"
                  disabled={sending}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message-input" className="font-mono text-xs">Message</Label>
                <Textarea
                  id="message-input"
                  name="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Transmission content..."
                  className="min-h-[140px] font-mono text-sm"
                  disabled={sending}
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button variant="outline" className="font-mono text-xs" onClick={() => setTab("outbox")}>
                  View Outbox
                </Button>
                <Button className="font-mono text-xs" onClick={handleSend} disabled={sending}>
                  <Send className="mr-2 h-4 w-4" />
                  Transmit
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="outbox" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-12">
            <Card className="bg-zinc-950 border-zinc-800 lg:col-span-4 overflow-hidden">
              <CardHeader className="pb-3 px-4 sm:px-6">
                <CardTitle className="font-mono text-sm text-zinc-100">OUTBOX</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-hidden">
                <ScrollArea className="h-[62vh]">
                  {outboxGroups.length === 0 ? (
                    <div className="p-8 text-center">
                      <p className="font-mono text-sm text-zinc-500">No hay envíos aún</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 p-3 w-full max-w-full">
                      {outboxGroups.map((g) => {
                        const recipientsLabel =
                          g.target === "global" ? "GLOBAL" : `${g.recipientIds.length} destinatarios`;
                        const isSelected = outboxSelectedKey === g.key;
                        return (
                          <div
                            key={g.key}
                            className={cn(
                              "p-3 sm:p-4 transition-all cursor-pointer rounded-lg border border-zinc-800/50 w-full max-w-full",
                              isSelected
                                ? "bg-zinc-900 border-terminal-cyan/30 shadow-[0_0_10px_-5px_rgba(6,182,212,0.15)]"
                                : "hover:bg-zinc-900/50 hover:border-zinc-700",
                            )}
                            onClick={() => {
                              setOutboxSelectedKey(g.key);
                              if (window.innerWidth < 1024) setOutboxDetailOpen(true);
                            }}
                          >
                            <div className="flex gap-2 sm:gap-3 w-full">
                              <div className="mt-1 shrink-0">{getIcon(g)}</div>
                              <div className="flex-1 min-w-0 space-y-1 w-full">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 w-full">
                                  <p className="font-mono text-xs font-bold text-zinc-100 truncate">
                                    {g.title}
                                  </p>
                                  <span className="font-mono text-[10px] text-zinc-500 shrink-0">
                                    {formatDistanceToNow(g.createdAt, { addSuffix: true })}
                                  </span>
                                </div>
                                <p className="text-xs text-zinc-400 line-clamp-2 break-all w-full">{g.message}</p>
                                <div className="flex items-center justify-between pt-1 gap-2 flex-wrap w-full">
                                  <div className="flex items-center gap-1 flex-wrap">
                                    <Badge
                                      variant="outline"
                                      className="font-mono text-[10px] border-zinc-800 text-zinc-400"
                                    >
                                      {g.type.toUpperCase()}
                                    </Badge>
                                    <Badge
                                      variant="outline"
                                      className={cn(
                                        "font-mono text-[10px] border-zinc-800",
                                        g.target === "global" ? "text-yellow-400" : "text-terminal-cyan",
                                      )}
                                    >
                                      {recipientsLabel}
                                    </Badge>
                                  </div>
                                  <span className="font-mono text-[10px] text-zinc-600 shrink-0">OPEN</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>

            <Card className="bg-zinc-950 border-zinc-800 hidden lg:block lg:col-span-8">
              <CardHeader className="pb-3">
                <CardTitle className="font-mono text-sm text-zinc-100">DETAIL</CardTitle>
              </CardHeader>
              <CardContent>
                <OutboxDetail group={outboxSelected} />
              </CardContent>
            </Card>
          </div>

          <Sheet open={outboxDetailOpen && window.innerWidth < 1024} onOpenChange={setOutboxDetailOpen}>
            <SheetContent side="right" className="sm:max-w-xl lg:hidden">
              <SheetHeader>
                <SheetTitle className="font-mono text-sm text-terminal-cyan">DETAIL</SheetTitle>
                <SheetDescription className="sr-only">Detalle del mensaje enviado</SheetDescription>
              </SheetHeader>
              <ScrollArea className="h-[calc(100vh-6rem)] px-4">
                <OutboxDetail group={outboxSelected} />
              </ScrollArea>
            </SheetContent>
          </Sheet>
        </TabsContent>

        <TabsContent value="inbox" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-12">
            <Card className="bg-zinc-950 border-zinc-800 lg:col-span-4">
              <CardHeader className="pb-3">
                <CardTitle className="font-mono text-sm text-zinc-100">INBOX</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[62vh]">
                  {inboxItems.length === 0 ? (
                    <div className="p-8 text-center">
                      <p className="font-mono text-sm text-zinc-500">No hay mensajes</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 p-3 pr-4">
                      {inboxItems.map((n) => (
                        <div
                          key={n.id}
                          className={cn(
                            "p-4 transition-all cursor-pointer rounded-lg border border-zinc-800/50",
                            inboxSelectedId === n.id
                              ? "bg-zinc-900 border-terminal-cyan/30 shadow-[0_0_10px_-5px_rgba(6,182,212,0.15)]"
                              : "hover:bg-zinc-900/50 hover:border-zinc-700",
                            !n.read && "bg-zinc-900/20 border-zinc-700/50",
                          )}
                          onClick={async () => {
                            setInboxSelectedId(n.id);
                            if (window.innerWidth < 1024) setInboxDetailOpen(true);
                            if (!n.read) await markRead(n.id);
                          }}
                        >
                          <div className="flex gap-3">
                            <div className="mt-1 shrink-0">{getIcon(n)}</div>
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <p
                                  className={cn(
                                    "font-mono text-xs font-medium leading-none truncate flex-1 min-w-0",
                                    !n.read ? "text-terminal-cyan" : "text-zinc-200",
                                  )}
                                >
                                  {n.title}
                                </p>
                                <span className="font-mono text-[10px] text-zinc-500 shrink-0">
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
                                  <span className="font-mono text-[10px] text-zinc-600">OPEN</span>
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

            <Card className="bg-zinc-950 border-zinc-800 hidden lg:block lg:col-span-8">
              <CardHeader className="pb-3">
                <CardTitle className="font-mono text-sm text-zinc-100">DETAIL</CardTitle>
              </CardHeader>
              <CardContent>
                <InboxDetail notification={inboxSelected} />
              </CardContent>
            </Card>
          </div>

          <Sheet open={inboxDetailOpen && window.innerWidth < 1024} onOpenChange={setInboxDetailOpen}>
            <SheetContent side="right" className="sm:max-w-xl lg:hidden">
              <SheetHeader>
                <SheetTitle className="font-mono text-sm text-terminal-cyan">DETAIL</SheetTitle>
                <SheetDescription className="sr-only">Detalle del mensaje recibido</SheetDescription>
              </SheetHeader>
              <ScrollArea className="h-[calc(100vh-6rem)] px-4">
                <InboxDetail notification={inboxSelected} />
              </ScrollArea>
            </SheetContent>
          </Sheet>
        </TabsContent>
      </Tabs>

      <Dialog open={recipientsOpen} onOpenChange={setRecipientsOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle className="font-mono text-terminal-cyan text-sm">
              DESTINATARIOS
            </DialogTitle>
            <DialogDescription className="sr-only">
              Lista de destinatarios del mensaje seleccionado
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="rounded-md border border-zinc-800 bg-zinc-950/50 p-3">
              <p className="font-mono text-xs text-zinc-400">
                {recipientsGroup?.title || "—"}
              </p>
            </div>
            <ScrollArea className="h-[40vh]">
              <div className="space-y-2 pr-2">
                {(recipientsGroup?.recipientIds ?? []).map((id) => {
                  const u = userById.get(id);
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between rounded-md border border-zinc-800 bg-zinc-950/50 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-zinc-200 truncate">
                          {u?.displayName || id}
                        </p>
                        <p className="font-mono text-[10px] text-zinc-500 truncate">
                          {u?.email || ""}
                        </p>
                      </div>
                      <Badge variant="outline" className="font-mono text-[10px] text-zinc-400 border-zinc-800">
                        {u?.role || "USER"}
                      </Badge>
                    </div>
                  );
                })}
                {(recipientsGroup?.recipientIds ?? []).length === 0 && (
                  <div className="py-10 text-center">
                    <p className="font-mono text-xs text-zinc-500">Sin destinatarios</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
