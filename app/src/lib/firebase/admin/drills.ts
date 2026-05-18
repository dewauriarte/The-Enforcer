/**
 * Drills CRUD operations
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
import { convertTimestamps, removeUndefined, prepareForFirestore, buildTrashUpdate, buildRestoreUpdate, ensureVolumeRestored, ensureChapterRestored, ensureLessonRestored } from './_utils';
import { logAdminActivity } from './activity-log';
import type { Drill, ContentStatus } from '@/types';

export const drillsCollection = collection(db, 'drills');

export async function getDrills(filters?: {
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    type?: string;
    status?: ContentStatus;
    courseId?: string;
    includeDeleted?: boolean;
}): Promise<Drill[]> {
    const constraints: QueryConstraint[] = [orderBy('order', 'asc')];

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

    const q = query(drillsCollection, ...constraints);
    const snapshot = await getDocs(q);
    const drills = snapshot.docs.map((doc) => ({
        ...convertTimestamps(doc.data()),
        id: doc.id,
    })) as Drill[];
    return filters?.includeDeleted ? drills : drills.filter(d => d.isDeleted !== true);
}

export async function getDrill(id: string): Promise<Drill | null> {
    const docRef = doc(db, 'drills', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { ...convertTimestamps(docSnap.data()), id: docSnap.id } as Drill;
}

export async function createDrill(data: Omit<Drill, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>, userId: string): Promise<string> {
    const drillData = removeUndefined({
        ...data,
        isDeleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: userId,
    });
    const docRef = await addDoc(drillsCollection, drillData);
    logAdminActivity(userId, 'create', 'drill', docRef.id, data.title).catch(console.error);
    return docRef.id;
}

export async function updateDrill(id: string, data: Partial<Drill>, userId: string): Promise<void> {
    const docRef = doc(db, 'drills', id);
    const updateData = removeUndefined({
        ...prepareForFirestore(data),
        updatedAt: serverTimestamp(),
    });
    await updateDoc(docRef, updateData);
    await logAdminActivity(userId, 'update', 'drill', id, data.title || '');
}

export async function deleteDrill(id: string, userId: string): Promise<void> {
    const docRef = doc(db, 'drills', id);
    const drill = await getDrill(id);
    await updateDoc(docRef, buildTrashUpdate(userId));
    if (drill) {
        await logAdminActivity(userId, 'delete', 'drill', id, drill.title);
    }
}

export async function restoreDrill(id: string, userId: string): Promise<void> {
    const drill = await getDrill(id);
    if (!drill) return;
    if (drill.lessonId) {
        await ensureLessonRestored(drill.lessonId, userId);
    } else if (drill.chapterId) {
        await ensureChapterRestored(drill.chapterId, userId);
    } else if (drill.volumeId) {
        await ensureVolumeRestored(drill.volumeId, userId);
    }
    await updateDoc(doc(db, 'drills', id), buildRestoreUpdate());
    await logAdminActivity(userId, 'update', 'drill', id, drill.title);
}

export async function purgeDrill(id: string, userId: string): Promise<void> {
    const docRef = doc(db, 'drills', id);
    const drill = await getDrill(id);
    await deleteDoc(docRef);
    if (drill) {
        await logAdminActivity(userId, 'delete', 'drill', id, drill.title);
    }
}
