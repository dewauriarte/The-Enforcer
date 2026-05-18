/**
 * AI Settings & Admin Stats/Analytics
 */

import {
    collection,
    doc,
    getDoc,
    getDocs,
    updateDoc,
    query,
    where,
    orderBy,
    limit,
    QueryConstraint,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config';
import { convertTimestamps, removeUndefined } from './_utils';
import { logAdminActivity } from './activity-log';
import { volumesCollection, getVolumes } from './volumes';
import { chaptersCollection, getChapters } from './chapters';
import { lessonsCollection, getLessons } from './lessons';
import { drillsCollection, getDrills } from './drills';
import { quizzesCollection, getQuizzes } from './quizzes';
import { mediaCollection } from './media';
import { resourcesCollection } from './resources';
import { usersCollection } from './users';
import type { AISettings, AIMonthlyMetrics, AIRequestLog, ContentStatus, Volume, Chapter, Lesson, Drill, Quiz } from '@/types';
import {
    DEFAULT_FALLBACK_MODEL,
    DEFAULT_PRIMARY_MODEL,
    DEFAULT_REASONING_MODE,
    normalizeGeminiModelId,
    normalizeReasoningMode,
} from '@/lib/ai/models';

// ============================================
// AI SETTINGS
// ============================================

const DEFAULT_AI_SETTINGS: Omit<AISettings, 'id'> = {
    apiKey: '',
    selectedModel: DEFAULT_PRIMARY_MODEL,
    fallbackModel: DEFAULT_FALLBACK_MODEL,
    reasoningMode: DEFAULT_REASONING_MODE,
    temperature: 0.7,
    topP: 0.8,
    topK: 40,
    maxOutputTokens: 1024,
    isConfigured: false,
    updatedAt: new Date(),
    updatedBy: '',
};

export async function getAISettings(): Promise<AISettings> {
    const docRef = doc(db, 'settings', 'ai');
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
        return {
            id: 'ai',
            ...DEFAULT_AI_SETTINGS,
        };
    }

    const data = convertTimestamps(docSnap.data()) as Partial<AISettings>;
    const selectedModel = normalizeGeminiModelId(data.selectedModel, DEFAULT_PRIMARY_MODEL);
    const fallbackModel = normalizeGeminiModelId(data.fallbackModel, DEFAULT_FALLBACK_MODEL);

    return {
        ...DEFAULT_AI_SETTINGS,
        ...data,
        id: docSnap.id,
        selectedModel,
        fallbackModel,
        reasoningMode: normalizeReasoningMode(data.reasoningMode),
    } as AISettings;
}

export async function updateAISettings(
    data: Partial<Omit<AISettings, 'id' | 'updatedAt'>>,
    userId: string
): Promise<void> {
    const docRef = doc(db, 'settings', 'ai');
    const docSnap = await getDoc(docRef);

    const normalizedData = {
        ...data,
        ...(data.selectedModel
            ? { selectedModel: normalizeGeminiModelId(data.selectedModel, DEFAULT_PRIMARY_MODEL) }
            : {}),
        ...(data.fallbackModel
            ? { fallbackModel: normalizeGeminiModelId(data.fallbackModel, DEFAULT_FALLBACK_MODEL) }
            : {}),
        ...(data.reasoningMode ? { reasoningMode: normalizeReasoningMode(data.reasoningMode) } : {}),
    };

    const settingsData = removeUndefined({
        ...normalizedData,
        updatedAt: serverTimestamp(),
        updatedBy: userId,
    });

    if (!docSnap.exists()) {
        await updateDoc(docRef, {
            ...DEFAULT_AI_SETTINGS,
            ...settingsData,
        }).catch(async () => {
            const { setDoc } = await import('firebase/firestore');
            await setDoc(docRef, {
                ...DEFAULT_AI_SETTINGS,
                ...settingsData,
            });
        });
    } else {
        await updateDoc(docRef, settingsData);
    }

    logAdminActivity(
        userId,
        'update',
        'settings',
        'ai',
        'AI Settings',
        undefined
    ).catch(console.error);
}

export function obfuscateApiKey(key: string): string {
    if (!key || key.length < 8) return '••••••••';
    return key.substring(0, 4) + '••••••••' + key.substring(key.length - 4);
}

export async function getAIMonthlyMetrics(options?: {
    courseId?: string;
    month?: string;
    limitCount?: number;
}): Promise<AIMonthlyMetrics[]> {
    const constraints: QueryConstraint[] = [orderBy('month', 'desc'), limit(options?.limitCount ?? 12)];

    if (options?.courseId) {
        constraints.unshift(where('courseId', '==', options.courseId));
    }
    if (options?.month) {
        constraints.unshift(where('month', '==', options.month));
    }

    const q = query(collection(db, 'ai_metrics_monthly'), ...constraints);
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(convertTimestamps(docSnap.data()) as Omit<AIMonthlyMetrics, 'id'>),
    })) as AIMonthlyMetrics[];
}

export async function getAIRequestLogs(options?: {
    courseId?: string;
    status?: 'success' | 'error';
    limitCount?: number;
}): Promise<AIRequestLog[]> {
    const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc'), limit(options?.limitCount ?? 20)];

    if (options?.courseId) {
        constraints.unshift(where('courseId', '==', options.courseId));
    }
    if (options?.status) {
        constraints.unshift(where('status', '==', options.status));
    }

    const q = query(collection(db, 'ai_request_logs'), ...constraints);
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(convertTimestamps(docSnap.data()) as Omit<AIRequestLog, 'id'>),
    })) as AIRequestLog[];
}

// ============================================
// ADMIN STATS & DASHBOARD
// ============================================

export async function getAdminStats(courseId?: string): Promise<{
    totalUsers: number;
    totalVolumes: number;
    totalChapters: number;
    totalLessons: number;
    totalDrills: number;
    totalQuizzes: number;
    totalMedia: number;
    totalResources: number;
    publishedVolumes: number;
    draftVolumes: number;
}> {
    const volumeQuery = courseId
        ? query(volumesCollection, where('courseId', '==', courseId))
        : volumesCollection;
    const chapterQuery = courseId
        ? query(chaptersCollection, where('courseId', '==', courseId))
        : chaptersCollection;
    const lessonQuery = courseId
        ? query(lessonsCollection, where('courseId', '==', courseId))
        : lessonsCollection;
    const drillQuery = courseId
        ? query(drillsCollection, where('courseId', '==', courseId))
        : drillsCollection;
    const quizQuery = courseId
        ? query(quizzesCollection, where('courseId', '==', courseId))
        : quizzesCollection;
    const mediaQuery = courseId
        ? query(mediaCollection, where('courseId', '==', courseId))
        : mediaCollection;
    const resourceQuery = courseId
        ? query(resourcesCollection, where('courseId', '==', courseId))
        : resourcesCollection;

    const [
        usersSnap,
        volumesSnap,
        chaptersSnap,
        lessonsSnap,
        drillsSnap,
        quizzesSnap,
        mediaSnap,
        resourcesSnap,
    ] = await Promise.all([
        getDocs(usersCollection),
        getDocs(volumeQuery),
        getDocs(chapterQuery),
        getDocs(lessonQuery),
        getDocs(drillQuery),
        getDocs(quizQuery),
        getDocs(mediaQuery),
        getDocs(resourceQuery),
    ]);

    const volumes = volumesSnap.docs.map(d => d.data());
    const publishedVolumes = volumes.filter(v => v.status === 'published').length;
    const draftVolumes = volumes.filter(v => v.status === 'draft').length;

    return {
        totalUsers: usersSnap.size,
        totalVolumes: volumesSnap.size,
        totalChapters: chaptersSnap.size,
        totalLessons: lessonsSnap.size,
        totalDrills: drillsSnap.size,
        totalQuizzes: quizzesSnap.size,
        totalMedia: mediaSnap.size,
        totalResources: resourcesSnap.size,
        publishedVolumes,
        draftVolumes,
    };
}

export interface DashboardVolumeCurriculumSummary {
    volume: Volume;
    chaptersTotal: number;
    chaptersByStatus: Record<ContentStatus, number>;
    lessonsTotal: number;
    lessonsByStatus: Record<ContentStatus, number>;
    drillsTotal: number;
    drillsByStatus: Record<ContentStatus, number>;
    quizzesTotal: number;
    quizzesByStatus: Record<ContentStatus, number>;
}

export interface DashboardCurriculumSummary {
    volumes: DashboardVolumeCurriculumSummary[];
    unassigned: {
        drills: number;
        quizzes: number;
    };
}

const emptyStatusCounts = (): Record<ContentStatus, number> => ({
    published: 0,
    draft: 0,
    archived: 0,
});

export async function getDashboardCurriculumSummary(courseId?: string): Promise<DashboardCurriculumSummary> {
    const [volumes, chapters, lessons, drills, quizzes] = await Promise.all([
        getVolumes(undefined, courseId),
        getChapters(undefined, undefined, courseId),
        getLessons(undefined, undefined, undefined, courseId),
        getDrills({ courseId }),
        getQuizzes({ courseId }),
    ]);

    const chaptersByVolume = new Map<string, Chapter[]>();
    for (const ch of chapters) {
        if (!ch.volumeId) continue;
        const list = chaptersByVolume.get(ch.volumeId) ?? [];
        list.push(ch);
        chaptersByVolume.set(ch.volumeId, list);
    }

    const lessonsByVolume = new Map<string, Lesson[]>();
    for (const l of lessons) {
        if (!l.volumeId) continue;
        const list = lessonsByVolume.get(l.volumeId) ?? [];
        list.push(l);
        lessonsByVolume.set(l.volumeId, list);
    }

    const drillsByVolume = new Map<string, Drill[]>();
    for (const d of drills) {
        if (!d.volumeId) continue;
        const list = drillsByVolume.get(d.volumeId) ?? [];
        list.push(d);
        drillsByVolume.set(d.volumeId, list);
    }

    const quizzesByVolume = new Map<string, Quiz[]>();
    for (const qz of quizzes) {
        if (!qz.volumeId) continue;
        const list = quizzesByVolume.get(qz.volumeId) ?? [];
        list.push(qz);
        quizzesByVolume.set(qz.volumeId, list);
    }

    const countStatuses = <T extends { status: ContentStatus }>(items: T[]) => {
        const counts = emptyStatusCounts();
        for (const item of items) {
            counts[item.status] = (counts[item.status] ?? 0) + 1;
        }
        return counts;
    };

    const volumeSummaries: DashboardVolumeCurriculumSummary[] = volumes.map((v) => {
        const vChapters = chaptersByVolume.get(v.id) ?? [];
        const vLessons = lessonsByVolume.get(v.id) ?? [];
        const vDrills = drillsByVolume.get(v.id) ?? [];
        const vQuizzes = quizzesByVolume.get(v.id) ?? [];

        return {
            volume: v,
            chaptersTotal: vChapters.length,
            chaptersByStatus: countStatuses(vChapters),
            lessonsTotal: vLessons.length,
            lessonsByStatus: countStatuses(vLessons),
            drillsTotal: vDrills.length,
            drillsByStatus: countStatuses(vDrills),
            quizzesTotal: vQuizzes.length,
            quizzesByStatus: countStatuses(vQuizzes),
        };
    });

    const unassignedDrills = drills.filter((d) => !d.volumeId && !d.chapterId && !d.lessonId).length;
    const unassignedQuizzes = quizzes.filter((qz) => !qz.volumeId && !qz.chapterId && !qz.lessonId).length;

    return {
        volumes: volumeSummaries,
        unassigned: {
            drills: unassignedDrills,
            quizzes: unassignedQuizzes,
        },
    };
}
