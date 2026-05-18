/**
 * Chapters CRUD operations
 */

import {
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    QueryConstraint,
    serverTimestamp,
} from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import { db, storage } from '../config';
import { convertTimestamps, removeUndefined, prepareForFirestore, buildTrashUpdate, buildRestoreUpdate, updateDocsByQuery, deleteDocsByQuery, ensureVolumeRestored } from './_utils';
import { logAdminActivity } from './activity-log';
import { lessonsCollection } from './lessons';
import { drillsCollection } from './drills';
import { quizzesCollection } from './quizzes';
import { resourcesCollection } from './resources';
import { mediaCollection } from './media';
import type { Chapter, ContentStatus, MediaAsset } from '@/types';

export const chaptersCollection = collection(db, 'chapters');

export async function getChapters(volumeId?: string, status?: ContentStatus, courseId?: string, includeDeleted = false): Promise<Chapter[]> {
    const constraints: QueryConstraint[] = [orderBy('order', 'asc')];
    if (volumeId) {
        constraints.push(where('volumeId', '==', volumeId));
    }
    if (status) {
        constraints.push(where('status', '==', status));
    }
    if (courseId) {
        constraints.push(where('courseId', '==', courseId));
    }
    const q = query(chaptersCollection, ...constraints);
    const snapshot = await getDocs(q);
    const chapters = snapshot.docs.map(doc => ({
        ...convertTimestamps(doc.data()),
        id: doc.id,
    })) as Chapter[];
    return includeDeleted ? chapters : chapters.filter(c => c.isDeleted !== true);
}

export async function getChapter(id: string): Promise<Chapter | null> {
    const docRef = doc(db, 'chapters', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    const data = convertTimestamps(docSnap.data());
    return {
        ...data,
        id: docSnap.id,
        chapterNumber: data.chapterNumber ?? data.order ?? 1,
    } as Chapter;
}

export async function createChapter(data: Omit<Chapter, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>, userId: string): Promise<string> {
    const chapterData = removeUndefined({
        ...data,
        isDeleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: userId,
    });
    const docRef = await addDoc(chaptersCollection, chapterData);
    logAdminActivity(userId, 'create', 'chapter', docRef.id, data.title).catch(console.error);
    return docRef.id;
}

export async function updateChapter(id: string, data: Partial<Chapter>, userId: string): Promise<void> {
    const docRef = doc(db, 'chapters', id);
    const updateData = removeUndefined({
        ...prepareForFirestore(data),
        updatedAt: serverTimestamp(),
    });
    await updateDoc(docRef, updateData);
    logAdminActivity(userId, 'update', 'chapter', id, data.title || '').catch(console.error);
}

export async function deleteChapter(id: string, userId: string): Promise<void> {
    const docRef = doc(db, 'chapters', id);
    const chapter = await getChapter(id);
    await updateDoc(docRef, buildTrashUpdate(userId));
    await updateDocsByQuery(lessonsCollection, [where('chapterId', '==', id)], buildTrashUpdate(userId));
    await updateDocsByQuery(drillsCollection, [where('chapterId', '==', id)], buildTrashUpdate(userId));
    await updateDocsByQuery(quizzesCollection, [where('chapterId', '==', id)], buildTrashUpdate(userId));
    await updateDocsByQuery(resourcesCollection, [where('chapterId', '==', id)], buildTrashUpdate(userId));
    await updateDocsByQuery(mediaCollection, [where('chapterId', '==', id)], buildTrashUpdate(userId));
    if (chapter) {
        await logAdminActivity(userId, 'delete', 'chapter', id, chapter.title);
    }
}

export async function purgeChapter(id: string, userId: string): Promise<void> {
    const chapter = await getChapter(id);

    const mediaSnap = await getDocs(query(mediaCollection, where('chapterId', '==', id)));
    for (const docSnap of mediaSnap.docs) {
        const data = convertTimestamps(docSnap.data()) as MediaAsset;
        if (data.url?.includes('firebase') && !data.url.includes('youtube')) {
            try {
                await deleteObject(ref(storage, data.url));
            } catch {
            }
        }
        await deleteDoc(docSnap.ref);
    }

    await deleteDocsByQuery(resourcesCollection, [where('chapterId', '==', id)]);
    await deleteDocsByQuery(quizzesCollection, [where('chapterId', '==', id)]);
    await deleteDocsByQuery(drillsCollection, [where('chapterId', '==', id)]);
    await deleteDocsByQuery(lessonsCollection, [where('chapterId', '==', id)]);

    await deleteDoc(doc(db, 'chapters', id));
    if (chapter) {
        await logAdminActivity(userId, 'delete', 'chapter', id, chapter.title);
    }
}

export async function restoreChapter(id: string, userId: string): Promise<void> {
    const chapter = await getChapter(id);
    if (!chapter) return;

    await ensureVolumeRestored(chapter.volumeId, userId);

    await updateDoc(doc(db, 'chapters', id), buildRestoreUpdate());
    await updateDocsByQuery(lessonsCollection, [where('chapterId', '==', id)], buildRestoreUpdate());
    await updateDocsByQuery(drillsCollection, [where('chapterId', '==', id)], buildRestoreUpdate());
    await updateDocsByQuery(quizzesCollection, [where('chapterId', '==', id)], buildRestoreUpdate());
    await updateDocsByQuery(resourcesCollection, [where('chapterId', '==', id)], buildRestoreUpdate());
    await updateDocsByQuery(mediaCollection, [where('chapterId', '==', id)], buildRestoreUpdate());

    await logAdminActivity(userId, 'update', 'chapter', id, chapter.title);
}
