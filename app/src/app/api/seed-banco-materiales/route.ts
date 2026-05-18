import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin-server';
import { FieldValue } from 'firebase-admin/firestore';
import { requireCommander } from '@/lib/api/require-commander';

const COURSE_ID = 'en';

type BankResource = {
    title: string;
    description: string;
    type:
        | 'youtube_video'
        | 'video'
        | 'podcast'
        | 'article'
        | 'book'
        | 'app'
        | 'website'
        | 'tool'
        | 'document'
        | 'course'
        | 'game';
    url: string;
    cefrLevel: 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
    tags: string[];
    isFree: boolean;
    author?: string;
};

function getAcquireActivityType(resourceType: BankResource['type']): string {
    switch (resourceType) {
        case 'youtube_video':
        case 'video':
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

const BANK_RESOURCES: BankResource[] = [
    {
        title: 'BBC 6 Minute English',
        description: 'El estándar de oro. Vocabulario explicado y transcripts.',
        type: 'podcast',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english',
        cefrLevel: 'A2',
        tags: ['listening', 'bbc'],
        isFree: true,
    },
    {
        title: 'VOA Learning English',
        description: 'Velocidad reducida para principiantes.',
        type: 'podcast',
        url: 'https://learningenglish.voanews.com/',
        cefrLevel: 'A1',
        tags: ['listening'],
        isFree: true,
    },
    {
        title: 'Culips ESL Podcast',
        description: 'Conversaciones lentas pero naturales.',
        type: 'podcast',
        url: 'https://www.culips.com/',
        cefrLevel: 'A2',
        tags: ['listening'],
        isFree: false,
    },
    {
        title: 'Listen to English Podcast',
        description: 'Podcasts cortos sobre temas culturales simples.',
        type: 'podcast',
        url: 'https://www.listentoenglishpodcast.com/',
        cefrLevel: 'A2',
        tags: ['listening'],
        isFree: true,
    },
    {
        title: 'Easy English (YouTube)',
        description: 'Street interviews en UK con subtítulos reales.',
        type: 'youtube_video',
        url: 'https://www.youtube.com/@EasyEnglishVideos',
        cefrLevel: 'A2',
        tags: ['youtube', 'uk', 'street-interviews'],
        isFree: true,
    },
    {
        title: "Rachel's English (YouTube)",
        description: 'Pronunciación US y reducción.',
        type: 'youtube_video',
        url: 'https://www.youtube.com/@rachelsenglish',
        cefrLevel: 'A2',
        tags: ['youtube', 'pronunciation', 'us'],
        isFree: true,
    },
    {
        title: 'English with Lucy (YouTube)',
        description: 'Vocabulario y gramática con acento RP muy claro.',
        type: 'youtube_video',
        url: 'https://www.youtube.com/@EnglishwithLucy',
        cefrLevel: 'A2',
        tags: ['youtube', 'uk', 'rp', 'grammar'],
        isFree: true,
    },
    {
        title: 'Peppa Pig (YouTube)',
        description: 'Input A1 repetitivo, útil para shadowing.',
        type: 'youtube_video',
        url: 'https://www.youtube.com/@PeppaPigOfficial',
        cefrLevel: 'A1',
        tags: ['youtube', 'input', 'kids'],
        isFree: true,
    },
    {
        title: 'News in Levels',
        description: 'Noticias simplificadas en 3 niveles.',
        type: 'website',
        url: 'https://www.newsinlevels.com/',
        cefrLevel: 'A2',
        tags: ['reading', 'news'],
        isFree: true,
    },
    {
        title: "Luke's English Podcast",
        description: 'Humor británico y listening largo.',
        type: 'podcast',
        url: 'https://teacherluke.co.uk/',
        cefrLevel: 'B1',
        tags: ['listening', 'uk', 'humor'],
        isFree: true,
    },
    {
        title: 'All Ears English',
        description: 'Conversación americana enfocada en fluidez.',
        type: 'podcast',
        url: 'https://www.allearsenglish.com/',
        cefrLevel: 'B1',
        tags: ['listening', 'us'],
        isFree: true,
    },
    {
        title: 'Espresso English',
        description: 'Lecciones rápidas y prácticas de gramática/lexis.',
        type: 'website',
        url: 'https://www.espressoenglish.net/',
        cefrLevel: 'B1',
        tags: ['grammar'],
        isFree: true,
    },
    {
        title: 'TED Talks',
        description: 'Charlas con ideas complejas y lenguaje claro.',
        type: 'video',
        url: 'https://www.ted.com/talks',
        cefrLevel: 'B2',
        tags: ['speaking', 'listening'],
        isFree: true,
    },
    {
        title: 'Friends',
        description: 'Lenguaje conversacional de relaciones (US).',
        type: 'video',
        url: 'https://www.imdb.com/title/tt0108778/',
        cefrLevel: 'B1',
        tags: ['series', 'us'],
        isFree: false,
    },
    {
        title: 'The Office (US)',
        description: 'Lenguaje de trabajo informal, humor awkward (US).',
        type: 'video',
        url: 'https://www.imdb.com/title/tt0386676/',
        cefrLevel: 'B1',
        tags: ['series', 'us'],
        isFree: false,
    },
    {
        title: 'Modern Family',
        description: 'Variedad de edades y acentos (US).',
        type: 'video',
        url: 'https://www.imdb.com/title/tt1442437/',
        cefrLevel: 'B1',
        tags: ['series', 'us'],
        isFree: false,
    },
    {
        title: 'Black Mirror',
        description: 'Temas densos y acentos británicos variados.',
        type: 'video',
        url: 'https://www.imdb.com/title/tt2085059/',
        cefrLevel: 'B2',
        tags: ['series', 'uk'],
        isFree: false,
    },
    {
        title: 'The Guardian',
        description: 'Artículos y noticias (lectura intermedia-avanzada).',
        type: 'article',
        url: 'https://www.theguardian.com/international',
        cefrLevel: 'B1',
        tags: ['reading', 'news'],
        isFree: true,
    },
    {
        title: 'Wikipedia Simple English',
        description: 'Temas complejos explicados en simple English.',
        type: 'website',
        url: 'https://simple.wikipedia.org/',
        cefrLevel: 'B1',
        tags: ['reading', 'reference'],
        isFree: true,
    },
    {
        title: 'BBC Radio 4: In Our Time',
        description: 'Discusiones profundas con expertos (C2).',
        type: 'podcast',
        url: 'https://www.bbc.co.uk/programmes/b006qykl',
        cefrLevel: 'C2',
        tags: ['listening', 'uk', 'academic'],
        isFree: true,
    },
    {
        title: 'Freakonomics',
        description: 'Economía pop con narrativa excelente.',
        type: 'podcast',
        url: 'https://freakonomics.com/',
        cefrLevel: 'C1',
        tags: ['listening', 'economics'],
        isFree: true,
    },
    {
        title: 'This American Life',
        description: 'Storytelling con acentos variados y mumbling real.',
        type: 'podcast',
        url: 'https://www.thisamericanlife.org/',
        cefrLevel: 'C1',
        tags: ['listening', 'storytelling'],
        isFree: true,
    },
    {
        title: '99% Invisible',
        description: 'Diseño/arquitectura con producción exquisita.',
        type: 'podcast',
        url: 'https://99percentinvisible.org/',
        cefrLevel: 'C1',
        tags: ['listening', 'design'],
        isFree: true,
    },
    {
        title: 'The Daily (NYT)',
        description: 'Noticias diarias de alto nivel.',
        type: 'podcast',
        url: 'https://www.nytimes.com/column/the-daily',
        cefrLevel: 'C1',
        tags: ['listening', 'news'],
        isFree: true,
    },
    {
        title: 'Peaky Blinders',
        description: 'Acento Brummie y slang histórico (UK).',
        type: 'video',
        url: 'https://www.imdb.com/title/tt2442560/',
        cefrLevel: 'C1',
        tags: ['series', 'uk', 'accent'],
        isFree: false,
    },
    {
        title: 'The Wire',
        description: 'Acento Baltimore callejero (AAVE). Dificultad extrema.',
        type: 'video',
        url: 'https://www.imdb.com/title/tt0306414/',
        cefrLevel: 'C2',
        tags: ['series', 'us', 'accent'],
        isFree: false,
    },
    {
        title: 'Sherlock (BBC)',
        description: 'Velocidad alta y register UK (BBC).',
        type: 'video',
        url: 'https://www.imdb.com/title/tt1475582/',
        cefrLevel: 'C1',
        tags: ['series', 'uk', 'speed'],
        isFree: false,
    },
    {
        title: 'QI (UK Panel Show)',
        description: 'Humor británico, ironía y referencias culturales.',
        type: 'video',
        url: 'https://www.imdb.com/title/tt0380136/',
        cefrLevel: 'C2',
        tags: ['uk', 'humor', 'listening'],
        isFree: false,
    },
    {
        title: 'Would I Lie to You? (UK Panel Show)',
        description: 'Ironía, interrupciones y pragmática UK.',
        type: 'video',
        url: 'https://www.imdb.com/title/tt1103437/',
        cefrLevel: 'C2',
        tags: ['uk', 'humor', 'pragmatics'],
        isFree: false,
    },
    {
        title: 'The Economist',
        description: 'Prosa periodística de élite.',
        type: 'article',
        url: 'https://www.economist.com/',
        cefrLevel: 'C1',
        tags: ['reading', 'economics'],
        isFree: false,
    },
    {
        title: 'The New Yorker',
        description: 'Ensayos largos, literarios y complejos.',
        type: 'article',
        url: 'https://www.newyorker.com/',
        cefrLevel: 'C1',
        tags: ['reading', 'longform'],
        isFree: false,
    },
    {
        title: 'Google Scholar',
        description: 'Búsqueda de papers académicos por campo.',
        type: 'tool',
        url: 'https://scholar.google.com/',
        cefrLevel: 'C1',
        tags: ['research', 'writing'],
        isFree: true,
    },
    {
        title: 'Anki',
        description: 'SRS para vocabulario, chunks y collocations.',
        type: 'tool',
        url: 'https://apps.ankiweb.net/',
        cefrLevel: 'A0',
        tags: ['srs', 'tool'],
        isFree: true,
    },
    {
        title: 'Language Reactor',
        description: 'Subtítulos dobles y control de velocidad en YouTube/Netflix.',
        type: 'tool',
        url: 'https://www.languagereactor.com/',
        cefrLevel: 'A1',
        tags: ['tool', 'input'],
        isFree: true,
    },
    {
        title: 'ELSA Speak',
        description: 'Feedback de pronunciación por IA.',
        type: 'app',
        url: 'https://elsaspeak.com/',
        cefrLevel: 'A1',
        tags: ['pronunciation', 'app'],
        isFree: false,
    },
    {
        title: 'Grammarly',
        description: 'Soporte de estilo y corrección para writing.',
        type: 'tool',
        url: 'https://www.grammarly.com/',
        cefrLevel: 'B1',
        tags: ['writing', 'tool'],
        isFree: true,
    },
    {
        title: 'Hemingway Editor',
        description: 'Claridad y concisión (legibilidad).',
        type: 'tool',
        url: 'https://hemingwayapp.com/',
        cefrLevel: 'B1',
        tags: ['writing', 'tool'],
        isFree: true,
    },
    {
        title: 'YouGlish',
        description: 'Búsqueda de pronunciación por contexto en YouTube.',
        type: 'website',
        url: 'https://youglish.com/',
        cefrLevel: 'A2',
        tags: ['pronunciation', 'tool'],
        isFree: true,
    },
];

export async function POST(req: NextRequest) {
    try {
        const seedKey = req.headers.get('x-seed-key');
        const seedKeyOk = !!seedKey && seedKey === process.env.SEED_SECRET_KEY;
        if (!seedKeyOk) {
            const denied = await requireCommander(req);
            if (denied) return denied;
        }

        const db = adminDb();
        const force = req.nextUrl.searchParams.get('force') === '1';

        const now = FieldValue.serverTimestamp();

        const inserted: string[] = [];
        const updated: string[] = [];
        const skipped: string[] = [];

        const orderByLevel: Record<string, number> = {};

        for (const resource of BANK_RESOURCES) {
            orderByLevel[resource.cefrLevel] = (orderByLevel[resource.cefrLevel] ?? 0) + 1;
            const order = orderByLevel[resource.cefrLevel] - 1;

            const existingSnap = await db
                .collection('resources')
                .where('courseId', '==', COURSE_ID)
                .where('url', '==', resource.url)
                .limit(1)
                .get();

            const payload = {
                title: resource.title,
                description: resource.description,
                type: resource.type,
                url: resource.url,
                author: resource.author ?? null,
                cefrLevel: resource.cefrLevel,
                tags: resource.tags,
                isFree: resource.isFree,
                isPremium: !resource.isFree,
                status: 'published',
                order,
                courseId: COURSE_ID,
                sessionMode: 'ACQUIRE',
                acquireActivityType: getAcquireActivityType(resource.type),
                isDeleted: false,
                updatedAt: now,
            };

            if (existingSnap.empty) {
                const ref = await db.collection('resources').add({
                    ...payload,
                    createdAt: now,
                    createdBy: 'system-seed',
                });
                inserted.push(ref.id);
                continue;
            }

            const existing = existingSnap.docs[0]!;
            if (!force) {
                skipped.push(existing.id);
                continue;
            }

            await db.collection('resources').doc(existing.id).set(payload, { merge: true });
            updated.push(existing.id);
        }

        return NextResponse.json({
            success: true,
            message: 'BANCO DE MATERIALES seeded successfully!',
            counts: {
                total: BANK_RESOURCES.length,
                inserted: inserted.length,
                updated: updated.length,
                skipped: skipped.length,
            },
            ids: { inserted, updated, skipped },
        });
    } catch (error) {
        console.error('Seed error:', error);
        const details = error instanceof Error ? error.message : String(error);
        const hint =
            /FIRESTORE_API|firestore\.googleapis\.com|Cloud Firestore API has not been used|PERMISSION_DENIED|application default/i.test(details)
                ? 'Configura credenciales de firebase-admin (FIREBASE_SERVICE_ACCOUNT_JSON o FIREBASE_SERVICE_ACCOUNT_BASE64) para el proyecto de Firebase y vuelve a intentar.'
                : undefined;
        return NextResponse.json({ error: 'Failed to seed data', details, hint }, { status: 500 });
    }
}

