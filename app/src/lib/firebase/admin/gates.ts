/**
 * Gate Requirements CRUD
 */

import {
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    updateDoc,
    query,
    where,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config';
import { convertTimestamps } from './_utils';
import type { GateRequirements } from '@/types';

export const gatesCollection = collection(db, 'gates');

export async function getGateRequirements(volumeId: string): Promise<GateRequirements | null> {
    const q = query(gatesCollection, where('volumeId', '==', volumeId));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const docSnap = snapshot.docs[0];
    return { ...convertTimestamps(docSnap.data()), id: docSnap.id } as GateRequirements;
}

export async function setGateRequirements(data: GateRequirements, userId: string): Promise<string> {
    const existing = await getGateRequirements(data.volumeId);
    if (existing) {
        const docRef = doc(db, 'gates', existing.id);
        await updateDoc(docRef, {
            ...data,
            updatedAt: serverTimestamp(),
        });
        return existing.id;
    }
    const docRef = await addDoc(gatesCollection, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
    return docRef.id;
}
