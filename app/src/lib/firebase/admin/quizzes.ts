/**
 * Quizzes CRUD operations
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
    QueryConstraint,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config';
import { convertTimestamps, removeUndefined, prepareForFirestore, buildTrashUpdate, buildRestoreUpdate, ensureVolumeRestored, ensureChapterRestored, ensureLessonRestored } from './_utils';
import { logAdminActivity } from './activity-log';
import type { Quiz, ContentStatus } from '@/types';

export const quizzesCollection = collection(db, 'quizzes');

export async function getQuizzes(filters?: {
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    type?: string;
    status?: ContentStatus;
    courseId?: string;
    includeDeleted?: boolean;
}): Promise<Quiz[]> {
    const constraints: QueryConstraint[] = [];

    if (filters?.volumeId) {
        constraints.push(where('volumeId', '==', filters.volumeId));
    }
    if (filters?.chapterId) {
        constraints.push(where('chapterId', '==', filters.chapterId));
    }
    if (filters?.lessonId) {
        constraints.push(where('lessonId', '==', filters.lessonId));
    }
    if (filters?.type) {
        constraints.push(where('type', '==', filters.type));
    }
    if (filters?.status) {
        constraints.push(where('status', '==', filters.status));
    }
    if (filters?.courseId) {
        constraints.push(where('courseId', '==', filters.courseId));
    }

    const snapshot = await getDocs(query(quizzesCollection, ...constraints));
    const quizzes = snapshot.docs.map((doc) => ({
        ...convertTimestamps(doc.data()),
        id: doc.id,
    })) as Quiz[];
    const filtered = filters?.includeDeleted ? quizzes : quizzes.filter(q => q.isDeleted !== true);
    return filtered.sort((a, b) => {
        const aOrder = a.order ?? Number.MAX_SAFE_INTEGER;
        const bOrder = b.order ?? Number.MAX_SAFE_INTEGER;
        if (aOrder !== bOrder) return aOrder - bOrder;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
}

export async function getQuiz(id: string): Promise<Quiz | null> {
    const docRef = doc(db, 'quizzes', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { ...convertTimestamps(docSnap.data()), id: docSnap.id } as Quiz;
}

export async function createQuiz(data: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>, userId: string): Promise<string> {
    const quizData = removeUndefined({
        ...data,
        isDeleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: userId,
    });
    const docRef = await addDoc(quizzesCollection, quizData);
    logAdminActivity(userId, 'create', 'quiz', docRef.id, data.title).catch(console.error);
    return docRef.id;
}

export async function updateQuiz(id: string, data: Partial<Quiz>, userId: string): Promise<void> {
    const docRef = doc(db, 'quizzes', id);
    const updateData = removeUndefined({
        ...prepareForFirestore(data),
        updatedAt: serverTimestamp(),
    });
    await updateDoc(docRef, updateData);
    logAdminActivity(userId, 'update', 'quiz', id, data.title || '').catch(console.error);
}

export async function deleteQuiz(id: string, userId: string): Promise<void> {
    const docRef = doc(db, 'quizzes', id);
    const quiz = await getQuiz(id);
    await updateDoc(docRef, buildTrashUpdate(userId));
    if (quiz) {
        await logAdminActivity(userId, 'delete', 'quiz', id, quiz.title);
    }
}

export async function restoreQuiz(id: string, userId: string): Promise<void> {
    const quiz = await getQuiz(id);
    if (!quiz) return;
    if (quiz.lessonId) {
        await ensureLessonRestored(quiz.lessonId, userId);
    } else if (quiz.chapterId) {
        await ensureChapterRestored(quiz.chapterId, userId);
    } else if (quiz.volumeId) {
        await ensureVolumeRestored(quiz.volumeId, userId);
    }
    await updateDoc(doc(db, 'quizzes', id), buildRestoreUpdate());
    await logAdminActivity(userId, 'update', 'quiz', id, quiz.title);
}

export async function purgeQuiz(id: string, userId: string): Promise<void> {
    const docRef = doc(db, 'quizzes', id);
    const quiz = await getQuiz(id);
    await deleteDoc(docRef);
    if (quiz) {
        await logAdminActivity(userId, 'delete', 'quiz', id, quiz.title);
    }
}
