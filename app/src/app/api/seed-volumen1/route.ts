import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin-server';
import { FieldValue } from 'firebase-admin/firestore';
import { requireCommander } from '@/lib/api/require-commander';
import { COURSE_ID, getVolumeData, CHAPTERS, LESSONS } from '@/app/admin/seed/volume-1/data';
import { SRS_CARDS, DRILLS, QUIZZES, RESOURCES } from '@/app/admin/seed/volume-1/supplementary';
 
const DEFAULT_VOLUME_ID = 'vol-1';
const SEEDED_BY = 'system-seed';
 
function getAcquireActivityType(resourceType: string): string {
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
 
function normalizeResourceType(resourceType: string): string {
    if (resourceType === 'youtube_channel') return 'website';
    return resourceType;
}
 
function normalizeErrorCategory(category: string): string {
    switch (category) {
        case 'articles':
        case 'prepositions':
        case 'tense':
        case 'word_order':
        case 'collocation':
        case 'pronunciation':
        case 'register':
        case 'cohesion':
        case 'other':
            return category;
        default:
            return 'other';
    }
}
 
function deriveSessionModeFromDrillType(drillType: string): 'ACQUIRE' | 'FORGE' | 'PERFORM' {
    if (drillType === 'speaking') return 'PERFORM';
    if (['dictation', 'shadowing', 'matching', 'true_false'].includes(drillType)) return 'ACQUIRE';
    return 'FORGE';
}
 
function deriveForgeActivityType(drillType: string): string | undefined {
    const map: Record<string, string | undefined> = {
        speed_drill: 'speed_drill',
        pattern_drill: 'pattern_drill',
        substitution_drill: 'substitution_drill',
        transformation_drill: 'transformation_drill',
        backward_buildup: 'backward_buildup',
        expansion_drill: 'expansion_drill',
        chain_drill: 'chain_drill',
        minimal_pairs: 'minimal_pairs',
        fill_gap: 'fill_gap',
        translation: 'translation',
        error_correction: 'error_correction',
        ordering: 'ordering',
        multiple_choice: 'multiple_choice',
        free_response: 'free_response',
        srs_review: 'srs_review',
        dictation: undefined,
        shadowing: undefined,
        matching: undefined,
        true_false: undefined,
        speaking: undefined,
    };
    return map[drillType];
}
 
function toDrillItems(exercises: any[], drillId: string): any[] {
    return (exercises ?? []).map((ex, idx) => ({
        id: `${drillId}-item-${idx + 1}`,
        prompt: ex.prompt,
        correctAnswer: ex.correctAnswer,
        alternatives: ex.alternatives,
        explanation: ex.explanation,
        promptAudioUrl: ex.promptAudioUrl,
        audioUrl: ex.audioUrl,
        imageUrl: ex.imageUrl,
        videoUrl: ex.videoUrl,
        contextText: ex.contextText,
        contextAudioUrl: ex.contextAudioUrl,
        contextVideoUrl: ex.contextVideoUrl,
        youtubeUrl: ex.youtubeUrl,
        orderingItems: ex.orderingItems,
        matchingPairs: ex.matchingPairs,
        transformationType: ex.transformationType,
        expansionElement: ex.expansionElement,
        substitutionCue: ex.substitutionCue,
        timeLimit: ex.timeLimit,
    }));
}
 
function toQuizQuestions(questions: any[], quizId: string): any[] {
    return (questions ?? []).map((q, idx) => {
        const rawOptions = Array.isArray(q.options) ? q.options : [];
        const optionTexts = rawOptions
            .map((o: any) => o?.text)
            .filter((t: unknown): t is string => typeof t === 'string');
 
        const correct = rawOptions
            .filter((o: any) => !!o?.isCorrect)
            .map((o: any) => o?.text)
            .filter((t: unknown): t is string => typeof t === 'string');
 
        const type = q.type || 'multiple_choice';
 
        return {
            id: `${quizId}-q-${idx + 1}`,
            type,
            question: q.question ?? q.text ?? '',
            options: optionTexts.length > 0 ? optionTexts : undefined,
            correctAnswer: type === 'multiple_select' ? correct : (correct[0] ?? ''),
            explanation: q.explanation,
            points: typeof q.points === 'number' ? q.points : 1,
            timeLimit: typeof q.timeLimit === 'number' ? q.timeLimit : undefined,
            category: normalizeErrorCategory(q.category ?? 'other'),
            difficulty: (q.difficulty as 1 | 2 | 3 | 4 | 5) ?? 2,
            matchingPairs: q.matchingPairs,
            orderingItems: q.orderingItems,
            sliderMin: q.sliderMin,
            sliderMax: q.sliderMax,
            sliderStep: q.sliderStep,
            sliderCorrectValue: q.sliderCorrectValue,
            sliderTolerance: q.sliderTolerance,
            categories: q.categories,
            categoryItems: q.categoryItems,
            hotspotImageUrl: q.hotspotImageUrl,
            hotspotCoordinates: q.hotspotCoordinates,
            isPoll: q.isPoll,
        };
    });
}
 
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
 
        const warnings: string[] = [];
 
        let existingVolumeDocId: string | null = null;
 
        const existingByCourse = await db
            .collection('volumes')
            .where('courseId', '==', COURSE_ID)
            .where('volumeNumber', '==', 1)
            .limit(1)
            .get();
 
        if (!existingByCourse.empty) {
            existingVolumeDocId = existingByCourse.docs[0]!.id;
        } else {
            const fallbackByNumber = await db
                .collection('volumes')
                .where('volumeNumber', '==', 1)
                .limit(2)
                .get();
 
            if (fallbackByNumber.size === 1) {
                existingVolumeDocId = fallbackByNumber.docs[0]!.id;
                warnings.push('Se encontró un Volumen 1 sin courseId; usando ese docId para evitar duplicados.');
            } else if (fallbackByNumber.size > 1) {
                return NextResponse.json(
                    {
                        error: 'Ambiguous existing volume',
                        details: 'Hay múltiples documentos con volumeNumber=1 sin courseId consistente. Limpia duplicados o ejecuta la herramienta de fix/migration antes de reseed.',
                    },
                    { status: 409 }
                );
            }
        }
 
        const volumeDocId = existingVolumeDocId ?? DEFAULT_VOLUME_ID;
 
        if (existingVolumeDocId && existingVolumeDocId !== DEFAULT_VOLUME_ID) {
            warnings.push(`El Volumen 1 existente usa docId=${existingVolumeDocId}; el seed se aplicará sobre ese ID para evitar crear otro volumen.`);
        }
 
        if (existingVolumeDocId && !force) {
            return NextResponse.json({
                success: true,
                message: 'VOLUMEN I ya estaba sembrado (usa ?force=1 para reseed).',
                volumeId: volumeDocId,
                skipped: true,
                warnings: warnings.length > 0 ? warnings : undefined,
            });
        }
 
        const now = FieldValue.serverTimestamp();
        const batch = db.batch();
        const ids = {
            volume: volumeDocId,
            chapters: [] as string[],
            lessons: [] as string[],
            srsCards: [] as string[],
            drills: [] as string[],
            quizzes: [] as string[],
            resources: [] as string[],
        };
 
        const volumeBase = getVolumeData(undefined as any);
        batch.set(
            db.collection('volumes').doc(volumeDocId),
            {
                ...volumeBase,
                id: volumeDocId,
                createdAt: now,
                updatedAt: now,
                createdBy: SEEDED_BY,
                isDeleted: false,
            },
            { merge: true }
        );
 
        for (const ch of CHAPTERS) {
            ids.chapters.push(ch.id);
            batch.set(
                db.collection('chapters').doc(ch.id),
                {
                    ...ch,
                    volumeId: volumeDocId,
                    courseId: COURSE_ID,
                    content: '',
                    contentMode: 'markdown',
                    objectives: [ch.description],
                    estimatedMinutes: 30,
                    status: 'published',
                    createdAt: now,
                    updatedAt: now,
                    createdBy: SEEDED_BY,
                    isDeleted: false,
                },
                { merge: true }
            );
        }
 
        for (const les of LESSONS) {
            ids.lessons.push(les.id);
            batch.set(
                db.collection('lessons').doc(les.id),
                {
                    ...les,
                    volumeId: volumeDocId,
                    courseId: COURSE_ID,
                    contentMode: 'markdown',
                    objectives: [les.description],
                    status: 'published',
                    resources: [],
                    drills: [],
                    quizzes: [],
                    createdAt: now,
                    updatedAt: now,
                    createdBy: SEEDED_BY,
                    isDeleted: false,
                },
                { merge: true }
            );
        }
 
        for (let i = 0; i < SRS_CARDS.length; i++) {
            const card = SRS_CARDS[i]!;
            const cardId = `srs-1-${i + 1}`;
            ids.srsCards.push(cardId);
 
            batch.set(
                db.collection('srs_cards_global').doc(cardId),
                {
                    userId: null,
                    front: card.front,
                    back: card.back,
                    tags: [String(card.category ?? 'other')],
                    volumeId: volumeDocId,
                    courseId: COURSE_ID,
                    chapterId: null,
                    difficulty: 2,
                    nextReview: now,
                    interval: 0,
                    easeFactor: 2.5,
                    repetitions: 0,
                    lapses: 0,
                    state: 'new',
                    status: 'published',
                    createdAt: now,
                    updatedAt: now,
                    createdBy: SEEDED_BY,
                    isDeleted: false,
                },
                { merge: true }
            );
        }
 
        for (let i = 0; i < DRILLS.length; i++) {
            const raw = DRILLS[i] as any;
            const id = raw.id;
            ids.drills.push(id);
 
            const drillType =
                raw.type === 'free_response' && raw.targetCategory === 'speaking'
                    ? 'speaking'
                    : raw.type;
 
            const sessionMode = deriveSessionModeFromDrillType(drillType);
            const activityType = sessionMode === 'FORGE' ? deriveForgeActivityType(drillType) : undefined;
 
            batch.set(
                db.collection('drills').doc(id),
                {
                    id,
                    volumeId: volumeDocId,
                    chapterId: raw.chapterId ?? null,
                    lessonId: raw.lessonId ?? null,
                    courseId: COURSE_ID,
                    sessionMode,
                    activityType,
                    type: drillType,
                    title: raw.title,
                    instructions: raw.instructions,
                    difficulty: raw.difficulty,
                    targetCategory: normalizeErrorCategory(raw.targetCategory),
                    items: toDrillItems(raw.exercises, id),
                    timeLimit: raw.timeLimit,
                    repetitionsRequired: raw.repetitionsRequired ?? 1,
                    status: 'published',
                    order: i,
                    createdAt: now,
                    updatedAt: now,
                    createdBy: SEEDED_BY,
                    isDeleted: false,
                },
                { merge: true }
            );
        }
 
        for (let i = 0; i < QUIZZES.length; i++) {
            const raw = QUIZZES[i] as any;
            const id = raw.id;
            ids.quizzes.push(id);
 
            batch.set(
                db.collection('quizzes').doc(id),
                {
                    id,
                    volumeId: volumeDocId,
                    chapterId: raw.chapterId ?? null,
                    lessonId: raw.lessonId ?? null,
                    courseId: COURSE_ID,
                    sessionMode: 'ACQUIRE',
                    title: raw.title,
                    description: raw.description,
                    type: raw.type,
                    questions: toQuizQuestions(raw.questions, id),
                    timeLimit: raw.timeLimit,
                    defaultQuestionTime: raw.defaultQuestionTime,
                    passingScore: raw.passingScore ?? 70,
                    shuffleQuestions: true,
                    shuffleOptions: true,
                    showFeedback: true,
                    showLeaderboard: raw.showLeaderboard ?? false,
                    streakBonusEnabled: raw.streakBonusEnabled ?? false,
                    speedBonusEnabled: raw.speedBonusEnabled ?? false,
                    liveMode: raw.liveMode ?? false,
                    maxAttempts: raw.maxAttempts,
                    status: 'published',
                    order: i,
                    isAIGenerated: false,
                    createdAt: now,
                    updatedAt: now,
                    createdBy: SEEDED_BY,
                    isDeleted: false,
                },
                { merge: true }
            );
        }
 
        for (let i = 0; i < RESOURCES.length; i++) {
            const raw = RESOURCES[i] as any;
            const id = raw.id;
            ids.resources.push(id);
 
            const type = normalizeResourceType(raw.type);
            const acquireActivityType = getAcquireActivityType(type);
 
            batch.set(
                db.collection('resources').doc(id),
                {
                    id,
                    title: raw.title,
                    description: raw.description,
                    type,
                    url: raw.url,
                    thumbnailUrl: raw.thumbnailUrl ?? null,
                    author: raw.author ?? null,
                    duration: raw.duration ?? null,
                    cefrLevel: raw.cefrLevel ?? null,
                    volumeId: volumeDocId,
                    chapterId: raw.chapterId ?? null,
                    lessonId: raw.lessonId ?? null,
                    courseId: COURSE_ID,
                    sessionMode: 'ACQUIRE',
                    acquireActivityType,
                    tags: raw.tags ?? [],
                    isFree: !!raw.isFree,
                    isPremium: raw.isPremium ?? !raw.isFree,
                    status: 'published',
                    order: typeof raw.order === 'number' ? raw.order : i,
                    createdAt: now,
                    updatedAt: now,
                    createdBy: SEEDED_BY,
                    isDeleted: false,
                },
                { merge: true }
            );
        }
 
        await batch.commit();
 
        return NextResponse.json({
            success: true,
            message: 'VOLUMEN I (A0→A1 BOOTCAMP) seeded successfully!',
            warnings: warnings.length > 0 ? warnings : undefined,
            counts: {
                volumes: 1,
                chapters: ids.chapters.length,
                lessons: ids.lessons.length,
                srsCards: ids.srsCards.length,
                drills: ids.drills.length,
                quizzes: ids.quizzes.length,
                resources: ids.resources.length,
            },
            ids,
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
