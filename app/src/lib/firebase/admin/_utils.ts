/**
 * Shared utilities for Firebase admin operations.
 * Internal module — not meant to be imported directly by consumers.
 */

import {
    collection,
    doc,
    getDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    query,
    where,
    Timestamp,
    DocumentData,
    QueryConstraint,
    writeBatch,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config';
import type { Volume, Chapter, Lesson } from '@/types';

// ============================================
// TIMESTAMP & DATA UTILITIES
// ============================================

export const convertTimestamps = <T extends DocumentData>(data: T): T => {
    const result = { ...data } as Record<string, unknown>;
    for (const key in result) {
        const value = result[key];
        if (value && typeof value === 'object' && 'toDate' in value) {
            result[key] = (value as Timestamp).toDate();
        }
    }
    return result as T;
};

export const prepareForFirestore = <T extends Record<string, unknown>>(data: T): Partial<T> => {
    // First remove undefined values, then convert Dates to Timestamps
    const cleaned = removeUndefined(data);
    for (const key in cleaned) {
        if (cleaned[key] instanceof Date) {
            (cleaned as Record<string, unknown>)[key] = Timestamp.fromDate(cleaned[key] as Date);
        }
    }
    return cleaned;
};

// Remove undefined values and empty strings from object (Firestore doesn't accept undefined)
export const removeUndefined = <T extends Record<string, unknown>>(obj: T): Partial<T> => {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
        // Skip undefined and empty strings (treat empty strings as undefined for optional fields)
        if (value !== undefined && value !== '') {
            // Recursively clean nested objects
            if (value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
                result[key] = removeUndefined(value as Record<string, unknown>);
            } else if (Array.isArray(value)) {
                // Clean arrays - remove undefined from arrays and clean nested objects
                result[key] = value.map(item => {
                    if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
                        return removeUndefined(item as Record<string, unknown>);
                    }
                    return item;
                }).filter(item => item !== undefined && item !== '');
            } else {
                result[key] = value;
            }
        }
    }
    return result as Partial<T>;
};

// ============================================
// SOFT DELETE HELPERS
// ============================================

export const TRASH_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

export const buildTrashUpdate = (userId: string) => ({
    isDeleted: true,
    deletedAt: serverTimestamp(),
    deletedBy: userId,
    purgeAt: Timestamp.fromDate(new Date(Date.now() + TRASH_RETENTION_MS)),
    updatedAt: serverTimestamp(),
});

export const buildRestoreUpdate = () => ({
    isDeleted: false,
    deletedAt: null,
    deletedBy: null,
    purgeAt: null,
    updatedAt: serverTimestamp(),
});

// ============================================
// BATCH OPERATIONS
// ============================================

export async function updateDocsByQuery(
    collectionRef: ReturnType<typeof collection>,
    constraints: QueryConstraint[],
    data: Record<string, unknown>
): Promise<string[]> {
    const ids: string[] = [];
    const snapshot = await getDocs(query(collectionRef, ...constraints));
    if (snapshot.empty) return ids;

    const docs = snapshot.docs;
    const chunkSize = 450;
    for (let i = 0; i < docs.length; i += chunkSize) {
        const batch = writeBatch(db);
        const chunk = docs.slice(i, i + chunkSize);
        for (const docSnap of chunk) {
            batch.update(docSnap.ref, data);
            ids.push(docSnap.id);
        }
        await batch.commit();
    }
    return ids;
}

export async function deleteDocsByQuery(
    collectionRef: ReturnType<typeof collection>,
    constraints: QueryConstraint[]
): Promise<string[]> {
    const ids: string[] = [];
    const snapshot = await getDocs(query(collectionRef, ...constraints));
    if (snapshot.empty) return ids;

    const docs = snapshot.docs;
    const chunkSize = 450;
    for (let i = 0; i < docs.length; i += chunkSize) {
        const batch = writeBatch(db);
        const chunk = docs.slice(i, i + chunkSize);
        for (const docSnap of chunk) {
            batch.delete(docSnap.ref);
            ids.push(docSnap.id);
        }
        await batch.commit();
    }
    return ids;
}

// ============================================
// RESTORE PARENT CHAIN HELPERS
// ============================================

// Forward-declared imports to avoid circular dependencies
// These lazily import from sibling modules.

export async function ensureVolumeRestored(volumeId: string, userId: string): Promise<void> {
    const volRef = doc(db, 'volumes', volumeId);
    const snap = await getDoc(volRef);
    if (!snap.exists()) return;
    const data = convertTimestamps(snap.data()) as Volume;
    if (data.isDeleted === true) {
        await updateDoc(volRef, buildRestoreUpdate());
        const { logAdminActivity } = await import('./activity-log');
        await logAdminActivity(userId, 'update', 'volume', volumeId, data.title || '');
    }
}

export async function ensureChapterRestored(chapterId: string, userId: string): Promise<void> {
    const chRef = doc(db, 'chapters', chapterId);
    const snap = await getDoc(chRef);
    if (!snap.exists()) return;
    const data = convertTimestamps(snap.data()) as Chapter;
    if (data.volumeId) {
        await ensureVolumeRestored(data.volumeId, userId);
    }
    if (data.isDeleted === true) {
        await updateDoc(chRef, buildRestoreUpdate());
        const { logAdminActivity } = await import('./activity-log');
        await logAdminActivity(userId, 'update', 'chapter', chapterId, data.title || '');
    }
}

export async function ensureLessonRestored(lessonId: string, userId: string): Promise<void> {
    const lRef = doc(db, 'lessons', lessonId);
    const snap = await getDoc(lRef);
    if (!snap.exists()) return;
    const data = convertTimestamps(snap.data()) as Lesson;
    if (data.chapterId) {
        await ensureChapterRestored(data.chapterId, userId);
    }
    if (data.isDeleted === true) {
        await updateDoc(lRef, buildRestoreUpdate());
        const { logAdminActivity } = await import('./activity-log');
        await logAdminActivity(userId, 'update', 'lesson', lessonId, data.title || '');
    }
}
