// ============================================
// ADMIN SEED PAGE - Volume 0 Resources
// Add external resources from VOLUMEN 0
// ============================================

'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/firebase/config';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { useAuth } from '@/lib/firebase/auth';
import { Loader2, CheckCircle, XCircle, ExternalLink, Youtube, Headphones, Book, Wrench } from 'lucide-react';
import Link from 'next/link';

// ============================================
// RESOURCES DATA FROM VOLUMEN 0
// ============================================

const COURSE_ID = 'en';
const VOLUME_ID = 'vol-0';

interface ResourceInput {
    title: string;
    description: string;
    type: 'youtube_video' | 'podcast' | 'website' | 'book' | 'tool' | 'article';
    url: string;
    author?: string;
    duration?: string;
    cefrLevel?: 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
    tags: string[];
    isFree: boolean;
    chapterId?: string;
}

const resourcesData: ResourceInput[] = [
    // Cap 0.4.1 - A0-A1 Resources
    {
        title: 'BBC Learning English',
        description: 'Canal oficial de la BBC para aprender inglés con contenido de calidad para principiantes.',
        type: 'youtube_video',
        url: 'https://www.youtube.com/@bbclearningenglish',
        author: 'BBC',
        cefrLevel: 'A1',
        tags: ['youtube', 'principiante', 'británico'],
        isFree: true,
        chapterId: 'ch-0-4',
    },
    {
        title: "Rachel's English",
        description: 'Pronunciación americana detallada con explicaciones de IPA y técnicas de reducción.',
        type: 'youtube_video',
        url: 'https://www.youtube.com/@rachelsenglish',
        author: "Rachel's English",
        cefrLevel: 'A1',
        tags: ['youtube', 'pronunciación', 'americano'],
        isFree: true,
        chapterId: 'ch-0-4',
    },
    {
        title: 'BBC 6 Minute English',
        description: 'Podcast corto de 6 minutos sobre temas variados. Ideal para práctica diaria.',
        type: 'podcast',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english',
        author: 'BBC',
        duration: '6 min',
        cefrLevel: 'A2',
        tags: ['podcast', 'principiante', 'listening'],
        isFree: true,
        chapterId: 'ch-0-4',
    },
    {
        title: 'VOA Learning English',
        description: 'Noticias en inglés lento y claro. Excelente para comprensión auditiva de principiantes.',
        type: 'podcast',
        url: 'https://learningenglish.voanews.com/',
        author: 'Voice of America',
        cefrLevel: 'A1',
        tags: ['podcast', 'noticias', 'inglés lento'],
        isFree: true,
        chapterId: 'ch-0-4',
    },

    // Cap 0.4.2 - A2-B1 Resources
    {
        title: 'English with Lucy',
        description: 'Canal popular con lecciones claras de gramática, vocabulario y pronunciación británica.',
        type: 'youtube_video',
        url: 'https://www.youtube.com/@EnglishwithLucy',
        author: 'Lucy Bella Earl',
        cefrLevel: 'A2',
        tags: ['youtube', 'gramática', 'británico'],
        isFree: true,
        chapterId: 'ch-0-4',
    },
    {
        title: 'Learn English with TV Series',
        description: 'Aprende inglés real de series populares con explicaciones de vocabulario y expresiones.',
        type: 'youtube_video',
        url: 'https://www.youtube.com/@LearnEnglishWithTVSeries',
        cefrLevel: 'B1',
        tags: ['youtube', 'series', 'vocabulario'],
        isFree: true,
        chapterId: 'ch-0-4',
    },
    {
        title: "Luke's English Podcast",
        description: 'Podcast de larga duración para inmersión. Humor británico y contenido variado.',
        type: 'podcast',
        url: 'https://www.lukesenglishpodcast.com/',
        author: 'Luke Thompson',
        cefrLevel: 'B1',
        tags: ['podcast', 'británico', 'inmersión'],
        isFree: true,
        chapterId: 'ch-0-4',
    },
    {
        title: 'All Ears English',
        description: 'Podcast conversacional entre dos hablantes nativas. Inglés natural y expresiones reales.',
        type: 'podcast',
        url: 'https://www.allearsenglish.com/',
        cefrLevel: 'B1',
        tags: ['podcast', 'conversación', 'americano'],
        isFree: true,
        chapterId: 'ch-0-4',
    },
    {
        title: 'Language Reactor',
        description: 'Extensión de Chrome para aprender con Netflix y YouTube. Subtítulos duales y diccionario integrado.',
        type: 'tool',
        url: 'https://www.languagereactor.com/',
        cefrLevel: 'A2',
        tags: ['herramienta', 'extensión', 'subtítulos'],
        isFree: true,
        chapterId: 'ch-0-4',
    },
    {
        title: 'YouGlish',
        description: 'Busca la pronunciación de cualquier palabra en videos reales de YouTube.',
        type: 'tool',
        url: 'https://youglish.com/',
        cefrLevel: 'A2',
        tags: ['herramienta', 'pronunciación', 'youtube'],
        isFree: true,
        chapterId: 'ch-0-4',
    },

    // Cap 0.4.4 - C1-C2 Resources
    {
        title: 'TED Talks',
        description: 'Charlas de expertos sobre todo tipo de temas. Excelente para vocabulario académico.',
        type: 'website',
        url: 'https://www.ted.com/talks',
        cefrLevel: 'B2',
        tags: ['charlas', 'académico', 'avanzado'],
        isFree: true,
        chapterId: 'ch-0-4',
    },
    {
        title: '99% Invisible',
        description: 'Podcast sobre diseño y arquitectura. Nivel nativo con vocabulario técnico.',
        type: 'podcast',
        url: 'https://99percentinvisible.org/',
        author: 'Roman Mars',
        cefrLevel: 'C1',
        tags: ['podcast', 'diseño', 'nativo'],
        isFree: true,
        chapterId: 'ch-0-4',
    },
    {
        title: 'Freakonomics Radio',
        description: 'Podcast de economía y comportamiento humano. Excelente para comprensión avanzada.',
        type: 'podcast',
        url: 'https://freakonomics.com/',
        cefrLevel: 'C1',
        tags: ['podcast', 'economía', 'nativo'],
        isFree: true,
        chapterId: 'ch-0-4',
    },
    {
        title: 'In Our Time',
        description: 'Podcast de BBC Radio 4 sobre historia, ciencia y filosofía. Nivel académico.',
        type: 'podcast',
        url: 'https://www.bbc.co.uk/programmes/b006qykl',
        author: 'Melvyn Bragg',
        cefrLevel: 'C2',
        tags: ['podcast', 'académico', 'BBC'],
        isFree: true,
        chapterId: 'ch-0-4',
    },
    {
        title: 'Grammarly',
        description: 'Herramienta de corrección gramatical para escritura. Útil para retroalimentación inmediata.',
        type: 'tool',
        url: 'https://www.grammarly.com/',
        cefrLevel: 'B2',
        tags: ['herramienta', 'escritura', 'gramática'],
        isFree: false,
        chapterId: 'ch-0-4',
    },
    {
        title: 'Hemingway Editor',
        description: 'Editor que analiza claridad y legibilidad de tu escritura en inglés.',
        type: 'tool',
        url: 'https://hemingwayapp.com/',
        cefrLevel: 'B2',
        tags: ['herramienta', 'escritura', 'claridad'],
        isFree: true,
        chapterId: 'ch-0-4',
    },

    // Science/Research Links (Apéndice A)
    {
        title: 'FSRS Algorithm Wiki',
        description: 'Documentación del algoritmo FSRS para Anki. Sistema de repetición espaciada optimizado.',
        type: 'article',
        url: 'https://github.com/open-spaced-repetition/fsrs4anki/wiki/abc-of-fsrs',
        tags: ['SRS', 'investigación', 'algoritmo'],
        isFree: true,
        chapterId: 'ch-0-1',
    },
    {
        title: 'Distributed Practice Meta-Analysis',
        description: 'Estudio científico sobre la efectividad del aprendizaje espaciado (Cepeda et al., 2006).',
        type: 'article',
        url: 'https://pubmed.ncbi.nlm.nih.gov/16719566/',
        author: 'Cepeda et al.',
        tags: ['investigación', 'espaciado', 'memoria'],
        isFree: true,
        chapterId: 'ch-0-1',
    },
    {
        title: 'Retrieval Practice Research',
        description: 'Investigación sobre el testing effect y práctica de recuperación.',
        type: 'article',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3983480/',
        tags: ['investigación', 'active recall', 'memoria'],
        isFree: true,
        chapterId: 'ch-0-1',
    },
    {
        title: 'Huberman Lab NSDR',
        description: 'Protocolos de NSDR/Yoga Nidra para recuperación y consolidación de memoria.',
        type: 'website',
        url: 'https://www.hubermanlab.com/nsdr',
        author: 'Andrew Huberman',
        tags: ['NSDR', 'recuperación', 'sueño'],
        isFree: true,
        chapterId: 'ch-0-1',
    },
];

export default function SeedResourcesPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string; count?: number } | null>(null);
    const [logs, setLogs] = useState<string[]>([]);

    const addLog = (msg: string) => {
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    const runSeed = async () => {
        if (!user) {
            setResult({ success: false, message: 'User not authenticated' });
            return;
        }

        setLoading(true);
        setResult(null);
        setLogs([]);

        try {
            const now = Timestamp.now();
            const resourcesCollection = collection(db, 'resources');

            addLog('📚 Inserting Resources for VOLUMEN 0...');

            let count = 0;
            for (const res of resourcesData) {
                const resourceData = {
                    ...res,
                    volumeId: VOLUME_ID,
                    courseId: COURSE_ID,
                    sessionMode: 'ACQUIRE',
                    acquireActivityType: getActivityType(res.type),
                    status: 'published',
                    order: count,
                    isDeleted: false,
                    createdAt: now,
                    updatedAt: now,
                    createdBy: user.uid,
                };

                await addDoc(resourcesCollection, resourceData);
                addLog(`  ✓ ${res.title}`);
                count++;
            }

            addLog('');
            addLog(`✅ ${count} resources inserted!`);
            setResult({
                success: true,
                message: `${count} resources seeded successfully!`,
                count,
            });

        } catch (error) {
            console.error('Seed error:', error);
            addLog(`❌ Error: ${error}`);
            setResult({ success: false, message: String(error) });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto font-mono">
            <div className="mb-8">
                <Link href="/admin" className="text-zinc-400 hover:text-white text-sm">
                    ← Back to Admin
                </Link>
                <h1 className="text-2xl font-bold text-white mt-4 flex items-center gap-2">
                    <ExternalLink className="w-6 h-6 text-[#00f3ff]" />
                    Seed VOLUMEN 0 Resources
                </h1>
                <p className="text-zinc-400 text-sm mt-2">
                    Insert external resources (YouTube, Podcasts, Tools, Articles)
                </p>
            </div>

            <Card className="bg-zinc-900 border-zinc-800 mb-6">
                <CardHeader>
                    <CardTitle className="text-white">Resources Preview</CardTitle>
                </CardHeader>
                <CardContent className="text-zinc-400 text-sm space-y-3">
                    <div className="flex items-center gap-2">
                        <Youtube className="w-4 h-4 text-red-500" />
                        <span>YouTube Channels: BBC Learning English, Rachel's English, English with Lucy, etc.</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Headphones className="w-4 h-4 text-purple-500" />
                        <span>Podcasts: 6 Minute English, Luke's English, All Ears, 99% Invisible, etc.</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Wrench className="w-4 h-4 text-yellow-500" />
                        <span>Tools: Language Reactor, YouGlish, Grammarly, Hemingway Editor</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Book className="w-4 h-4 text-green-500" />
                        <span>Research: FSRS, Distributed Practice, Retrieval Practice, Huberman NSDR</span>
                    </div>
                    <p className="mt-4 text-white font-medium">Total: {resourcesData.length} resources</p>
                </CardContent>
            </Card>

            <Button
                onClick={runSeed}
                disabled={loading || !user}
                className="w-full bg-[#00f3ff] hover:bg-[#00d4e0] text-black py-6 text-lg"
            >
                {loading ? (
                    <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Seeding Resources...
                    </>
                ) : (
                    <>
                        <ExternalLink className="w-5 h-5 mr-2" />
                        Seed {resourcesData.length} Resources
                    </>
                )}
            </Button>

            {result && (
                <Card className={`mt-6 ${result.success ? 'border-green-500' : 'border-red-500'} bg-zinc-900`}>
                    <CardContent className="p-4 flex items-center gap-3">
                        {result.success ? (
                            <CheckCircle className="w-6 h-6 text-green-500" />
                        ) : (
                            <XCircle className="w-6 h-6 text-red-500" />
                        )}
                        <div>
                            <p className="text-white font-medium">{result.message}</p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {logs.length > 0 && (
                <Card className="mt-6 bg-black border-zinc-800">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-zinc-400 text-sm">Console Output</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <pre className="text-xs text-green-400 max-h-96 overflow-y-auto">
                            {logs.join('\n')}
                        </pre>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

function getActivityType(resourceType: string): string {
    switch (resourceType) {
        case 'youtube_video':
            return 'video_library';
        case 'podcast':
            return 'listening';
        case 'article':
        case 'website':
            return 'reading';
        case 'book':
            return 'reading';
        default:
            return 'text_resources';
    }
}
