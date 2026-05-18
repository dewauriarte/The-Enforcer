/**
 * Notifications CRUD
 */

import {
    collection,
    doc,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config';
import { convertTimestamps, removeUndefined } from './_utils';
import type { AppNotification } from '@/types';

export const notificationsCollection = collection(db, 'notifications');

export async function getNotifications(userId: string): Promise<AppNotification[]> {
    const q = query(
        notificationsCollection,
        where('targetUserId', 'in', [userId, 'global']),
        orderBy('createdAt', 'desc'),
        limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        ...convertTimestamps(doc.data()),
        id: doc.id,
    })) as AppNotification[];
}

export async function createNotification(
    data: Omit<AppNotification, 'id' | 'createdAt' | 'read' | 'createdBy'>,
    userId: string
): Promise<string> {
    const notificationData = removeUndefined({
        ...data,
        broadcastId: data.broadcastId,
        targetUserId: data.targetUserId || 'global',
        createdAt: serverTimestamp(),
        createdBy: userId,
        read: false,
    });
    const docRef = await addDoc(notificationsCollection, notificationData);
    return docRef.id;
}

export async function markNotificationRead(id: string): Promise<void> {
    const docRef = doc(db, 'notifications', id);
    await updateDoc(docRef, {
        read: true,
        readAt: serverTimestamp(),
    });
}

export async function deleteNotification(id: string): Promise<void> {
    const docRef = doc(db, 'notifications', id);
    await deleteDoc(docRef);
}
