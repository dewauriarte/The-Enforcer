"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Trash2,
  RefreshCw,
  RotateCcw,
  Flame,
  Search,
  BookOpen,
  FileText,
  GraduationCap,
  Zap,
  HelpCircle,
  Link as LinkIcon,
  Image as ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { useAuth } from "@/lib/firebase/auth";
import { useAdminCourseStore } from "@/stores/admin-course-store";
import {
  getVolumes,
  getChapters,
  getLessons,
  getDrills,
  getQuizzes,
  getResources,
  getMediaAssets,
  restoreVolume,
  restoreChapter,
  restoreLesson,
  restoreDrill,
  restoreQuiz,
  restoreResource,
  restoreMediaAsset,
  purgeVolume,
  purgeChapter,
  purgeLesson,
  purgeDrill,
  purgeQuiz,
  purgeResource,
  purgeMediaAsset,
} from "@/lib/firebase/admin";
import type { Chapter, Drill, Lesson, MediaAsset, Quiz, ResourceItem, Volume } from "@/types";

type TrashTab =
  | "volumes"
  | "chapters"
  | "lessons"
  | "drills"
  | "quizzes"
  | "resources"
  | "media";

type TrashEntity =
  | { tab: "volumes"; item: Volume; label: string; path: string }
  | { tab: "chapters"; item: Chapter; label: string; path: string }
  | { tab: "lessons"; item: Lesson; label: string; path: string }
  | { tab: "drills"; item: Drill; label: string; path: string }
  | { tab: "quizzes"; item: Quiz; label: string; path: string }
  | { tab: "resources"; item: ResourceItem; label: string; path: string }
  | { tab: "media"; item: MediaAsset; label: string; path: string };

function toMs(value?: Date | null) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  const t = d.getTime();
  return Number.isFinite(t) ? t : null;
}

function formatDate(value?: Date | null) {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

function daysLeft(purgeAt?: Date | null) {
  const t = toMs(purgeAt);
  if (!t) return null;
  const diff = t - Date.now();
  return Math.ceil(diff / (24 * 60 * 60 * 1000));
}

export default function CurriculumTrashPage() {
  const { user, appUser } = useAuth();
  const { selectedCourseId } = useAdminCourseStore();

  const [tab, setTab] = useState<TrashTab>("volumes");
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [confirm, setConfirm] = useState<{ action: "restore" | "purge"; entity: TrashEntity } | null>(null);
  const [data, setData] = useState<{
    volumes: Volume[];
    chapters: Chapter[];
    lessons: Lesson[];
    drills: Drill[];
    quizzes: Quiz[];
    resources: ResourceItem[];
    media: MediaAsset[];
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [volumes, chapters, lessons, drills, quizzes, resources, media] = await Promise.all([
        getVolumes(undefined, selectedCourseId, true),
        getChapters(undefined, undefined, selectedCourseId, true),
        getLessons(undefined, undefined, undefined, selectedCourseId, true),
        getDrills({ courseId: selectedCourseId, includeDeleted: true }),
        getQuizzes({ courseId: selectedCourseId, includeDeleted: true }),
        getResources({ courseId: selectedCourseId, includeDeleted: true }),
        getMediaAssets({ courseId: selectedCourseId, includeDeleted: true }),
      ]);

      setData({
        volumes: volumes.filter(v => v.isDeleted === true),
        chapters: chapters.filter(c => c.isDeleted === true),
        lessons: lessons.filter(l => l.isDeleted === true),
        drills: drills.filter(d => d.isDeleted === true),
        quizzes: quizzes.filter(q => q.isDeleted === true),
        resources: resources.filter(r => r.isDeleted === true),
        media: media.filter(m => m.isDeleted === true),
      });
    } catch (e) {
      toast.error("No se pudo cargar la papelera");
    } finally {
      setLoading(false);
    }
  }, [selectedCourseId]);

  const runPurgeNow = useCallback(async () => {
    if (!user) {
      toast.error("Debes iniciar sesión");
      return;
    }
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/purge-deleted", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error(await res.text());
      toast.success("Purge ejecutado");
      await load();
    } catch {
      toast.error("No se pudo ejecutar purge");
    }
  }, [load, user]);

  useEffect(() => {
    load();
  }, [load]);

  const entitiesByTab = useMemo(() => {
    if (!data) return [];
    const v = data.volumes.map((item) => ({
      tab: "volumes" as const,
      item,
      label: item.title,
      path: `Vol ${item.volumeNumber}`,
    }));
    const c = data.chapters.map((item) => ({
      tab: "chapters" as const,
      item,
      label: item.title,
      path: `V:${item.volumeId} · Ch ${item.chapterNumber}`,
    }));
    const l = data.lessons.map((item) => ({
      tab: "lessons" as const,
      item,
      label: item.title,
      path: `V:${item.volumeId} · C:${item.chapterId} · L ${item.lessonNumber}`,
    }));
    const d = data.drills.map((item) => ({
      tab: "drills" as const,
      item,
      label: item.title,
      path: `V:${item.volumeId}${item.chapterId ? ` · C:${item.chapterId}` : ""}${item.lessonId ? ` · L:${item.lessonId}` : ""}`,
    }));
    const q = data.quizzes.map((item) => ({
      tab: "quizzes" as const,
      item,
      label: item.title,
      path: `${item.volumeId ? `V:${item.volumeId}` : "—"}${item.chapterId ? ` · C:${item.chapterId}` : ""}${item.lessonId ? ` · L:${item.lessonId}` : ""}`,
    }));
    const r = data.resources.map((item) => ({
      tab: "resources" as const,
      item,
      label: item.title,
      path: `${item.volumeId ? `V:${item.volumeId}` : "—"}${item.chapterId ? ` · C:${item.chapterId}` : ""}${item.lessonId ? ` · L:${item.lessonId}` : ""}`,
    }));
    const m = data.media.map((item) => ({
      tab: "media" as const,
      item,
      label: item.name,
      path: `${item.volumeId ? `V:${item.volumeId}` : "—"}${item.chapterId ? ` · C:${item.chapterId}` : ""}${item.lessonId ? ` · L:${item.lessonId}` : ""}`,
    }));

    const all = [...v, ...c, ...l, ...d, ...q, ...r, ...m];
    return all;
  }, [data]);

  const filtered = useMemo(() => {
    const base = entitiesByTab.filter(e => e.tab === tab);
    const q = query.trim().toLowerCase();
    const out = q
      ? base.filter(e => `${e.label} ${e.path}`.toLowerCase().includes(q))
      : base;
    return out.sort((a, b) => {
      const aAt = toMs(a.item.deletedAt) ?? 0;
      const bAt = toMs(b.item.deletedAt) ?? 0;
      return bAt - aAt;
    });
  }, [entitiesByTab, query, tab]);

  const counts = useMemo(() => {
    return {
      volumes: data?.volumes.length ?? 0,
      chapters: data?.chapters.length ?? 0,
      lessons: data?.lessons.length ?? 0,
      drills: data?.drills.length ?? 0,
      quizzes: data?.quizzes.length ?? 0,
      resources: data?.resources.length ?? 0,
      media: data?.media.length ?? 0,
    };
  }, [data]);

  const handleRestore = useCallback(async (entity: TrashEntity) => {
    if (!appUser) {
      toast.error("Debes iniciar sesión");
      return;
    }
    try {
      if (entity.tab === "volumes") await restoreVolume(entity.item.id, appUser.id);
      if (entity.tab === "chapters") await restoreChapter(entity.item.id, appUser.id);
      if (entity.tab === "lessons") await restoreLesson(entity.item.id, appUser.id);
      if (entity.tab === "drills") await restoreDrill(entity.item.id, appUser.id);
      if (entity.tab === "quizzes") await restoreQuiz(entity.item.id, appUser.id);
      if (entity.tab === "resources") await restoreResource(entity.item.id, appUser.id);
      if (entity.tab === "media") await restoreMediaAsset(entity.item.id, appUser.id);
      toast.success("Restaurado");
      await load();
    } catch {
      toast.error("No se pudo restaurar");
    }
  }, [appUser, load]);

  const handlePurge = useCallback(async (entity: TrashEntity) => {
    if (!appUser) {
      toast.error("Debes iniciar sesión");
      return;
    }
    try {
      if (entity.tab === "volumes") await purgeVolume(entity.item.id, appUser.id);
      if (entity.tab === "chapters") await purgeChapter(entity.item.id, appUser.id);
      if (entity.tab === "lessons") await purgeLesson(entity.item.id, appUser.id);
      if (entity.tab === "drills") await purgeDrill(entity.item.id, appUser.id);
      if (entity.tab === "quizzes") await purgeQuiz(entity.item.id, appUser.id);
      if (entity.tab === "resources") await purgeResource(entity.item.id, appUser.id);
      if (entity.tab === "media") await purgeMediaAsset(entity.item.id, appUser.id);
      toast.success("Borrado definitivamente");
      await load();
    } catch {
      toast.error("No se pudo borrar definitivamente");
    }
  }, [appUser, load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan flex items-center gap-2">
            <Trash2 className="h-5 w-5" />
            PAPELERA
          </h1>
          <p className="font-mono text-xs sm:text-sm text-muted-foreground">
            Elementos borrados se eliminan definitivamente 30 días después.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" className="font-mono text-xs" onClick={load} disabled={loading}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button asChild variant="outline" className="font-mono text-xs">
            <Link href="/admin/curriculum/trash/orphans">
              <Search className="mr-2 h-4 w-4" />
              Huérfanos
            </Link>
          </Button>
          <Button variant="outline" className="font-mono text-xs" onClick={runPurgeNow} disabled={loading}>
            <Flame className="mr-2 h-4 w-4" />
            Run purge now
          </Button>
          <Button asChild className="font-mono text-xs">
            <Link href="/admin/curriculum">Curriculum</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-3 grid-cols-2 md:grid-cols-7">
        <Card><CardContent className="p-3 flex items-center gap-2"><BookOpen className="h-4 w-4 text-terminal-cyan" /><div><div className="font-mono text-lg font-bold">{counts.volumes}</div><div className="font-mono text-[10px] text-muted-foreground">Volumes</div></div></CardContent></Card>
        <Card><CardContent className="p-3 flex items-center gap-2"><FileText className="h-4 w-4 text-yellow-400" /><div><div className="font-mono text-lg font-bold">{counts.chapters}</div><div className="font-mono text-[10px] text-muted-foreground">Chapters</div></div></CardContent></Card>
        <Card><CardContent className="p-3 flex items-center gap-2"><GraduationCap className="h-4 w-4 text-purple-400" /><div><div className="font-mono text-lg font-bold">{counts.lessons}</div><div className="font-mono text-[10px] text-muted-foreground">Lessons</div></div></CardContent></Card>
        <Card><CardContent className="p-3 flex items-center gap-2"><Zap className="h-4 w-4 text-orange-400" /><div><div className="font-mono text-lg font-bold">{counts.drills}</div><div className="font-mono text-[10px] text-muted-foreground">Drills</div></div></CardContent></Card>
        <Card><CardContent className="p-3 flex items-center gap-2"><HelpCircle className="h-4 w-4 text-terminal-cyan" /><div><div className="font-mono text-lg font-bold">{counts.quizzes}</div><div className="font-mono text-[10px] text-muted-foreground">Quizzes</div></div></CardContent></Card>
        <Card><CardContent className="p-3 flex items-center gap-2"><LinkIcon className="h-4 w-4 text-green-400" /><div><div className="font-mono text-lg font-bold">{counts.resources}</div><div className="font-mono text-[10px] text-muted-foreground">Resources</div></div></CardContent></Card>
        <Card><CardContent className="p-3 flex items-center gap-2"><ImageIcon className="h-4 w-4 text-pink-400" /><div><div className="font-mono text-lg font-bold">{counts.media}</div><div className="font-mono text-[10px] text-muted-foreground">Media</div></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="font-mono text-sm flex items-center justify-between gap-3">
            <span>Contenido en papelera</span>
            <div className="w-full max-w-md">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar…"
                  className="pl-8 font-mono text-xs"
                />
              </div>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={(v) => setTab(v as TrashTab)}>
            <TabsList className="grid grid-cols-2 md:grid-cols-7 w-full">
              <TabsTrigger value="volumes" className="font-mono text-xs">Volumes</TabsTrigger>
              <TabsTrigger value="chapters" className="font-mono text-xs">Chapters</TabsTrigger>
              <TabsTrigger value="lessons" className="font-mono text-xs">Lessons</TabsTrigger>
              <TabsTrigger value="drills" className="font-mono text-xs">Drills</TabsTrigger>
              <TabsTrigger value="quizzes" className="font-mono text-xs">Quizzes</TabsTrigger>
              <TabsTrigger value="resources" className="font-mono text-xs">Resources</TabsTrigger>
              <TabsTrigger value="media" className="font-mono text-xs">Media</TabsTrigger>
            </TabsList>

            {(["volumes","chapters","lessons","drills","quizzes","resources","media"] as TrashTab[]).map((t) => (
              <TabsContent key={t} value={t} className="mt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-mono text-xs">Título</TableHead>
                      <TableHead className="font-mono text-xs">Ruta</TableHead>
                      <TableHead className="font-mono text-xs">Borrado</TableHead>
                      <TableHead className="font-mono text-xs">Purge</TableHead>
                      <TableHead className="font-mono text-xs text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading && (
                      <TableRow>
                        <TableCell colSpan={5} className="font-mono text-xs text-muted-foreground">
                          Cargando…
                        </TableCell>
                      </TableRow>
                    )}
                    {!loading && filtered.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="font-mono text-xs text-muted-foreground">
                          No hay elementos en papelera.
                        </TableCell>
                      </TableRow>
                    )}
                    {!loading && filtered.map((e) => {
                      const dl = daysLeft(e.item.purgeAt);
                      return (
                        <TableRow key={`${e.tab}-${e.item.id}`}>
                          <TableCell className="font-mono text-xs">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="font-mono text-[10px]">
                                {e.tab.toUpperCase()}
                              </Badge>
                              <span className="truncate max-w-[420px]">{e.label}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-[10px] text-muted-foreground">
                            {e.path}
                          </TableCell>
                          <TableCell className="font-mono text-[10px] text-muted-foreground">
                            {formatDate(e.item.deletedAt)}
                          </TableCell>
                          <TableCell className="font-mono text-[10px]">
                            {dl === null ? (
                              <span className="text-muted-foreground">—</span>
                            ) : dl <= 0 ? (
                              <span className="text-terminal-red">Vencido</span>
                            ) : (
                              <span className="text-muted-foreground">{dl} días</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="font-mono text-xs"
                                onClick={() => setConfirm({ action: "restore", entity: e })}
                              >
                                <RotateCcw className="mr-2 h-3 w-3" />
                                Restore
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                className="font-mono text-xs"
                                onClick={() => setConfirm({ action: "purge", entity: e })}
                              >
                                <Trash2 className="mr-2 h-3 w-3" />
                                Delete
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <AlertDialog open={!!confirm} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-mono">
              {confirm?.action === "restore" ? "Restaurar" : "Borrar definitivamente"}
            </AlertDialogTitle>
            <AlertDialogDescription className="font-mono text-xs">
              {confirm?.action === "restore"
                ? "Esto sacará el elemento de la papelera y podrá volver a usarse."
                : "Esto eliminará el elemento de forma permanente. Esta acción no se puede deshacer."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-mono text-xs">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="font-mono text-xs"
              onClick={async () => {
                const current = confirm;
                setConfirm(null);
                if (!current) return;
                if (current.action === "restore") await handleRestore(current.entity);
                if (current.action === "purge") await handlePurge(current.entity);
              }}
            >
              {confirm?.action === "restore" ? "Restaurar" : "Borrar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
