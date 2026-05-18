/**
 * Users admin management
 */

import {
    collection,
    doc,
    getDoc,
    getDocs,
    updateDoc,
    query,
    where,
    orderBy,
    QueryConstraint,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config';
import { convertTimestamps } from './_utils';
import { logAdminActivity } from './activity-log';
import type { User } from '@/types';

export const usersCollection = collection(db, 'users');

export async function getUsers(filters?: {
    role?: string;
    currentVolume?: number;
    cefrLevel?: string;
}): Promise<User[]> {
    const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];
    if (filters?.role) {
        constraints.unshift(where('role', '==', filters.role));
    }
    if (filters?.currentVolume) {
        constraints.unshift(where('currentVolume', '==', filters.currentVolume));
    }
    if (filters?.cefrLevel) {
        constraints.unshift(where('cefrLevel', '==', filters.cefrLevel));
    }
    const q = query(usersCollection, ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        ...convertTimestamps(doc.data()),
        id: doc.id,
    })) as User[];
}

export async function getUser(id: string): Promise<User | null> {
    const docRef = doc(db, 'users', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { ...convertTimestamps(docSnap.data()), id: docSnap.id } as User;
}

export async function updateUserRole(id: string, role: 'RECRUIT' | 'COMMANDER', adminUserId: string): Promise<void> {
    const docRef = doc(db, 'users', id);
    await updateDoc(docRef, {
        role,
        updatedAt: serverTimestamp(),
    });
    await logAdminActivity(adminUserId, 'update', 'user', id, `Role changed to ${role}`);
}
