// ============================================
// COURSE FIREBASE FUNCTIONS
// CRUD operations for the Course collection
// ============================================

import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import type { Course, CourseStatus } from '@/types';

const COLLECTION = 'courses';

// ============================================
// READ OPERATIONS
// ============================================

/**
 * Get all courses ordered by display order
 */
export async function getCourses(
    options?: { status?: CourseStatus }
): Promise<Course[]> {
    let q = query(
        collection(db, COLLECTION),
        orderBy('order', 'asc')
    );

    if (options?.status) {
        q = query(
            collection(db, COLLECTION),
            where('status', '==', options.status),
            orderBy('order', 'asc')
        );
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as Course[];
}

/**
 * Get a single course by ID
 */
export async function getCourse(courseId: string): Promise<Course | null> {
    const docRef = doc(db, COLLECTION, courseId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) return null;

    const data = docSnap.data();
    return {
        id: docSnap.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
    } as Course;
}

/**
 * Get active courses only (for user selection)
 */
export async function getActiveCourses(): Promise<Course[]> {
    return getCourses({ status: 'active' });
}

// ============================================
// WRITE OPERATIONS
// ============================================

/**
 * Create a new course
 */
export async function createCourse(
    data: Omit<Course, 'createdAt' | 'updatedAt'>
): Promise<string> {
    const docRef = doc(db, COLLECTION, data.id);

    await setDoc(docRef, {
        ...data,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    });

    return data.id;
}

/**
 * Update an existing course
 */
export async function updateCourse(
    courseId: string,
    data: Partial<Omit<Course, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
    const docRef = doc(db, COLLECTION, courseId);

    await updateDoc(docRef, {
        ...data,
        updatedAt: Timestamp.now(),
    });
}

/**
 * Delete a course
 */
export async function deleteCourse(courseId: string): Promise<void> {
    const docRef = doc(db, COLLECTION, courseId);
    await deleteDoc(docRef);
}

// ============================================
// SEED DATA
// ============================================

/**
 * Initial English course data
 */
export const ENGLISH_COURSE: Omit<Course, 'createdAt' | 'updatedAt'> = {
    id: 'en',
    name: 'English',
    targetLanguage: 'en',
    nativeName: 'English',
    flag: '🇺🇸',
    description: 'Master English with the DLI/FSI military protocol. Brutal efficiency, zero compromise.',
    status: 'active',
    order: 1,
};

/**
 * Future courses (coming soon)
 */
export const COMING_SOON_COURSES: Omit<Course, 'createdAt' | 'updatedAt'>[] = [
    {
        id: 'fr',
        name: 'French',
        targetLanguage: 'fr',
        nativeName: 'Français',
        flag: '🇫🇷',
        description: 'Maîtrisez le français avec le protocole militaire DLI/FSI.',
        status: 'coming_soon',
        order: 2,
    },
    {
        id: 'de',
        name: 'German',
        targetLanguage: 'de',
        nativeName: 'Deutsch',
        flag: '🇩🇪',
        description: 'Meistern Sie Deutsch mit dem DLI/FSI-Militärprotokoll.',
        status: 'coming_soon',
        order: 3,
    },
];

/**
 * Seed the English course (run once during migration)
 */
export async function seedEnglishCourse(): Promise<void> {
    const existing = await getCourse('en');
    if (existing) {
        console.log('English course already exists');
        return;
    }

    await createCourse(ENGLISH_COURSE);
    console.log('English course created successfully');
}
