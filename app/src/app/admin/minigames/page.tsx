"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Loader2, Wand2, Save, MoreHorizontal, Eye, Copy, Zap, MessageSquare, PenTool, ToggleLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useAuth } from "@/lib/firebase/auth";
import { buildClientAIContext } from '@/lib/ai/client-context';
import { useAdminCourseStore } from "@/stores/admin-course-store";
import {
    getVolumes,
    getChapters,
    getLessons,
} from "@/lib/firebase/admin";
import type { CEFRLevel, ContentStatus, MinigameType, Volume, Chapter, Lesson } from "@/types";

type MinigameId = "speed_pairs" | "fill_gap" | "roleplay";

type MinigameItem = Record<string, any> & { id: string };

type Draft = {
    game: MinigameId;
    courseId: string;
    status: ContentStatus;
    word1?: string;
    word2?: string;
    sound1?: string;
    sound2?: string;
    audioUrl1?: string;
    audioUrl2?: string;
    sentence?: string;
    correctAnswer?: string;
    category?: string;
    hints?: string[];
};

const emptyDraft = (courseId: string): Draft => ({
    game: "speed_pairs",
    courseId,
    status: "draft",
    word1: "",
    word2: "",
    sound1: "",
    sound2: "",
    audioUrl1: "",
    audioUrl2: "",
    sentence: "",
    correctAnswer: "",
    category: "grammar",
    hints: [],
});

export default function AdminMinigamesPage() {
    const { user, appUser } = useAuth();
    const { selectedCourseId } = useAdminCourseStore();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [items, setItems] = useState<MinigameItem[]>([]);

    // Curriculum structure for AI generation
    const [volumes, setVolumes] = useState<Volume[]>([]);
    const [chapters, setChapters] = useState<Chapter[]>([]);
    const [lessons, setLessons] = useState<Lesson[]>([]);

    const [filterGame, setFilterGame] = useState<MinigameId | "all">("all");
    const [filterStatus, setFilterStatus] = useState<ContentStatus | "all">("all");

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<MinigameItem | null>(null);
    const [draft, setDraft] = useState<Draft>(emptyDraft(selectedCourseId));

    const [aiOpen, setAiOpen] = useState(false);
    const [generatingAI, setGeneratingAI] = useState(false);
    const [savingAI, setSavingAI] = useState(false);
    const [aiConfig, setAiConfig] = useState<{
        type: MinigameType;
        cefrLevel: CEFRLevel;
        topic: string;
        count: number;
        category?: string;
        customPrompt?: string;
        volumeId: string;
        chapterId: string;
        lessonId: string;
        difficulty: 1 | 2 | 3 | 4 | 5;
    }>({
        type: "speed_pairs",
        cefrLevel: "A1",
        topic: "general",
        count: 10,
        category: "grammar",
        customPrompt: "",
        volumeId: "",
        chapterId: "",
        lessonId: "",
        difficulty: 2,
    });
    const [generatedItems, setGeneratedItems] = useState<any[]>([]);

    useEffect(() => {
        setDraft((d) => ({ ...d, courseId: selectedCourseId }));
    }, [selectedCourseId]);

    // Load curriculum structure for AI generation
    useEffect(() => {
        async function loadStructure() {
            try {
                const [v, c, l] = await Promise.all([
                    getVolumes(undefined, selectedCourseId),
                    getChapters(undefined, undefined, selectedCourseId),
                    getLessons(undefined, undefined, undefined, selectedCourseId),
                ]);
                setVolumes(v);
                setChapters(c);
                setLessons(l);
            } catch {
                toast.error("Failed to load curriculum structure");
            }
        }
        void loadStructure();
    }, [selectedCourseId]);

    const reload = async () => {
        if (!user) return;
        try {
            setLoading(true);
            const token = await user.getIdToken(true);
            const qs = new URLSearchParams();
            qs.set("courseId", selectedCourseId);
            if (filterGame !== "all") qs.set("game", filterGame);
            if (filterStatus !== "all") qs.set("status", filterStatus);
            const res = await fetch(`/api/admin/minigame-items?${qs.toString()}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const payload = await res.json().catch(() => ({} as any));
            if (!res.ok) {
                const reason = payload?.reason ? ` (${payload.reason})` : "";
                const debugMsg = payload?.debug?.message ? ` - ${payload.debug.message}` : "";
                toast.error(`${payload?.error || "No se pudieron cargar minigame items"}${reason}${debugMsg}`);
                setItems([]);
                return;
            }
            const list = Array.isArray(payload?.items) ? payload.items : [];
            setItems(list);
        } catch (e) {
            console.error('[minigames] reload error:', e);
            toast.error("No se pudieron cargar minigame items");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void reload();
    }, [filterGame, filterStatus, selectedCourseId]);

    const visibleItems = useMemo(() => items, [items]);

    const openCreate = () => {
        setEditing(null);
        setDraft(emptyDraft(selectedCourseId));
        setOpen(true);
    };

    const openEdit = (item: MinigameItem) => {
        setEditing(item);
        setDraft({
            game: item.game,
            courseId: item.courseId,
            status: item.status || "draft",
            word1: item.word1 || "",
            word2: item.word2 || "",
            sound1: item.sound1 || "",
            sound2: item.sound2 || "",
            audioUrl1: item.audioUrl1 || "",
            audioUrl2: item.audioUrl2 || "",
            sentence: item.sentence || "",
            correctAnswer: item.correctAnswer || "",
            category: item.category || "grammar",
            hints: Array.isArray(item.hints) ? item.hints : [],
        });
        setOpen(true);
    };

    const normalizeDraft = (d: Draft) => {
        const base: Record<string, any> = {
            game: d.game,
            courseId: d.courseId,
            status: d.status,
        };
        if (d.game === "speed_pairs") {
            return {
                ...base,
                word1: String(d.word1 || "").trim(),
                word2: String(d.word2 || "").trim(),
                sound1: String(d.sound1 || "").trim(),
                sound2: String(d.sound2 || "").trim(),
                audioUrl1: String(d.audioUrl1 || "").trim() || undefined,
                audioUrl2: String(d.audioUrl2 || "").trim() || undefined,
            };
        }
        if (d.game === "fill_gap") {
            return {
                ...base,
                sentence: String(d.sentence || "").trim(),
                correctAnswer: String(d.correctAnswer || "").trim(),
                category: String(d.category || "grammar").trim(),
                hints: (d.hints || []).filter(Boolean),
            };
        }
        return base;
    };

    const validateDraft = (d: Draft) => {
        if (!d.courseId) return "courseId es requerido";
        if (d.game === "speed_pairs") {
            if (!String(d.word1 || "").trim() || !String(d.word2 || "").trim()) return "word1 y word2 son requeridos";
            if (!String(d.sound1 || "").trim() || !String(d.sound2 || "").trim()) return "sound1 y sound2 son requeridos";
        }
        if (d.game === "fill_gap") {
            if (!String(d.sentence || "").trim()) return "sentence es requerido";
            if (!String(d.correctAnswer || "").trim()) return "correctAnswer es requerido";
        }
        return null;
    };

    const handleSave = async () => {
        if (!appUser) return;
        const error = validateDraft(draft);
        if (error) {
            toast.error(error);
            return;
        }
        setSaving(true);
        try {
            const payload = normalizeDraft(draft);
            if (editing) {
                const token = await user?.getIdToken(true);
                const res = await fetch(`/api/admin/minigame-items/${editing.id}`, {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(payload),
                });
                const data = await res.json().catch(() => ({} as any));
                if (!res.ok) throw new Error(data?.error || "Error actualizando");
                toast.success("Actualizado");
            } else {
                const token = await user?.getIdToken(true);
                const res = await fetch(`/api/admin/minigame-items`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(payload),
                });
                const data = await res.json().catch(() => ({} as any));
                if (!res.ok) throw new Error(data?.error || "Error creando");
                toast.success("Creado");
            }
            setOpen(false);
            await reload();
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "Error guardando");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (item: MinigameItem) => {
        if (!appUser) return;
        try {
            const token = await user?.getIdToken(true);
            const res = await fetch(`/api/admin/minigame-items/${item.id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json().catch(() => ({} as any));
            if (!res.ok) throw new Error(data?.error || "Error eliminando");
            toast.success("Eliminado");
            await reload();
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "Error eliminando");
        }
    };

    const handleToggleStatus = async (item: MinigameItem) => {
        if (!appUser) return;
        const nextStatus: Record<string, string> = {
            draft: 'published',
            published: 'archived',
            archived: 'draft',
        };
        const newStatus = nextStatus[item.status] || 'draft';
        try {
            const token = await user?.getIdToken(true);
            const res = await fetch(`/api/admin/minigame-items/${item.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status: newStatus }),
            });
            const data = await res.json().catch(() => ({} as any));
            if (!res.ok) throw new Error(data?.error || "Error actualizando");
            toast.success(`Status: ${newStatus}`);
            await reload();
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "Error actualizando status");
        }
    };

    const handleDuplicate = async (item: MinigameItem) => {
        if (!appUser) return;
        try {
            const { id: _id, createdAt: _ca, updatedAt: _ua, createdBy: _cb, ...rest } = item;
            const token = await user?.getIdToken(true);
            const res = await fetch(`/api/admin/minigame-items`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    ...rest,
                    courseId: selectedCourseId,
                    status: "draft",
                }),
            });
            const data = await res.json().catch(() => ({} as any));
            if (!res.ok) throw new Error(data?.error || "Error duplicando");
            toast.success("Duplicado");
            await reload();
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "Error duplicando");
        }
    };

    const handleGenerateAI = async () => {
        if (!user) {
            toast.error("Debes iniciar sesión");
            return;
        }
        setGeneratingAI(true);
        try {
            const token = await user.getIdToken(true);
            const response = await fetch("/api/admin/generate-minigames", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    ...aiConfig,
                    aiContext: buildClientAIContext({
                        appUser,
                        courseId: selectedCourseId,
                        screenType: 'minigame',
                    }),
                }),
            });

            const data = await response.json().catch(() => ({} as any));
            if (!response.ok) {
                const reason = data?.reason ? ` (${data.reason})` : "";
                const debugMsg = data?.debug?.message ? ` - ${data.debug.message}` : "";
                toast.error(`${data?.error || "No se pudo generar"}${reason}${debugMsg}`);
                return;
            }
            setGeneratedItems(Array.isArray(data?.items) ? data.items : []);
            toast.success("Generado");
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "Error generando");
        } finally {
            setGeneratingAI(false);
        }
    };

    const saveGeneratedItem = async (item: any) => {
        if (!appUser) return;
        const token = await user?.getIdToken(true);
        const payload: Record<string, any> = {
            ...item,
            courseId: selectedCourseId,
            status: "draft",
            volumeId: aiConfig.volumeId || undefined,
            chapterId: aiConfig.chapterId || undefined,
            lessonId: aiConfig.lessonId || undefined,
            difficulty: aiConfig.difficulty,
        };
        delete payload.id;
        const res = await fetch(`/api/admin/minigame-items`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({} as any));
        if (!res.ok) throw new Error(data?.error || "Error guardando");
    };

    const saveAllGenerated = async () => {
        if (!appUser) return;
        if (generatedItems.length === 0) return;
        setSavingAI(true);
        try {
            for (const it of generatedItems) {
                await saveGeneratedItem(it);
            }
            toast.success("Guardado");
            setAiOpen(false);
            setGeneratedItems([]);
            await reload();
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "Error guardando");
        } finally {
            setSavingAI(false);
        }
    };

    return (
        <div className="space-y-6 font-mono">
            <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                    <h1 className="text-xl font-bold text-[#00f3ff] tracking-wider">MINIGAMES</h1>
                    <p className="text-xs text-zinc-500">Administra minigame_items (Speed Pairs / Fill Gap)</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        onClick={() => setAiOpen(true)}
                        className="font-mono text-xs"
                    >
                        <Wand2 className="w-4 h-4 mr-2" />
                        Generate (AI)
                    </Button>
                    <Button onClick={openCreate} className="bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/30 hover:bg-[#00f3ff]/30 rounded-none">
                        <Plus className="w-4 h-4 mr-2" />
                        New Item
                    </Button>
                </div>
            </div>

            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-sm text-white">FILTROS</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label className="text-xs">Game</Label>
                        <Select value={filterGame} onValueChange={(v) => setFilterGame(v as any)}>
                            <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos</SelectItem>
                                <SelectItem value="speed_pairs">speed_pairs</SelectItem>
                                <SelectItem value="fill_gap">fill_gap</SelectItem>
                                <SelectItem value="roleplay">roleplay</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-xs">Status</Label>
                        <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as any)}>
                            <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos</SelectItem>
                                <SelectItem value="draft">draft</SelectItem>
                                <SelectItem value="published">published</SelectItem>
                                <SelectItem value="archived">archived</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-sm text-white flex items-center justify-between">
                        <span>ITEMS</span>
                        <Badge variant="outline" className="font-mono text-xs">
                            {visibleItems.length} items
                        </Badge>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    {loading ? (
                        <div className="flex items-center gap-2 text-zinc-500 text-sm">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Cargando...
                        </div>
                    ) : visibleItems.length === 0 ? (
                        <div className="text-zinc-500 text-sm py-8 text-center">
                            No hay items con esos filtros.
                        </div>
                    ) : (
                        visibleItems.map((it) => (
                            <div 
                                key={it.id} 
                                className="flex items-start justify-between gap-3 border border-zinc-800 rounded-lg p-3 bg-zinc-950/30 hover:border-[#00f3ff]/30 transition-colors cursor-pointer group"
                                onClick={() => openEdit(it)}
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        {it.game === "speed_pairs" ? (
                                            <Zap className="h-4 w-4 text-pink-400 flex-shrink-0" />
                                        ) : it.game === "fill_gap" ? (
                                            <PenTool className="h-4 w-4 text-blue-400 flex-shrink-0" />
                                        ) : (
                                            <MessageSquare className="h-4 w-4 text-green-400 flex-shrink-0" />
                                        )}
                                        <Badge variant="outline" className="text-[10px]">{it.game}</Badge>
                                        <Badge variant="outline" className="text-[10px] border-[#00f3ff]/50 text-[#00f3ff]">{it.cefrLevel || "N/A"}</Badge>
                                        <Badge 
                                            variant="outline" 
                                            className={`text-[10px] ${
                                                it.status === "published" ? "border-green-500/50 text-green-400" :
                                                it.status === "archived" ? "border-orange-500/50 text-orange-400" :
                                                "border-zinc-600 text-zinc-400"
                                            }`}
                                        >
                                            {it.status}
                                        </Badge>
                                    </div>
                                    {it.game === "speed_pairs" ? (
                                        <div className="text-sm text-white mt-1 truncate group-hover:text-[#00f3ff] transition-colors">
                                            <span className="font-semibold">{it.word1}</span> / <span className="font-semibold">{it.word2}</span>
                                            <span className="text-zinc-500 ml-2">({it.sound1} vs {it.sound2})</span>
                                        </div>
                                    ) : it.game === "fill_gap" ? (
                                        <div className="text-sm text-white mt-1 truncate group-hover:text-[#00f3ff] transition-colors">
                                            {it.sentence}
                                        </div>
                                    ) : it.game === "roleplay" ? (
                                        <div className="text-sm text-white mt-1 truncate group-hover:text-[#00f3ff] transition-colors">
                                            <span className="font-semibold">{it.title || "Roleplay Scenario"}</span>
                                            {it.aiPersona && <span className="text-zinc-500 ml-2">({it.aiPersona})</span>}
                                        </div>
                                    ) : (
                                        <div className="text-sm text-white mt-1 truncate">Unknown type</div>
                                    )}
                                    <div className="flex items-center gap-3 text-[10px] text-zinc-600 mt-1">
                                        {it.topic && <span>topic: {it.topic}</span>}
                                        {it.category && <span>category: {it.category}</span>}
                                        <span>id: {it.id.slice(0, 8)}...</span>
                                    </div>
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                            <MoreHorizontal className="h-4 w-4" />
                                            <span className="sr-only">Actions</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="bg-zinc-950 border-zinc-800" onClick={(e) => e.stopPropagation()}>
                                        <DropdownMenuItem onClick={() => openEdit(it)} className="font-mono text-xs">
                                            <Pencil className="mr-2 h-4 w-4" />
                                            Edit
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleDuplicate(it)} className="font-mono text-xs">
                                            <Copy className="mr-2 h-4 w-4" />
                                            Duplicate
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleToggleStatus(it)} className="font-mono text-xs">
                                            <ToggleLeft className="mr-2 h-4 w-4" />
                                            {it.status === 'draft' ? 'Publish' : it.status === 'published' ? 'Archive' : 'Set Draft'}
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator className="bg-zinc-800" />
                                        <DropdownMenuItem 
                                            onClick={() => handleDelete(it)}
                                            className="font-mono text-xs text-red-400 focus:text-red-400"
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="bg-zinc-950 border-zinc-800 max-w-3xl">
                    <DialogHeader>
                        <DialogTitle className="font-mono text-sm text-[#00f3ff]">{editing ? "EDIT ITEM" : "NEW ITEM"}</DialogTitle>
                        <DialogDescription className="font-mono text-xs text-zinc-500">
                            {editing ? 'Update the minigame item details' : 'Create a new minigame item for the selected course'}
                        </DialogDescription>
                    </DialogHeader>

                    {/* Game type selector with icons */}
                    {!editing && (
                        <div className="space-y-2">
                            <Label className="font-mono text-xs text-zinc-400">Game Type</Label>
                            <div className="grid grid-cols-3 gap-2">
                                {[
                                    { id: 'speed_pairs' as const, label: 'Speed Pairs', icon: Zap, color: 'text-pink-400 border-pink-500/30 bg-pink-500/10' },
                                    { id: 'fill_gap' as const, label: 'Fill Gap', icon: PenTool, color: 'text-blue-400 border-blue-500/30 bg-blue-500/10' },
                                    { id: 'roleplay' as const, label: 'Roleplay', icon: MessageSquare, color: 'text-green-400 border-green-500/30 bg-green-500/10' },
                                ].map(({ id, label, icon: Icon, color }) => (
                                    <button
                                        key={id}
                                        type="button"
                                        onClick={() => setDraft((d) => ({ ...d, game: id }))}
                                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-mono transition-all ${
                                            draft.game === id
                                                ? color
                                                : 'border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="grid gap-4 md:grid-cols-3">
                        {editing && (
                            <div className="space-y-2">
                                <Label className="font-mono text-xs text-zinc-400">Game</Label>
                                <Select value={draft.game} onValueChange={(v) => setDraft((d) => ({ ...d, game: v as any }))}>
                                    <SelectTrigger className="font-mono text-xs bg-zinc-900 border-zinc-800"><SelectValue /></SelectTrigger>
                                    <SelectContent className="bg-zinc-900 border-zinc-800">
                                        <SelectItem value="speed_pairs">Speed Pairs</SelectItem>
                                        <SelectItem value="fill_gap">Fill Gap</SelectItem>
                                        <SelectItem value="roleplay">Roleplay</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label className="font-mono text-xs text-zinc-400">Status</Label>
                            <Select value={draft.status} onValueChange={(v) => setDraft((d) => ({ ...d, status: v as any }))}>
                                <SelectTrigger className="font-mono text-xs bg-zinc-900 border-zinc-800"><SelectValue /></SelectTrigger>
                                <SelectContent className="bg-zinc-900 border-zinc-800">
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="published">Published</SelectItem>
                                    <SelectItem value="archived">Archived</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {draft.game === "speed_pairs" ? (
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs text-zinc-400">Word 1 *</Label>
                                <Input value={draft.word1 || ""} onChange={(e) => setDraft((d) => ({ ...d, word1: e.target.value }))} placeholder="e.g. ship" className="font-mono text-xs bg-zinc-900 border-zinc-800" />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs text-zinc-400">Word 2 *</Label>
                                <Input value={draft.word2 || ""} onChange={(e) => setDraft((d) => ({ ...d, word2: e.target.value }))} placeholder="e.g. sheep" className="font-mono text-xs bg-zinc-900 border-zinc-800" />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs text-zinc-400">Sound 1 (IPA) *</Label>
                                <Input value={draft.sound1 || ""} onChange={(e) => setDraft((d) => ({ ...d, sound1: e.target.value }))} placeholder="/ɪ/" className="font-mono text-xs bg-zinc-900 border-zinc-800" />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs text-zinc-400">Sound 2 (IPA) *</Label>
                                <Input value={draft.sound2 || ""} onChange={(e) => setDraft((d) => ({ ...d, sound2: e.target.value }))} placeholder="/iː/" className="font-mono text-xs bg-zinc-900 border-zinc-800" />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs text-zinc-400">Audio URL 1 (optional)</Label>
                                <Input value={draft.audioUrl1 || ""} onChange={(e) => setDraft((d) => ({ ...d, audioUrl1: e.target.value }))} placeholder="https://..." className="font-mono text-xs bg-zinc-900 border-zinc-800" />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs text-zinc-400">Audio URL 2 (optional)</Label>
                                <Input value={draft.audioUrl2 || ""} onChange={(e) => setDraft((d) => ({ ...d, audioUrl2: e.target.value }))} placeholder="https://..." className="font-mono text-xs bg-zinc-900 border-zinc-800" />
                            </div>
                        </div>
                    ) : draft.game === "fill_gap" ? (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs text-zinc-400">Sentence *</Label>
                                <Textarea value={draft.sentence || ""} onChange={(e) => setDraft((d) => ({ ...d, sentence: e.target.value }))} placeholder='Use _____ for the blank, e.g. "She _____ to the store."' className="min-h-[90px] font-mono text-xs bg-zinc-900 border-zinc-800" />
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label className="font-mono text-xs text-zinc-400">Correct Answer *</Label>
                                    <Input value={draft.correctAnswer || ""} onChange={(e) => setDraft((d) => ({ ...d, correctAnswer: e.target.value }))} placeholder="went" className="font-mono text-xs bg-zinc-900 border-zinc-800" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="font-mono text-xs text-zinc-400">Category</Label>
                                    <Select value={String(draft.category || "grammar")} onValueChange={(v) => setDraft((d) => ({ ...d, category: v }))}>
                                        <SelectTrigger className="font-mono text-xs bg-zinc-900 border-zinc-800"><SelectValue /></SelectTrigger>
                                        <SelectContent className="bg-zinc-900 border-zinc-800">
                                            <SelectItem value="grammar">Grammar</SelectItem>
                                            <SelectItem value="vocabulary">Vocabulary</SelectItem>
                                            <SelectItem value="preposition">Preposition</SelectItem>
                                            <SelectItem value="verb">Verb</SelectItem>
                                            <SelectItem value="article">Article</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs text-zinc-400">Hints (one per line)</Label>
                                <Textarea
                                    value={(draft.hints || []).join("\n")}
                                    onChange={(e) => setDraft((d) => ({ ...d, hints: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) }))}
                                    placeholder={'past tense of "go"\nirregular verb'}
                                    className="min-h-[90px] font-mono text-xs bg-zinc-900 border-zinc-800"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/30">
                            <p className="font-mono text-xs text-zinc-400">
                                Roleplay scenarios are generated via AI. Use the <strong className="text-[#00f3ff]">Generate (AI)</strong> button to create roleplay items.
                            </p>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setOpen(false)} className="font-mono text-xs">
                            Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={saving || !user} className="font-mono text-xs bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/30 hover:bg-[#00f3ff]/30">
                            {saving ? (
                                <>
                                    <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                "Save"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={aiOpen} onOpenChange={setAiOpen}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle className="font-mono text-sm">GENERATE MINIGAMES (AI)</DialogTitle>
                        <DialogDescription className="text-xs">
                            Genera items con IA y guárdalos como draft en el curso seleccionado.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                            <Label className="text-xs">Type</Label>
                            <Select
                                value={aiConfig.type}
                                onValueChange={(v) => setAiConfig((c) => ({ ...c, type: v as any }))}
                            >
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="speed_pairs">speed_pairs</SelectItem>
                                    <SelectItem value="fill_gap">fill_gap</SelectItem>
                                    <SelectItem value="roleplay">roleplay</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">CEFR</Label>
                            <Select
                                value={aiConfig.cefrLevel}
                                onValueChange={(v) => setAiConfig((c) => ({ ...c, cefrLevel: v as any }))}
                            >
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="A0">A0</SelectItem>
                                    <SelectItem value="A1">A1</SelectItem>
                                    <SelectItem value="A2">A2</SelectItem>
                                    <SelectItem value="B1">B1</SelectItem>
                                    <SelectItem value="B2">B2</SelectItem>
                                    <SelectItem value="C1">C1</SelectItem>
                                    <SelectItem value="C2">C2</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Count (1-20)</Label>
                            <Input
                                value={String(aiConfig.count)}
                                onChange={(e) => setAiConfig((c) => ({ ...c, count: Math.max(1, Math.min(20, Number(e.target.value) || 1)) }))}
                                className="font-mono text-xs"
                                inputMode="numeric"
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="text-xs">Topic</Label>
                            <Input
                                value={aiConfig.topic}
                                onChange={(e) => setAiConfig((c) => ({ ...c, topic: e.target.value }))}
                                className="font-mono text-xs"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Category (fill_gap)</Label>
                            <Select
                                value={String(aiConfig.category || "grammar")}
                                onValueChange={(v) => setAiConfig((c) => ({ ...c, category: v }))}
                                disabled={aiConfig.type !== "fill_gap"}
                            >
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="grammar">grammar</SelectItem>
                                    <SelectItem value="vocabulary">vocabulary</SelectItem>
                                    <SelectItem value="preposition">preposition</SelectItem>
                                    <SelectItem value="verb">verb</SelectItem>
                                    <SelectItem value="article">article</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Volume / Chapter / Lesson Assignment */}
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                            <Label className="text-xs">Volume (optional)</Label>
                            <Select 
                                value={aiConfig.volumeId || "none"} 
                                onValueChange={(v) => setAiConfig(c => ({ 
                                    ...c, 
                                    volumeId: v === "none" ? "" : v, 
                                    chapterId: "", 
                                    lessonId: "" 
                                }))}
                            >
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None (Global)</SelectItem>
                                    {volumes.map((v) => (
                                        <SelectItem key={v.id} value={v.id}>
                                            Vol {v.volumeNumber}: {v.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Chapter</Label>
                            <Select 
                                value={aiConfig.chapterId || "none"} 
                                onValueChange={(v) => setAiConfig(c => ({ 
                                    ...c, 
                                    chapterId: v === "none" ? "" : v, 
                                    lessonId: "" 
                                }))}
                                disabled={!aiConfig.volumeId}
                            >
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None</SelectItem>
                                    {chapters.filter((c) => !aiConfig.volumeId || c.volumeId === aiConfig.volumeId).map((c) => (
                                        <SelectItem key={c.id} value={c.id}>
                                            Ch {c.chapterNumber}: {c.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs">Lesson</Label>
                            <Select 
                                value={aiConfig.lessonId || "none"} 
                                onValueChange={(v) => setAiConfig(c => ({ 
                                    ...c, 
                                    lessonId: v === "none" ? "" : v 
                                }))}
                                disabled={!aiConfig.chapterId}
                            >
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None</SelectItem>
                                    {lessons.filter((l) => !aiConfig.chapterId || l.chapterId === aiConfig.chapterId).map((l) => (
                                        <SelectItem key={l.id} value={l.id}>
                                            L{l.lessonNumber}: {l.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Difficulty */}
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="text-xs">Difficulty (1-5)</Label>
                            <Select 
                                value={String(aiConfig.difficulty)} 
                                onValueChange={(v) => setAiConfig(c => ({ ...c, difficulty: Number(v) as 1 | 2 | 3 | 4 | 5 }))}
                            >
                                <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">1 - Very Easy</SelectItem>
                                    <SelectItem value="2">2 - Easy</SelectItem>
                                    <SelectItem value="3">3 - Medium</SelectItem>
                                    <SelectItem value="4">4 - Hard</SelectItem>
                                    <SelectItem value="5">5 - Very Hard</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs text-zinc-500">Note</Label>
                            <p className="text-[10px] text-zinc-500 mt-1">
                                AI will generate items targeting the selected difficulty. CEFR affects vocabulary complexity.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-xs">Custom Prompt (opcional)</Label>
                        <Textarea
                            value={aiConfig.customPrompt || ""}
                            onChange={(e) => setAiConfig((c) => ({ ...c, customPrompt: e.target.value }))}
                            className="min-h-[90px] font-mono text-xs"
                        />
                    </div>

                    <div className="flex items-center justify-between gap-2 flex-wrap">
                        <Button
                            onClick={handleGenerateAI}
                            disabled={!user || generatingAI}
                            className="font-mono text-xs bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/30 hover:bg-[#00f3ff]/30 rounded-none"
                        >
                            {generatingAI ? (
                                <>
                                    <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Wand2 className="h-3 w-3 mr-2" />
                                    Generate
                                </>
                            )}
                        </Button>
                        <Button
                            variant="outline"
                            onClick={saveAllGenerated}
                            disabled={!appUser || savingAI || generatedItems.length === 0}
                            className="font-mono text-xs"
                        >
                            {savingAI ? (
                                <>
                                    <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="h-3 w-3 mr-2" />
                                    Save All (draft)
                                </>
                            )}
                        </Button>
                    </div>

                    {generatedItems.length > 0 ? (
                        <div className="space-y-2 border border-zinc-800 rounded-lg p-3 bg-zinc-950/30">
                            <div className="text-xs text-zinc-500">Preview ({generatedItems.length})</div>
                            <div className="space-y-2 max-h-[220px] overflow-auto pr-2">
                                {generatedItems.map((it, idx) => (
                                    <div key={idx} className="border border-zinc-800 rounded-md p-2 bg-zinc-900/30">
                                        <div className="text-[10px] text-zinc-500">{it.game}</div>
                                        {it.game === "speed_pairs" ? (
                                            <div className="text-xs text-white">{it.word1} / {it.word2} ({it.sound1} vs {it.sound2})</div>
                                        ) : it.game === "fill_gap" ? (
                                            <div className="text-xs text-white">{it.sentence}</div>
                                        ) : (
                                            <div className="text-xs text-white">{it.title}</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : null}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setAiOpen(false)} className="font-mono text-xs">
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
