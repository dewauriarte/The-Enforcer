/**
 * Media Assets CRUD operations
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
import {
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject,
} from 'firebase/storage';
import { db, storage } from '../config';
import { convertTimestamps, removeUndefined, prepareForFirestore, buildTrashUpdate, buildRestoreUpdate, ensureVolumeRestored, ensureChapterRestored, ensureLessonRestored } from './_utils';
import { logAdminActivity } from './activity-log';
import type { MediaAsset, ContentStatus } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export const mediaCollection = collection(db, 'media');

export async function getMediaAssets(filters?: {
    type?: string;
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    status?: ContentStatus;
    tags?: string[];
    courseId?: string;
    includeDeleted?: boolean;
}): Promise<MediaAsset[]> {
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
    if (filters?.tags?.length) {
        const tags = filters.tags
            .map((t) => String(t || '').trim())
            .filter(Boolean)
            .slice(0, 10);
        if (tags.length === 1) {
            constraints.push(where('tags', 'array-contains', tags[0]));
        } else if (tags.length > 1) {
            constraints.push(where('tags', 'array-contains-any', tags));
        }
    }
    if (filters?.courseId) {
        constraints.push(where('courseId', '==', filters.courseId));
    }
    const q = query(mediaCollection, ...constraints);
    const snapshot = await getDocs(q);
    const assets = snapshot.docs.map(doc => ({
        ...convertTimestamps(doc.data()),
        id: doc.id,
    })) as MediaAsset[];
    const filtered = filters?.includeDeleted ? assets : assets.filter(a => a.isDeleted !== true);
    return filtered.sort((a, b) => {
        const aOrder = a.order ?? Number.MAX_SAFE_INTEGER;
        const bOrder = b.order ?? Number.MAX_SAFE_INTEGER;
        if (aOrder !== bOrder) return aOrder - bOrder;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
}

export async function getMediaAsset(id: string): Promise<MediaAsset | null> {
    const docRef = doc(db, 'media', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { ...convertTimestamps(docSnap.data()), id: docSnap.id } as MediaAsset;
}

export async function uploadMedia(
    file: File,
    metadata: Omit<MediaAsset, 'id' | 'url' | 'createdAt' | 'updatedAt' | 'fileSize' | 'mimeType'>,
    userId: string
): Promise<MediaAsset> {
    const fileId = uuidv4();
    const fileExtension = file.name.split('.').pop();
    const filePath = `media/${userId}/${fileId}.${fileExtension}`;
    const storageRef = ref(storage, filePath);

    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);

    const mediaData = removeUndefined({
        ...metadata,
        url,
        mimeType: file.type,
        fileSize: file.size,
        isDeleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: userId,
    });
    const docRef = await addDoc(mediaCollection, mediaData);

    logAdminActivity(userId, 'create', 'media', docRef.id, metadata.name).catch(console.error);

    return {
        ...metadata,
        id: docRef.id,
        url,
        mimeType: file.type,
        fileSize: file.size,
        createdAt: new Date(),
        updatedAt: new Date(),
    } as MediaAsset;
}

export async function createExternalMedia(
    data: Omit<MediaAsset, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>,
    userId: string
): Promise<string> {
    const mediaData = removeUndefined({
        ...data,
        isDeleted: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: userId,
    });
    const docRef = await addDoc(mediaCollection, mediaData);
    logAdminActivity(userId, 'create', 'media', docRef.id, data.name).catch(console.error);
    return docRef.id;
}

export async function updateMediaAsset(id: string, data: Partial<MediaAsset>, userId: string): Promise<void> {
    const docRef = doc(db, 'media', id);
    const updateData = removeUndefined({
        ...prepareForFirestore(data),
        updatedAt: serverTimestamp(),
    });
    await updateDoc(docRef, updateData);
    logAdminActivity(userId, 'update', 'media', id, data.name || '').catch(console.error);
}

export async function replaceMediaFile(
    id: string,
    newFile: File,
    userId: string
): Promise<{ url: string; mimeType: string; fileSize: number }> {
    const media = await getMediaAsset(id);
    if (!media) throw new Error('Media not found');

    if (media.url.includes('firebase') && !media.url.includes('youtube')) {
        try {
            const oldStorageRef = ref(storage, media.url);
            await deleteObject(oldStorageRef);
        } catch (e) {
            console.error('Error deleting old file from storage:', e);
        }
    }

    const fileId = uuidv4();
    const fileExtension = newFile.name.split('.').pop();
    const filePath = `media/${userId}/${fileId}.${fileExtension}`;
    const storageRef = ref(storage, filePath);

    await uploadBytes(storageRef, newFile);
    const url = await getDownloadURL(storageRef);

    const docRef = doc(db, 'media', id);
    await updateDoc(docRef, {
        url,
        mimeType: newFile.type,
        fileSize: newFile.size,
        updatedAt: serverTimestamp(),
    });

    await logAdminActivity(userId, 'update', 'media', id, `Replaced file: ${media.name}`);

    return { url, mimeType: newFile.type, fileSize: newFile.size };
}

export async function deleteMediaAsset(id: string, userId: string): Promise<void> {
    const media = await getMediaAsset(id);
    if (!media) return;
    const docRef = doc(db, 'media', id);
    await updateDoc(docRef, buildTrashUpdate(userId));
    await logAdminActivity(userId, 'delete', 'media', id, media.name);
}

export async function restoreMediaAsset(id: string, userId: string): Promise<void> {
    const media = await getMediaAsset(id);
    if (!media) return;
    if (media.lessonId) {
        await ensureLessonRestored(media.lessonId, userId);
    } else if (media.chapterId) {
        await ensureChapterRestored(media.chapterId, userId);
    } else if (media.volumeId) {
        await ensureVolumeRestored(media.volumeId, userId);
    }
    await updateDoc(doc(db, 'media', id), buildRestoreUpdate());
    await logAdminActivity(userId, 'update', 'media', id, media.name);
}

export async function purgeMediaAsset(id: string, userId: string): Promise<void> {
    const media = await getMediaAsset(id);
    if (!media) return;

    if (media.url.includes('firebase') && !media.url.includes('youtube')) {
        try {
            await deleteObject(ref(storage, media.url));
        } catch {
        }
    }

    const docRef = doc(db, 'media', id);
    await deleteDoc(docRef);
    await logAdminActivity(userId, 'delete', 'media', id, media.name);
}
