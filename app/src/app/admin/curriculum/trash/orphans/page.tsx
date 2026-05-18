"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  RefreshCw,
  Trash2,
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
  deleteChapter,
  deleteLesson,
  deleteDrill,
  deleteQuiz,
  deleteResource,
  deleteMediaAsset,
} from "@/lib/firebase/admin";
import type { Chapter, Drill, Lesson, MediaAsset, Quiz, ResourceItem, Volume } from "@/types";

type ItemType = "chapter" | "lesson" | "drill" | "quiz" | "resource" | "media";

type OrphanRow =
  | { type: "chapter"; item: Chapter; title: string; refs: string; reason: string }
  | { type: "lesson"; item: Lesson; title: string; refs: string; reason: string }
  | { type: "drill"; item: Drill; title: string; refs: string; reason: string }
  | { type: "quiz"; item: Quiz; title: string; refs: string; reason: string }
  | { type: "resource"; item: ResourceItem; title: string; refs: string; reason: string }
  | { type: "media"; item: MediaAsset; title: string; refs: string; reason: string };

function refString(input: { volumeId?: string; chapterId?: string; lessonId?: string }) {
  const parts: string[] = [];
  if (input.volumeId) parts.push(`V:${input.volumeId}`);
  if (input.chapterId) parts.push(`C:${input.chapterId}`);
  if (input.lessonId) parts.push(`L:${input.lessonId}`);
  return parts.length ? parts.join(" · ") : "—";
}

export default function CurriculumTrashOrphansPage() {
  const { appUser } = useAuth();
  const { selectedCourseId } = useAdminCourseStore();

  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<OrphanRow[]>([]);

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

      const volumeById = new Map<string, Volume>(volumes.map(v => [v.id, v]));
      const chapterById = new Map<string, Chapter>(chapters.map(c => [c.id, c]));
      const lessonById = new Map<string, Lesson>(lessons.map(l => [l.id, l]));

      const volumeIssue = (volumeId?: string) => {
        if (!volumeId) return null;
        const v = volumeById.get(volumeId);
        if (!v) return "Volume missing";
        if (v.isDeleted) return "Volume in trash";
        return null;
      };

      const chapterIssue = (chapterId?: string) => {
        if (!chapterId) return null;
        const c = chapterById.get(chapterId);
        if (!c) return "Chapter missing";
        if (c.isDeleted) return "Chapter in trash";
        return null;
      };

      const lessonIssue = (lessonId?: string) => {
        if (!lessonId) return null;
        const l = lessonById.get(lessonId);
        if (!l) return "Lesson missing";
        if (l.isDeleted) return "Lesson in trash";
        return null;
      };

      const buildReason = (input: { volumeId?: string; chapterId?: string; lessonId?: string }) => {
        const issues = [volumeIssue(input.volumeId), chapterIssue(input.chapterId), lessonIssue(input.lessonId)].filter(Boolean);
        return issues.length ? issues.join(" · ") : null;
      };

      const out: OrphanRow[] = [];

      chapters
        .filter(c => c.isDeleted !== true)
        .forEach((c) => {
          const reason = buildReason({ volumeId: c.volumeId });
          if (!reason) return;
          out.push({
            type: "chapter",
            item: c,
            title: c.title,
            refs: refString({ volumeId: c.volumeId }),
            reason,
          });
        });

      lessons
        .filter(l => l.isDeleted !== true)
        .forEach((l) => {
          const reason = buildReason({ volumeId: l.volumeId, chapterId: l.chapterId });
          if (!reason) return;
          out.push({
            type: "lesson",
            item: l,
            title: l.title,
            refs: refString({ volumeId: l.volumeId, chapterId: l.chapterId }),
            reason,
          });
        });

      drills
        .filter(d => d.isDeleted !== true)
        .forEach((d) => {
          const reason = buildReason({ volumeId: d.volumeId, chapterId: d.chapterId, lessonId: d.lessonId });
          if (!reason) return;
          out.push({
            type: "drill",
            item: d,
            title: d.title || d.type,
            refs: refString({ volumeId: d.volumeId, chapterId: d.chapterId, lessonId: d.lessonId }),
            reason,
          });
        });

      quizzes
        .filter(q => q.isDeleted !== true)
        .forEach((q) => {
          const reason = buildReason({ volumeId: q.volumeId, chapterId: q.chapterId, lessonId: q.lessonId });
          if (!reason) return;
          out.push({
            type: "quiz",
            item: q,
            title: q.title,
            refs: refString({ volumeId: q.volumeId, chapterId: q.chapterId, lessonId: q.lessonId }),
            reason,
          });
        });

      resources
        .filter(r => r.isDeleted !== true)
        .forEach((r) => {
          const reason = buildReason({ volumeId: r.volumeId, chapterId: r.chapterId, lessonId: r.lessonId });
          if (!reason) return;
          out.push({
            type: "resource",
            item: r,
            title: r.title,
            refs: refString({ volumeId: r.volumeId, chapterId: r.chapterId, lessonId: r.lessonId }),
            reason,
          });
        });

      media
        .filter(m => m.isDeleted !== true)
        .forEach((m) => {
          const reason = buildReason({ volumeId: m.volumeId, chapterId: m.chapterId, lessonId: m.lessonId });
          if (!reason) return;
          out.push({
            type: "media",
            item: m,
            title: m.name,
            refs: refString({ volumeId: m.volumeId, chapterId: m.chapterId, lessonId: m.lessonId }),
            reason,
          });
        });

      setRows(out);
    } catch {
      toast.error("No se pudo cargar");
    } finally {
      setLoading(false);
    }
  }, [selectedCourseId]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q ? rows.filter(r => `${r.type} ${r.title} ${r.refs} ${r.reason}`.toLowerCase().includes(q)) : rows;
    return base.sort((a, b) => a.type.localeCompare(b.type));
  }, [query, rows]);

  const counts = useMemo(() => {
    return {
      chapter: rows.filter(r => r.type === "chapter").length,
      lesson: rows.filter(r => r.type === "lesson").length,
      drill: rows.filter(r => r.type === "drill").length,
      quiz: rows.filter(r => r.type === "quiz").length,
      resource: rows.filter(r => r.type === "resource").length,
      media: rows.filter(r => r.type === "media").length,
    };
  }, [rows]);

  const iconFor = (type: ItemType) => {
    if (type === "chapter") return <FileText className="h-3 w-3 text-yellow-400" />;
    if (type === "lesson") return <GraduationCap className="h-3 w-3 text-purple-400" />;
    if (type === "drill") return <Zap className="h-3 w-3 text-orange-400" />;
    if (type === "quiz") return <HelpCircle className="h-3 w-3 text-terminal-cyan" />;
    if (type === "resource") return <LinkIcon className="h-3 w-3 text-green-400" />;
    return <ImageIcon className="h-3 w-3 text-pink-400" />;
  };

  const moveToTrash = useCallback(async (type: ItemType, id: string) => {
    if (!appUser) {
      toast.error("Debes iniciar sesión");
      return;
    }
    try {
      if (type === "chapter") await deleteChapter(id, appUser.id);
      if (type === "lesson") await deleteLesson(id, appUser.id);
      if (type === "drill") await deleteDrill(id, appUser.id);
      if (type === "quiz") await deleteQuiz(id, appUser.id);
      if (type === "resource") await deleteResource(id, appUser.id);
      if (type === "media") await deleteMediaAsset(id, appUser.id);
      toast.success("Movido a papelera");
      await load();
    } catch {
      toast.error("No se pudo mover a papelera");
    }
  }, [appUser, load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            HUÉRFANOS
          </h1>
          <p className="font-mono text-xs sm:text-sm text-muted-foreground">
            Elementos activos con referencias rotas (parent missing / parent en papelera).
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" className="font-mono text-xs" onClick={load} disabled={loading}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button asChild variant="outline" className="font-mono text-xs">
            <Link href="/admin/curriculum/trash">
              <Trash2 className="mr-2 h-4 w-4" />
              Trash
            </Link>
          </Button>
          <Button asChild className="font-mono text-xs">
            <Link href="/admin/curriculum">
              <BookOpen className="mr-2 h-4 w-4" />
              Curriculum
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-3 grid-cols-2 md:grid-cols-6">
        <Card><CardContent className="p-3 flex items-center gap-2"><FileText className="h-4 w-4 text-yellow-400" /><div><div className="font-mono text-lg font-bold">{counts.chapter}</div><div className="font-mono text-[10px] text-muted-foreground">Chapters</div></div></CardContent></Card>
        <Card><CardContent className="p-3 flex items-center gap-2"><GraduationCap className="h-4 w-4 text-purple-400" /><div><div className="font-mono text-lg font-bold">{counts.lesson}</div><div className="font-mono text-[10px] text-muted-foreground">Lessons</div></div></CardContent></Card>
        <Card><CardContent className="p-3 flex items-center gap-2"><Zap className="h-4 w-4 text-orange-400" /><div><div className="font-mono text-lg font-bold">{counts.drill}</div><div className="font-mono text-[10px] text-muted-foreground">Drills</div></div></CardContent></Card>
        <Card><CardContent className="p-3 flex items-center gap-2"><HelpCircle className="h-4 w-4 text-terminal-cyan" /><div><div className="font-mono text-lg font-bold">{counts.quiz}</div><div className="font-mono text-[10px] text-muted-foreground">Quizzes</div></div></CardContent></Card>
        <Card><CardContent className="p-3 flex items-center gap-2"><LinkIcon className="h-4 w-4 text-green-400" /><div><div className="font-mono text-lg font-bold">{counts.resource}</div><div className="font-mono text-[10px] text-muted-foreground">Resources</div></div></CardContent></Card>
        <Card><CardContent className="p-3 flex items-center gap-2"><ImageIcon className="h-4 w-4 text-pink-400" /><div><div className="font-mono text-lg font-bold">{counts.media}</div><div className="font-mono text-[10px] text-muted-foreground">Media</div></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="font-mono text-sm flex items-center justify-between gap-3">
            <span>Listado</span>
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-mono text-xs">Tipo</TableHead>
                <TableHead className="font-mono text-xs">Título</TableHead>
                <TableHead className="font-mono text-xs">Refs</TableHead>
                <TableHead className="font-mono text-xs">Motivo</TableHead>
                <TableHead className="font-mono text-xs text-right">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={5} className="font-mono text-xs text-muted-foreground">Cargando…</TableCell>
                </TableRow>
              )}
              {!loading && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="font-mono text-xs text-muted-foreground">No hay huérfanos.</TableCell>
                </TableRow>
              )}
              {!loading && filtered.map((r) => (
                <TableRow key={`${r.type}-${r.item.id}`}>
                  <TableCell className="font-mono text-xs">
                    <div className="flex items-center gap-2">
                      {iconFor(r.type)}
                      <Badge variant="outline" className="font-mono text-[10px]">{r.type.toUpperCase()}</Badge>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{r.title}</TableCell>
                  <TableCell className="font-mono text-[10px] text-muted-foreground">{r.refs}</TableCell>
                  <TableCell className="font-mono text-[10px] text-muted-foreground">{r.reason}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="destructive"
                      className="font-mono text-xs"
                      onClick={() => moveToTrash(r.type, r.item.id)}
                    >
                      <Trash2 className="mr-2 h-3 w-3" />
                      Move to trash
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
