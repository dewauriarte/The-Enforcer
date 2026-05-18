/**
 * Lessons CRUD operations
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
import { convertTimestamps, removeUndefined, prepareForFirestore, buildTrashUpdate, buildRestoreUpdate, updateDocsByQuery, deleteDocsByQuery, ensureChapterRestored } from './_utils';
import { logAdminActivity } from './activity-log';
import { drillsCollection } from './drills';
import { quizzesCollection } from './quizzes';
import { resourcesCollection } from './resources';
import { mediaCollection } from './media';
import type { Lesson, ContentStatus, MediaAsset } from '@/types';

export const lessonsCollection = collection(db, 'lessons');

export async function getLessons(chapterId?: string, volumeId?: string, status?: ContentStatus, courseId?: string, includeDeleted = false): Promise<Lesson[]> {
    const constraints: QueryConstraint[] = [orderBy('order', 'asc')];
    if (chapterId) {
        constraints.push(where('chapterId', '==', chapterId));
    }
    if (volumeId) {
        constraints.push(where('volumeId', '==', volumeId));
    }
    if (status) {
        constraints.push(where('status', '==', status));
    }
    if (courseId) {
        constraints.push(where('courseId', '==', courseId));
    }
    const q = query(lessonsCollection, ...constraints);
    const snapshot = await getDocs(q);
    const lessons = snapshot.docs.map(doc => ({
        ...convertTimestamps(doc.data()),
        id: doc.id,
    })) as Lesson[];
    return includeDeleted ? lessons : lessons.filter(l => l.isDeleted !== true);
}

export async function getLesson(id: string): Promise<Lesson | null> {
    const docRef = doc(db, 'lessons', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { ...convertTimestamps(docSnap.data()), id: docSnap.id } as Lesson;
}

export async function createLesson(data: Omit<Lesson, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>, userId: string): Promise<string> {
    const lessonData = removeUndefined({
        ...data,
        isDeleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: userId,
    });
    const docRef = await addDoc(lessonsCollection, lessonData);
    logAdminActivity(userId, 'create', 'lesson', docRef.id, data.title).catch(console.error);
    return docRef.id;
}

export async function updateLesson(id: string, data: Partial<Lesson>, userId: string): Promise<void> {
    const docRef = doc(db, 'lessons', id);
    const updateData = removeUndefined({
        ...prepareForFirestore(data),
        updatedAt: serverTimestamp(),
    });
    await updateDoc(docRef, updateData);
    await logAdminActivity(userId, 'update', 'lesson', id, data.title || '');
}

export async function deleteLesson(id: string, userId: string): Promise<void> {
    const docRef = doc(db, 'lessons', id);
    const lesson = await getLesson(id);
    await updateDoc(docRef, buildTrashUpdate(userId));
    await updateDocsByQuery(drillsCollection, [where('lessonId', '==', id)], buildTrashUpdate(userId));
    await updateDocsByQuery(quizzesCollection, [where('lessonId', '==', id)], buildTrashUpdate(userId));
    await updateDocsByQuery(resourcesCollection, [where('lessonId', '==', id)], buildTrashUpdate(userId));
    await updateDocsByQuery(mediaCollection, [where('lessonId', '==', id)], buildTrashUpdate(userId));
    if (lesson) {
        await logAdminActivity(userId, 'delete', 'lesson', id, lesson.title);
    }
}

export async function purgeLesson(id: string, userId: string): Promise<void> {
    const lesson = await getLesson(id);

    const mediaSnap = await getDocs(query(mediaCollection, where('lessonId', '==', id)));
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

    await deleteDocsByQuery(resourcesCollection, [where('lessonId', '==', id)]);
    await deleteDocsByQuery(quizzesCollection, [where('lessonId', '==', id)]);
    await deleteDocsByQuery(drillsCollection, [where('lessonId', '==', id)]);

    await deleteDoc(doc(db, 'lessons', id));
    if (lesson) {
        await logAdminActivity(userId, 'delete', 'lesson', id, lesson.title);
    }
}

export async function restoreLesson(id: string, userId: string): Promise<void> {
    const lesson = await getLesson(id);
    if (!lesson) return;

    await ensureChapterRestored(lesson.chapterId, userId);

    await updateDoc(doc(db, 'lessons', id), buildRestoreUpdate());
    await updateDocsByQuery(drillsCollection, [where('lessonId', '==', id)], buildRestoreUpdate());
    await updateDocsByQuery(quizzesCollection, [where('lessonId', '==', id)], buildRestoreUpdate());
    await updateDocsByQuery(resourcesCollection, [where('lessonId', '==', id)], buildRestoreUpdate());
    await updateDocsByQuery(mediaCollection, [where('lessonId', '==', id)], buildRestoreUpdate());

    await logAdminActivity(userId, 'update', 'lesson', id, lesson.title);
}
