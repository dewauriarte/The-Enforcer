/**
 * Firebase Content Assignments Service Layer
 * CRUD operations for content assignments (linking quizzes, drills, resources, etc. to curriculum)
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
    Timestamp,
    DocumentData,
    writeBatch,
} from 'firebase/firestore';
import { db } from './config';
import type {
    ContentAssignment,
    CreateContentAssignmentInput,
    UpdateContentAssignmentInput,
    ContentAssignmentFilters,
    DisplayPhase,
    AssignableContentType,
} from '@/types';

// ============================================
// UTILITY FUNCTIONS
// ============================================

const convertTimestamps = <T extends DocumentData>(data: T): T => {
    const result = { ...data } as Record<string, unknown>;
    for (const key in result) {
        const value = result[key];
        if (value && typeof value === 'object' && 'toDate' in value) {
            result[key] = (value as Timestamp).toDate();
        }
    }
    return result as T;
};

const prepareForFirestore = <T extends Record<string, unknown>>(data: T): Partial<T> => {
    const cleaned = removeUndefined(data);
    for (const key in cleaned) {
        if (cleaned[key] instanceof Date) {
            (cleaned as Record<string, unknown>)[key] = Timestamp.fromDate(cleaned[key] as Date);
        }
    }
    return cleaned;
};

const removeUndefined = <T extends Record<string, unknown>>(obj: T): Partial<T> => {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
        if (value !== undefined) {
            if (value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
                result[key] = removeUndefined(value as Record<string, unknown>);
            } else {
                result[key] = value;
            }
        }
    }
    return result as Partial<T>;
};

// ============================================
// COLLECTION REFERENCE
// ============================================

const COLLECTION_NAME = 'content_assignments';
const assignmentsCollection = collection(db, COLLECTION_NAME);

// ============================================
// CREATE
// ============================================

/**
 * Create a new content assignment
 */
export async function createContentAssignment(
    input: CreateContentAssignmentInput,
    userId: string
): Promise<ContentAssignment> {
    const now = new Date();
    
    // Get the max order for this phase and location
    const existingAssignments = await getContentAssignments({
        volumeId: input.volumeId,
        chapterId: input.chapterId,
        lessonId: input.lessonId,
        displayPhase: input.displayPhase,
    });
    
    const maxOrder = existingAssignments.reduce((max, a) => Math.max(max, a.order), -1);
    
    const assignmentData = {
        contentType: input.contentType,
        contentId: input.contentId,
        contentTitle: input.contentTitle,
        contentSubtype: input.contentSubtype || null,
        
        assignedTo: input.assignedTo,
        volumeId: input.volumeId,
        chapterId: input.chapterId || null,
        lessonId: input.lessonId || null,
        courseId: input.courseId || null,
        
        displayPhase: input.displayPhase,
        displayAfterPage: input.displayAfterPage ?? null,
        
        isRequired: input.isRequired ?? false,
        order: input.order ?? maxOrder + 1,
        
        title: input.title || null,
        description: input.description || null,
        
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
    };
    
    const docRef = await addDoc(
        assignmentsCollection,
        prepareForFirestore(assignmentData as unknown as Record<string, unknown>)
    );
    
    return {
        id: docRef.id,
        ...assignmentData,
    } as ContentAssignment;
}

// ============================================
// READ
// ============================================

/**
 * Get a single content assignment by ID
 */
export async function getContentAssignment(id: string): Promise<ContentAssignment | null> {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
        return null;
    }
    
    return convertTimestamps({
        id: docSnap.id,
        ...docSnap.data(),
    }) as ContentAssignment;
}

/**
 * Get content assignments with filters
 */
export async function getContentAssignments(
    filters: ContentAssignmentFilters = {}
): Promise<ContentAssignment[]> {
    const constraints = [];
    
    // Filter by location
    if (filters.volumeId) {
        constraints.push(where('volumeId', '==', filters.volumeId));
    }
    if (filters.chapterId) {
        constraints.push(where('chapterId', '==', filters.chapterId));
    }
    if (filters.lessonId) {
        constraints.push(where('lessonId', '==', filters.lessonId));
    }
    if (filters.courseId) {
        constraints.push(where('courseId', '==', filters.courseId));
    }
    
    // Filter by assignment level
    if (filters.assignedTo) {
        constraints.push(where('assignedTo', '==', filters.assignedTo));
    }
    
    // Filter by content type
    if (filters.contentType) {
        constraints.push(where('contentType', '==', filters.contentType));
    }
    
    // Filter by display phase
    if (filters.displayPhase) {
        constraints.push(where('displayPhase', '==', filters.displayPhase));
    }
    
    // Filter by required
    if (filters.isRequired !== undefined) {
        constraints.push(where('isRequired', '==', filters.isRequired));
    }
    
    // Exclude deleted unless specified
    if (!filters.includeDeleted) {
        constraints.push(where('isDeleted', '==', false));
    }
    
    // Order by order field
    constraints.push(orderBy('order', 'asc'));
    
    const q = query(assignmentsCollection, ...constraints);
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => convertTimestamps({
        id: doc.id,
        ...doc.data(),
    })) as ContentAssignment[];
}

/**
 * Get all assignments for a volume (including chapters and lessons within)
 */
export async function getVolumeAssignments(volumeId: string): Promise<ContentAssignment[]> {
    return getContentAssignments({ volumeId });
}

/**
 * Get assignments specifically assigned to a volume level (not chapters/lessons)
 */
export async function getVolumeLevelAssignments(volumeId: string): Promise<ContentAssignment[]> {
    return getContentAssignments({ volumeId, assignedTo: 'volume' });
}

/**
 * Get assignments for a specific chapter
 */
export async function getChapterAssignments(chapterId: string): Promise<ContentAssignment[]> {
    return getContentAssignments({ chapterId, assignedTo: 'chapter' });
}

/**
 * Get assignments for a specific lesson
 */
export async function getLessonAssignments(lessonId: string): Promise<ContentAssignment[]> {
    return getContentAssignments({ lessonId, assignedTo: 'lesson' });
}

// ============================================
// UPDATE
// ============================================

/**
 * Update a content assignment
 */
export async function updateContentAssignment(
    id: string,
    updates: UpdateContentAssignmentInput
): Promise<void> {
    const docRef = doc(db, COLLECTION_NAME, id);
    
    const updateData = {
        ...updates,
        updatedAt: new Date(),
    };
    
    await updateDoc(docRef, prepareForFirestore(updateData as unknown as Record<string, unknown>));
}

/**
 * Reorder assignments within a phase
 */
export async function reorderContentAssignments(
    assignments: { id: string; order: number }[]
): Promise<void> {
    const batch = writeBatch(db);
    const now = new Date();
    
    for (const { id, order } of assignments) {
        const docRef = doc(db, COLLECTION_NAME, id);
        batch.update(docRef, {
            order,
            updatedAt: Timestamp.fromDate(now),
        });
    }
    
    await batch.commit();
}

/**
 * Move an assignment to a different phase
 */
export async function moveAssignmentToPhase(
    id: string,
    newPhase: DisplayPhase,
    displayAfterPage?: number
): Promise<void> {
    await updateContentAssignment(id, {
        displayPhase: newPhase,
        displayAfterPage: newPhase === 'during' ? displayAfterPage : null,
    });
}

// ============================================
// DELETE
// ============================================

/**
 * Soft delete a content assignment
 */
export async function deleteContentAssignment(
    id: string,
    userId: string
): Promise<void> {
    const docRef = doc(db, COLLECTION_NAME, id);
    
    await updateDoc(docRef, {
        isDeleted: true,
        deletedAt: Timestamp.fromDate(new Date()),
        deletedBy: userId,
        updatedAt: Timestamp.fromDate(new Date()),
    });
}

/**
 * Permanently delete a content assignment
 */
export async function permanentlyDeleteContentAssignment(id: string): Promise<void> {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
}

/**
 * Delete all assignments for a specific content item
 * (e.g., when a quiz is deleted, remove all its assignments)
 */
export async function deleteAssignmentsForContent(
    contentType: AssignableContentType,
    contentId: string,
    userId: string
): Promise<void> {
    const assignments = await getContentAssignments({
        contentType,
        includeDeleted: false,
    });
    
    const toDelete = assignments.filter(a => a.contentId === contentId);
    
    const batch = writeBatch(db);
    const now = Timestamp.fromDate(new Date());
    
    for (const assignment of toDelete) {
        const docRef = doc(db, COLLECTION_NAME, assignment.id);
        batch.update(docRef, {
            isDeleted: true,
            deletedAt: now,
            deletedBy: userId,
            updatedAt: now,
        });
    }
    
    await batch.commit();
}

/**
 * Delete all assignments for a curriculum item
 * (e.g., when a lesson is deleted, remove all assignments to that lesson)
 */
export async function deleteAssignmentsForCurriculum(
    level: 'volume' | 'chapter' | 'lesson',
    id: string,
    userId: string
): Promise<void> {
    let assignments: ContentAssignment[];
    
    switch (level) {
        case 'volume':
            assignments = await getVolumeAssignments(id);
            break;
        case 'chapter':
            assignments = await getChapterAssignments(id);
            break;
        case 'lesson':
            assignments = await getLessonAssignments(id);
            break;
    }
    
    const batch = writeBatch(db);
    const now = Timestamp.fromDate(new Date());
    
    for (const assignment of assignments) {
        const docRef = doc(db, COLLECTION_NAME, assignment.id);
        batch.update(docRef, {
            isDeleted: true,
            deletedAt: now,
            deletedBy: userId,
            updatedAt: now,
        });
    }
    
    await batch.commit();
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Check if content is already assigned to a location
 */
export async function isContentAssigned(
    contentType: AssignableContentType,
    contentId: string,
    volumeId?: string,
    chapterId?: string,
    lessonId?: string
): Promise<boolean> {
    const assignments = await getContentAssignments({
        volumeId,
        chapterId,
        lessonId,
    });
    
    return assignments.some(
        a => a.contentType === contentType && a.contentId === contentId
    );
}

/**
 * Get assignment count by content type for a location
 */
export async function getAssignmentCounts(
    volumeId?: string,
    chapterId?: string,
    lessonId?: string
): Promise<Record<AssignableContentType, number>> {
    const assignments = await getContentAssignments({
        volumeId,
        chapterId,
        lessonId,
    });
    
    const counts: Record<AssignableContentType, number> = {
        quiz: 0,
        drill: 0,
        resource: 0,
        media: 0,
        perform_task: 0,
        minigame: 0,
    };
    
    for (const assignment of assignments) {
        counts[assignment.contentType]++;
    }
    
    return counts;
}
