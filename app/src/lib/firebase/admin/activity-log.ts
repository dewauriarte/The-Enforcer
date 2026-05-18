/**
 * Admin Activity Log — Audit trail for all admin actions
 */

import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    limit,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config';
import { convertTimestamps, removeUndefined } from './_utils';
import type { AdminActivityLog } from '@/types';

export const activityLogCollection = collection(db, 'adminActivityLog');

export async function logAdminActivity(
    userId: string,
    action: AdminActivityLog['action'],
    entityType: AdminActivityLog['entityType'],
    entityId: string,
    entityTitle: string,
    changes?: Record<string, { old: unknown; new: unknown }>
): Promise<void> {
    const logData = removeUndefined({
        userId,
        action,
        entityType,
        entityId,
        entityTitle,
        changes,
        timestamp: serverTimestamp(),
    });
    await addDoc(activityLogCollection, logData);
}

export async function getAdminActivityLog(filters?: {
    action?: string;
    entityType?: string;
    limit?: number;
} | number): Promise<AdminActivityLog[]> {
    // Support both old signature (number) and new signature (object)
    const limitCount = typeof filters === 'number' ? filters : (filters?.limit ?? 50);
    const actionFilter = typeof filters === 'object' ? filters?.action : undefined;
    const entityFilter = typeof filters === 'object' ? filters?.entityType : undefined;

    const constraints = [orderBy('timestamp', 'desc'), limit(limitCount)] as ReturnType<typeof orderBy>[];
    if (actionFilter) {
        constraints.unshift(where('action', '==', actionFilter) as any);
    }
    if (entityFilter) {
        constraints.unshift(where('entityType', '==', entityFilter) as any);
    }

    const q = query(activityLogCollection, ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        ...convertTimestamps(doc.data()),
        id: doc.id,
    })) as AdminActivityLog[];
}
