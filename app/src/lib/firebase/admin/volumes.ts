/**
 * Volumes CRUD operations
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
import { convertTimestamps, removeUndefined, prepareForFirestore, buildTrashUpdate, buildRestoreUpdate, updateDocsByQuery, deleteDocsByQuery } from './_utils';
import { logAdminActivity } from './activity-log';
import { chaptersCollection } from './chapters';
import { lessonsCollection } from './lessons';
import { drillsCollection } from './drills';
import { quizzesCollection } from './quizzes';
import { resourcesCollection } from './resources';
import { mediaCollection } from './media';
import type { Volume, ContentStatus, MediaAsset } from '@/types';

export const volumesCollection = collection(db, 'volumes');

export async function getVolumes(status?: ContentStatus, courseId?: string, includeDeleted = false): Promise<Volume[]> {
    const constraints: QueryConstraint[] = [orderBy('order', 'asc')];
    if (status) {
        constraints.push(where('status', '==', status));
    }
    if (courseId) {
        constraints.push(where('courseId', '==', courseId));
    }
    const q = query(volumesCollection, ...constraints);
    const snapshot = await getDocs(q);
    const volumes = snapshot.docs.map(doc => {
        const data = convertTimestamps(doc.data());
        return {
            ...data,
            id: doc.id,
            volumeNumber: data.volumeNumber ?? data.order ?? 1,
            cefrLevelStart: data.cefrLevelStart ?? data.cefrLevel ?? 'A1',
            cefrLevelEnd: data.cefrLevelEnd ?? data.cefrLevel ?? 'A2',
            estimatedWeeks: data.estimatedWeeks ?? Math.ceil((data.estimatedHours || 120) / 10),
            estimatedHoursPerDay: data.estimatedHoursPerDay ?? 2,
            objectives: data.objectives ?? [],
            status: data.status ?? (data.published ? 'published' : 'draft'),
        };
    }) as Volume[];
    return includeDeleted ? volumes : volumes.filter(v => v.isDeleted !== true);
}

export async function getVolume(id: string): Promise<Volume | null> {
    const docRef = doc(db, 'volumes', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    const data = convertTimestamps(docSnap.data());
    return {
        ...data,
        id: docSnap.id,
        volumeNumber: data.volumeNumber ?? data.order ?? 1,
        cefrLevelStart: data.cefrLevelStart ?? data.cefrLevel ?? 'A1',
        cefrLevelEnd: data.cefrLevelEnd ?? data.cefrLevel ?? 'A2',
        estimatedWeeks: data.estimatedWeeks ?? Math.ceil((data.estimatedHours || 120) / 10),
        estimatedHoursPerDay: data.estimatedHoursPerDay ?? 2,
        objectives: data.objectives ?? [],
        status: data.status ?? (data.published ? 'published' : 'draft'),
    } as Volume;
}

export async function createVolume(data: Omit<Volume, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>, userId: string): Promise<string> {
    const volumeData = removeUndefined({
        ...data,
        isDeleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: userId,
    });
    const docRef = await addDoc(volumesCollection, volumeData);
    logAdminActivity(userId, 'create', 'volume', docRef.id, data.title).catch(console.error);
    return docRef.id;
}

export async function updateVolume(id: string, data: Partial<Volume>, userId: string): Promise<void> {
    const docRef = doc(db, 'volumes', id);
    const updateData = removeUndefined({
        ...prepareForFirestore(data),
        updatedAt: serverTimestamp(),
    });
    await updateDoc(docRef, updateData);
    logAdminActivity(userId, 'update', 'volume', id, data.title || '').catch(console.error);
}

export async function deleteVolume(id: string, userId: string): Promise<void> {
    const docRef = doc(db, 'volumes', id);
    const volume = await getVolume(id);
    await updateDoc(docRef, buildTrashUpdate(userId));
    await updateDocsByQuery(chaptersCollection, [where('volumeId', '==', id)], buildTrashUpdate(userId));
    await updateDocsByQuery(lessonsCollection, [where('volumeId', '==', id)], buildTrashUpdate(userId));
    await updateDocsByQuery(drillsCollection, [where('volumeId', '==', id)], buildTrashUpdate(userId));
    await updateDocsByQuery(quizzesCollection, [where('volumeId', '==', id)], buildTrashUpdate(userId));
    await updateDocsByQuery(resourcesCollection, [where('volumeId', '==', id)], buildTrashUpdate(userId));
    await updateDocsByQuery(mediaCollection, [where('volumeId', '==', id)], buildTrashUpdate(userId));
    if (volume) {
        await logAdminActivity(userId, 'delete', 'volume', id, volume.title);
    }
}

export async function purgeVolume(id: string, userId: string): Promise<void> {
    const volume = await getVolume(id);

    const mediaSnap = await getDocs(query(mediaCollection, where('volumeId', '==', id)));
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

    await deleteDocsByQuery(resourcesCollection, [where('volumeId', '==', id)]);
    await deleteDocsByQuery(quizzesCollection, [where('volumeId', '==', id)]);
    await deleteDocsByQuery(drillsCollection, [where('volumeId', '==', id)]);
    await deleteDocsByQuery(lessonsCollection, [where('volumeId', '==', id)]);
    await deleteDocsByQuery(chaptersCollection, [where('volumeId', '==', id)]);

    await deleteDoc(doc(db, 'volumes', id));
    if (volume) {
        await logAdminActivity(userId, 'delete', 'volume', id, volume.title);
    }
}

export async function restoreVolume(id: string, userId: string): Promise<void> {
    const volume = await getVolume(id);
    if (!volume) return;

    await updateDoc(doc(db, 'volumes', id), buildRestoreUpdate());
    await updateDocsByQuery(chaptersCollection, [where('volumeId', '==', id)], buildRestoreUpdate());
    await updateDocsByQuery(lessonsCollection, [where('volumeId', '==', id)], buildRestoreUpdate());
    await updateDocsByQuery(drillsCollection, [where('volumeId', '==', id)], buildRestoreUpdate());
    await updateDocsByQuery(quizzesCollection, [where('volumeId', '==', id)], buildRestoreUpdate());
    await updateDocsByQuery(resourcesCollection, [where('volumeId', '==', id)], buildRestoreUpdate());
    await updateDocsByQuery(mediaCollection, [where('volumeId', '==', id)], buildRestoreUpdate());

    await logAdminActivity(userId, 'update', 'volume', id, volume.title);
}
