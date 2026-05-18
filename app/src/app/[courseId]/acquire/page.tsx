// ============================================
// COURSE ACQUIRE PAGE
// Wrapper that adds course context to Acquire mode
// ============================================

'use client';

import { useEffect, useMemo, useState } from 'react';
import { useCourseContext } from '@/lib/course-context';
import { useAuth } from '@/lib/firebase/auth';
import { buildClientAIContext } from '@/lib/ai/client-context';
import { getChapterLessons, getLessonById, getPublishedVolumes, getVolumeChapters } from '@/lib/firebase/content';
import type { Chapter, Lesson, Volume } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Loader2, Zap } from 'lucide-react';
import { toast } from 'sonner';

export default function CourseAcquirePage() {
    const { courseId, course } = useCourseContext();
    const { user, appUser } = useAuth();

    const [loading, setLoading] = useState(true);
    const [volumes, setVolumes] = useState<Volume[]>([]);
    const [chapters, setChapters] = useState<Chapter[]>([]);
    const [lessons, setLessons] = useState<Lesson[]>([]);

    const [selectedVolumeId, setSelectedVolumeId] = useState<string>('');
    const [selectedChapterId, setSelectedChapterId] = useState<string>('');
    const [selectedLessonId, setSelectedLessonId] = useState<string>('');

    const [sourceUrl, setSourceUrl] = useState('');
    const [sourceText, setSourceText] = useState('');
    const [count, setCount] = useState(8);
    const [generating, setGenerating] = useState(false);
    const [extractingCaptions, setExtractingCaptions] = useState(false);
    const [captionsLang, setCaptionsLang] = useState(course?.targetLanguage || courseId || 'en');

    const courseVolumes = useMemo(() => {
        return volumes.filter((v) => !v.courseId || v.courseId === courseId);
    }, [volumes, courseId]);

    useEffect(() => {
        async function load() {
            setLoading(true);
            try {
                const vols = await getPublishedVolumes(courseId);
                setVolumes(vols);
            } catch (e) {
                toast.error('No se pudieron cargar volúmenes');
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [courseId]);

    useEffect(() => {
        const defaultLang = String(course?.targetLanguage || courseId || 'en').trim().toLowerCase() || 'en';
        setCaptionsLang(defaultLang);
    }, [course?.targetLanguage, courseId]);

    useEffect(() => {
        async function loadChapters() {
            if (!selectedVolumeId) {
                setChapters([]);
                setSelectedChapterId('');
                setLessons([]);
                setSelectedLessonId('');
                return;
            }
            try {
                const ch = await getVolumeChapters(selectedVolumeId);
                setChapters(ch.filter((c) => !c.courseId || c.courseId === courseId));
            } catch {
                setChapters([]);
            }
        }
        loadChapters();
    }, [selectedVolumeId, courseId]);

    useEffect(() => {
        async function loadLessons() {
            if (!selectedChapterId) {
                setLessons([]);
                setSelectedLessonId('');
                return;
            }
            try {
                const ls = await getChapterLessons(selectedChapterId);
                setLessons(ls.filter((l) => !l.courseId || l.courseId === courseId));
            } catch {
                setLessons([]);
            }
        }
        loadLessons();
    }, [selectedChapterId, courseId]);

    useEffect(() => {
        async function prefill() {
            if (!selectedLessonId) return;
            try {
                const l = await getLessonById(selectedLessonId);
                if (!l) return;
                // Extract text from contentPages
                const pages = l.contentPages || [];
                if (pages.length === 0) {
                    setSourceText('');
                    return;
                }
                const text = pages
                    .sort((a, b) => a.order - b.order)
                    .map((p) => p.content || '')
                    .join('\n\n')
                    .trim();
                setSourceText(text);
            } catch {
                return;
            }
        }
        prefill();
    }, [selectedLessonId]);

    const selectedLessonTitle = useMemo(() => {
        return lessons.find((l) => l.id === selectedLessonId)?.title || 'ACQUIRE';
    }, [lessons, selectedLessonId]);

    const handleGenerate = async () => {
        if (!user) {
            toast.error('Debes iniciar sesión');
            return;
        }
        if (!selectedLessonId) {
            toast.error('Selecciona una lección');
            return;
        }
        if (!sourceText.trim()) {
            toast.error('Pega texto o transcripción');
            return;
        }
        const chapterId = selectedChapterId;
        const volumeId = selectedVolumeId;
        if (!volumeId || !chapterId) {
            toast.error('Selecciona volumen y capítulo');
            return;
        }

        setGenerating(true);
        try {
            const token = await user.getIdToken();
            const res = await fetch('/api/ai/generate-flashcards', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    content: sourceText,
                    lessonId: selectedLessonId,
                    lessonTitle: selectedLessonTitle,
                    volumeId,
                    chapterId,
                    count,
                    target: 'user',
                    sourceUrl: sourceUrl || undefined,
                    aiContext: buildClientAIContext({ appUser, courseId, screenType: 'general' }),
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                toast.error(data?.error || 'No se pudieron generar flashcards');
                return;
            }
            toast.success(`Flashcards generadas: ${data?.count ?? 0}`);
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'Error generando flashcards');
        } finally {
            setGenerating(false);
        }
    };

    const handleExtractCaptions = async () => {
        if (!user) {
            toast.error('Debes iniciar sesión');
            return;
        }
        if (!sourceUrl.trim()) {
            toast.error('Pega la URL de YouTube');
            return;
        }
        setExtractingCaptions(true);
        try {
            const token = await user.getIdToken();
            const res = await fetch('/api/ai/extract-youtube-captions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ url: sourceUrl.trim(), lang: captionsLang.trim() || 'en' }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                toast.error(data?.error || 'No se pudieron extraer captions');
                return;
            }
            setSourceText(String(data?.text || '').trim());
            toast.success('Captions extraídos');
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'Error extrayendo captions');
        } finally {
            setExtractingCaptions(false);
        }
    };

    return (
        <div className="space-y-6 font-mono max-w-4xl mx-auto pb-16">
            <div className="space-y-1">
                <h1 className="text-2xl font-bold text-[#00f3ff] tracking-wider">
                    MODO ACQUIRE
                </h1>
                <p className="text-zinc-500 text-sm">
                    Genera flashcards desde texto o transcripción (video/lectura).
                </p>
            </div>

            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white text-sm">SELECCIONAR CONTEXTO</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {loading ? (
                        <div className="flex items-center gap-2 text-zinc-500">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Cargando...
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="space-y-2">
                                <Label className="text-xs">Volumen</Label>
                                <Select value={selectedVolumeId || 'none'} onValueChange={(v) => {
                                    setSelectedVolumeId(v === 'none' ? '' : v);
                                    setSelectedChapterId('');
                                    setSelectedLessonId('');
                                    setLessons([]);
                                }}>
                                    <SelectTrigger className="font-mono text-xs">
                                        <SelectValue placeholder="Selecciona..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Selecciona volumen</SelectItem>
                                        {courseVolumes.map((v) => (
                                            <SelectItem key={v.id} value={v.id}>
                                                Vol {v.volumeNumber}: {v.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs">Capítulo</Label>
                                <Select
                                    value={selectedChapterId || 'none'}
                                    onValueChange={(v) => {
                                        setSelectedChapterId(v === 'none' ? '' : v);
                                        setSelectedLessonId('');
                                    }}
                                    disabled={!selectedVolumeId}
                                >
                                    <SelectTrigger className="font-mono text-xs">
                                        <SelectValue placeholder="Selecciona..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Selecciona capítulo</SelectItem>
                                        {chapters.map((c) => (
                                            <SelectItem key={c.id} value={c.id}>
                                                Ch {c.chapterNumber}: {c.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs">Lección</Label>
                                <Select
                                    value={selectedLessonId || 'none'}
                                    onValueChange={(v) => setSelectedLessonId(v === 'none' ? '' : v)}
                                    disabled={!selectedChapterId}
                                >
                                    <SelectTrigger className="font-mono text-xs">
                                        <SelectValue placeholder="Selecciona..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Selecciona lección</SelectItem>
                                        {lessons.map((l) => (
                                            <SelectItem key={l.id} value={l.id}>
                                                L{l.lessonNumber}: {l.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white text-sm">FUENTE (TEXTO / TRANSCRIPCIÓN)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label className="text-xs">URL (opcional)</Label>
                        <div className="flex items-center gap-2">
                            <Input
                                value={sourceUrl}
                                onChange={(e) => setSourceUrl(e.target.value)}
                                placeholder="https://youtube.com/..."
                                className="font-mono text-xs"
                            />
                            <Input
                                value={captionsLang}
                                onChange={(e) => setCaptionsLang(e.target.value)}
                                placeholder="en"
                                className="w-16 font-mono text-xs"
                            />
                            <Button
                                variant="outline"
                                onClick={handleExtractCaptions}
                                disabled={extractingCaptions || !sourceUrl.trim()}
                                className="font-mono text-xs"
                            >
                                {extractingCaptions ? (
                                    <>
                                        <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                                        Extracting...
                                    </>
                                ) : (
                                    'Extraer'
                                )}
                            </Button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-xs">Texto o transcripción</Label>
                        <Textarea
                            value={sourceText}
                            onChange={(e) => setSourceText(e.target.value)}
                            placeholder="Pega aquí el texto o la transcripción del video..."
                            className="min-h-[200px] font-mono text-xs"
                        />
                    </div>
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                            <Label className="text-xs">Cantidad</Label>
                            <Input
                                value={String(count)}
                                onChange={(e) => setCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                                className="w-20 font-mono text-xs"
                                inputMode="numeric"
                            />
                        </div>
                        <Button
                            onClick={handleGenerate}
                            disabled={generating || !sourceText.trim() || !selectedLessonId}
                            className="bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/30 hover:bg-[#00f3ff]/30 rounded-lg"
                        >
                            {generating ? (
                                <>
                                    <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                                    Generando...
                                </>
                            ) : (
                                <>
                                    <Zap className="mr-2 h-3 w-3" />
                                    Generar flashcards
                                </>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
