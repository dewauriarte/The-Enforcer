/**
 * Perform Tasks CRUD operations (Speaking & Writing)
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
import { db } from '../config';
import { convertTimestamps, removeUndefined } from './_utils';
import { logAdminActivity } from './activity-log';
import type { PerformTask, PerformTaskType, ContentStatus } from '@/types';

export const performTasksCollection = collection(db, 'perform_tasks');

export async function getPerformTasks(filters?: {
    courseId?: string;
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    type?: PerformTaskType;
    status?: ContentStatus;
    includeDeleted?: boolean;
}): Promise<PerformTask[]> {
    const constraints: QueryConstraint[] = [];

    if (filters?.courseId) {
        constraints.push(where('courseId', '==', filters.courseId));
    }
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
    
    constraints.push(orderBy('order', 'asc'));

    try {
        const q = query(performTasksCollection, ...constraints);
        const snapshot = await getDocs(q);
        const tasks = snapshot.docs.map((doc) => convertTimestamps({ id: doc.id, ...doc.data() }) as PerformTask);
        return filters?.includeDeleted ? tasks : tasks.filter(t => t.isDeleted !== true);
    } catch (error) {
        console.error('[getPerformTasks] Query error, trying fallback:', error);
        const fallbackConstraints = constraints.filter(c => (c as any).type !== 'orderBy');
        const q = query(performTasksCollection, ...fallbackConstraints);
        const snapshot = await getDocs(q);
        const tasks = snapshot.docs.map((doc) => convertTimestamps({ id: doc.id, ...doc.data() }) as PerformTask);
        const filtered = filters?.includeDeleted ? tasks : tasks.filter(t => t.isDeleted !== true);
        return filtered.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    }
}

export async function getPerformTask(id: string): Promise<PerformTask | null> {
    const docRef = doc(db, 'perform_tasks', id);
    const snapshot = await getDoc(docRef);
    if (!snapshot.exists()) return null;
    return convertTimestamps({ id: snapshot.id, ...snapshot.data() }) as PerformTask;
}

export async function createPerformTask(
    data: Omit<PerformTask, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'isDeleted' | 'deletedAt' | 'deletedBy' | 'purgeAt'>,
    userId: string
): Promise<string> {
    const docRef = await addDoc(performTasksCollection, {
        ...removeUndefined(data),
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        purgeAt: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: userId,
    });
    await logAdminActivity(userId, 'create', 'perform_task', docRef.id, data.title);
    return docRef.id;
}

export async function updatePerformTask(id: string, data: Partial<PerformTask>, userId: string): Promise<void> {
    const docRef = doc(db, 'perform_tasks', id);
    await updateDoc(docRef, {
        ...removeUndefined(data),
        updatedAt: serverTimestamp(),
    });
    await logAdminActivity(userId, 'update', 'perform_task', id, data.title || '(title unchanged)');
}

export async function deletePerformTask(id: string, userId: string, hardDelete = false): Promise<void> {
    const docRef = doc(db, 'perform_tasks', id);
    const task = await getPerformTask(id);
    
    if (hardDelete) {
        await deleteDoc(docRef);
    } else {
        const purgeDate = new Date();
        purgeDate.setDate(purgeDate.getDate() + 30);
        await updateDoc(docRef, {
            isDeleted: true,
            deletedAt: serverTimestamp(),
            deletedBy: userId,
            purgeAt: purgeDate,
            updatedAt: serverTimestamp(),
        });
    }
    
    if (task) {
        await logAdminActivity(userId, hardDelete ? 'hard_delete' : 'delete', 'perform_task', id, task.title);
    }
}

export async function restorePerformTask(id: string, userId: string): Promise<void> {
    const docRef = doc(db, 'perform_tasks', id);
    await updateDoc(docRef, {
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        purgeAt: null,
        updatedAt: serverTimestamp(),
    });
    const task = await getPerformTask(id);
    await logAdminActivity(userId, 'restore', 'perform_task', id, task?.title || '');
}

export async function duplicatePerformTask(id: string, userId: string): Promise<string> {
    const task = await getPerformTask(id);
    if (!task) throw new Error('Task not found');
    
    const { id: _id, createdAt: _ca, updatedAt: _ua, createdBy: _cb, isDeleted, deletedAt, deletedBy, purgeAt, ...taskData } = task;
    return createPerformTask({
        ...taskData,
        title: `${task.title} (Copy)`,
        status: 'draft',
    }, userId);
}
