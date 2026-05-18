/**
 * Minigame Items CRUD operations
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
import { convertTimestamps, removeUndefined } from './_utils';
import { logAdminActivity } from './activity-log';
import type { ContentStatus } from '@/types';

export const minigameItemsCollection = collection(db, 'minigame_items');

export async function getMinigameItemsAdmin(filters?: {
    game?: 'speed_pairs' | 'fill_gap' | 'roleplay';
    courseId?: string;
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    cefrLevel?: string;
    status?: ContentStatus;
    includeDeleted?: boolean;
}): Promise<Array<Record<string, any> & { id: string }>> {
    try {
        const constraints: QueryConstraint[] = [];

        if (filters?.courseId) {
            constraints.push(where('courseId', '==', filters.courseId));
        }

        const q = query(minigameItemsCollection, ...constraints);
        const snapshot = await getDocs(q);
        
        let items = snapshot.docs.map((docSnap) => convertTimestamps({ id: docSnap.id, ...docSnap.data() })) as any[];
        
        if (filters?.game) {
            items = items.filter(i => i.game === filters.game);
        }
        if (filters?.volumeId) {
            items = items.filter(i => i.volumeId === filters.volumeId);
        }
        if (filters?.chapterId) {
            items = items.filter(i => i.chapterId === filters.chapterId);
        }
        if (filters?.lessonId) {
            items = items.filter(i => i.lessonId === filters.lessonId);
        }
        if (filters?.cefrLevel) {
            items = items.filter(i => i.cefrLevel === filters.cefrLevel);
        }
        if (filters?.status) {
            items = items.filter(i => i.status === filters.status);
        }
        
        const filtered = filters?.includeDeleted ? items : items.filter(i => i.isDeleted !== true);
        
        return filtered.sort((a, b) => {
            const aOrder = a.order ?? Number.MAX_SAFE_INTEGER;
            const bOrder = b.order ?? Number.MAX_SAFE_INTEGER;
            if (aOrder !== bOrder) return aOrder - bOrder;
            return new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
        });
    } catch (error) {
        console.error('[getMinigameItemsAdmin] error:', error);
        throw error;
    }
}

export async function getMinigameItem(id: string): Promise<(Record<string, any> & { id: string }) | null> {
    const docRef = doc(db, 'minigame_items', id);
    const snapshot = await getDoc(docRef);
    if (!snapshot.exists()) return null;
    return convertTimestamps({ id: snapshot.id, ...snapshot.data() }) as any;
}

export async function createMinigameItem(
    data: Record<string, any>,
    userId: string
): Promise<string> {
    const docRef = await addDoc(minigameItemsCollection, {
        ...removeUndefined(data),
        order: data.order ?? 0,
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        purgeAt: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: userId,
    });
    await logAdminActivity(userId, 'create', 'minigame_item', docRef.id, String(data.game || 'minigame'));
    return docRef.id;
}

export async function updateMinigameItem(
    id: string,
    data: Record<string, any>,
    userId: string
): Promise<void> {
    const docRef = doc(db, 'minigame_items', id);
    await updateDoc(docRef, {
        ...removeUndefined(data),
        updatedAt: serverTimestamp(),
    });
    await logAdminActivity(userId, 'update', 'minigame_item', id, String(data.game || data.title || 'minigame'));
}

export async function deleteMinigameItem(id: string, userId: string, hardDelete = false): Promise<void> {
    const docRef = doc(db, 'minigame_items', id);
    const item = await getMinigameItem(id);
    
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
    
    await logAdminActivity(userId, hardDelete ? 'hard_delete' : 'delete', 'minigame_item', id, item?.title || item?.game || '');
}

export async function restoreMinigameItem(id: string, userId: string): Promise<void> {
    const docRef = doc(db, 'minigame_items', id);
    await updateDoc(docRef, {
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        purgeAt: null,
        updatedAt: serverTimestamp(),
    });
    const item = await getMinigameItem(id);
    await logAdminActivity(userId, 'restore', 'minigame_item', id, item?.title || item?.game || '');
}

export async function duplicateMinigameItem(id: string, userId: string): Promise<string> {
    const item = await getMinigameItem(id);
    if (!item) throw new Error('Item not found');
    
    const { id: _id, createdAt: _ca, updatedAt: _ua, createdBy: _cb, isDeleted, deletedAt, deletedBy, purgeAt, ...itemData } = item;
    const newData = {
        ...itemData,
        status: 'draft',
        title: itemData.title ? `${itemData.title} (Copy)` : undefined,
    };
    return createMinigameItem(newData, userId);
}

// Simple read-only query (used by recruit-facing pages)
export async function getMinigameItems(filters?: {
    game?: string;
    courseId?: string;
    status?: ContentStatus;
    includeDeleted?: boolean;
}): Promise<any[]> {
    const constraints: QueryConstraint[] = [];
    if (filters?.game) constraints.push(where('game', '==', filters.game));
    if (filters?.courseId) constraints.push(where('courseId', '==', filters.courseId));
    if (filters?.status) constraints.push(where('status', '==', filters.status));
    
    if (!filters?.includeDeleted) {
        constraints.push(where('isDeleted', 'in', [false, null]));
    }

    const q = query(collection(db, 'minigame_items'), ...constraints);
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(convertTimestamps(docSnap.data()) as any),
    }));
}
