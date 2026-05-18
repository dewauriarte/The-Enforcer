/**
 * SRS Cards CRUD operations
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
import { convertTimestamps, prepareForFirestore } from './_utils';
import type { SRSCard, ContentStatus } from '@/types';

export const cardsCollection = collection(db, 'srsCards');

export async function getSRSCards(filters?: {
    userId?: string;
    volumeId?: string;
    chapterId?: string;
    status?: ContentStatus;
    state?: string;
}): Promise<SRSCard[]> {
    const constraints: QueryConstraint[] = [orderBy('nextReview', 'asc')];
    if (filters?.userId) {
        constraints.unshift(where('userId', '==', filters.userId));
    }
    if (filters?.volumeId) {
        constraints.unshift(where('volumeId', '==', filters.volumeId));
    }
    if (filters?.chapterId) {
        constraints.unshift(where('chapterId', '==', filters.chapterId));
    }
    if (filters?.status) {
        constraints.unshift(where('status', '==', filters.status));
    }
    if (filters?.state) {
        constraints.unshift(where('state', '==', filters.state));
    }
    const q = query(cardsCollection, ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        ...convertTimestamps(doc.data()),
        id: doc.id,
    })) as SRSCard[];
}

export async function getSRSCard(id: string): Promise<SRSCard | null> {
    const docRef = doc(db, 'srsCards', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { ...convertTimestamps(docSnap.data()), id: docSnap.id } as SRSCard;
}

export async function createSRSCard(data: Omit<SRSCard, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>, userId: string): Promise<string> {
    const cardData = {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: userId,
    };
    const docRef = await addDoc(cardsCollection, cardData);
    return docRef.id;
}

export async function updateSRSCard(id: string, data: Partial<SRSCard>): Promise<void> {
    const docRef = doc(db, 'srsCards', id);
    const updateData = {
        ...prepareForFirestore(data),
        updatedAt: serverTimestamp(),
    };
    await updateDoc(docRef, updateData);
}

export async function deleteSRSCard(id: string): Promise<void> {
    const docRef = doc(db, 'srsCards', id);
    await deleteDoc(docRef);
}
