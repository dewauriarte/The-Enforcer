/**
 * Resources CRUD operations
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
import type { ResourceItem, ContentStatus } from '@/types';

export const resourcesCollection = collection(db, 'resources');

export async function getResources(filters?: {
    type?: string;
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    status?: ContentStatus;
    cefrLevel?: string;
    courseId?: string;
    includeDeleted?: boolean;
}): Promise<ResourceItem[]> {
    const constraints: QueryConstraint[] = [];
    if (filters?.type) {
        constraints.push(where('type', '==', filters.type));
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
    if (filters?.status) {
        constraints.push(where('status', '==', filters.status));
    }
    if (filters?.cefrLevel) {
        constraints.push(where('cefrLevel', '==', filters.cefrLevel));
    }
    if (filters?.courseId) {
        constraints.push(where('courseId', '==', filters.courseId));
    }
    const q = query(resourcesCollection, ...constraints);
    const snapshot = await getDocs(q);
    const resources = snapshot.docs.map(doc => ({
        ...convertTimestamps(doc.data()),
        id: doc.id,
    })) as ResourceItem[];
    const filtered = filters?.includeDeleted ? resources : resources.filter(r => r.isDeleted !== true);
    return filtered.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function getResource(id: string): Promise<ResourceItem | null> {
    const docRef = doc(db, 'resources', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { ...convertTimestamps(docSnap.data()), id: docSnap.id } as ResourceItem;
}

export async function createResource(data: Omit<ResourceItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>, userId: string): Promise<string> {
    const resourceData = removeUndefined({
        ...data,
        isDeleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: userId,
    });
    const docRef = await addDoc(resourcesCollection, resourceData);
    logAdminActivity(userId, 'create', 'resource', docRef.id, data.title).catch(console.error);
    return docRef.id;
}

export async function updateResource(id: string, data: Partial<ResourceItem>, userId: string): Promise<void> {
    const docRef = doc(db, 'resources', id);
    const updateData = removeUndefined({
        ...prepareForFirestore(data),
        updatedAt: serverTimestamp(),
    });
    await updateDoc(docRef, updateData);
    logAdminActivity(userId, 'update', 'resource', id, data.title || '').catch(console.error);
}

export async function deleteResource(id: string, userId: string): Promise<void> {
    const docRef = doc(db, 'resources', id);
    const resource = await getResource(id);
    await updateDoc(docRef, buildTrashUpdate(userId));
    if (resource) {
        await logAdminActivity(userId, 'delete', 'resource', id, resource.title);
    }
}

export async function restoreResource(id: string, userId: string): Promise<void> {
    const resource = await getResource(id);
    if (!resource) return;
    if (resource.lessonId) {
        await ensureLessonRestored(resource.lessonId, userId);
    } else if (resource.chapterId) {
        await ensureChapterRestored(resource.chapterId, userId);
    } else if (resource.volumeId) {
        await ensureVolumeRestored(resource.volumeId, userId);
    }
    await updateDoc(doc(db, 'resources', id), buildRestoreUpdate());
    await logAdminActivity(userId, 'update', 'resource', id, resource.title);
}

export async function purgeResource(id: string, userId: string): Promise<void> {
    const docRef = doc(db, 'resources', id);
    const resource = await getResource(id);
    await deleteDoc(docRef);
    if (resource) {
        await logAdminActivity(userId, 'delete', 'resource', id, resource.title);
    }
}
