/**
 * Firebase Migration Service
 * Handles data migrations for multi-language course support
 * Migrates ALL content: volumes, chapters, lessons, drills, quizzes, media, resources, users
 */

import {
    collection,
    doc,
    getDocs,
    writeBatch,
    serverTimestamp,
    addDoc,
} from 'firebase/firestore';
import { db } from './config';

// ============================================
// TYPES
// ============================================

export interface ContentStats {
    withoutCourseId: number;
    total: number;
}

export interface MigrationStats {
    volumes: ContentStats;
    chapters: ContentStats;
    lessons: ContentStats;
    drills: ContentStats;
    quizzes: ContentStats;
    media: ContentStats;
    resources: ContentStats;
    users: ContentStats;
    totalNeedsMigration: number;
    totalDocuments: number;
}

export type MigrationPhase = 
    | 'volumes' 
    | 'chapters' 
    | 'lessons' 
    | 'drills' 
    | 'quizzes' 
    | 'media' 
    | 'resources' 
    | 'users' 
    | 'complete';

export interface MigrationProgress {
    phase: MigrationPhase;
    processed: number;
    total: number;
    message: string;
}

export interface MigrationResult {
    success: boolean;
    volumesMigrated: number;
    chaptersMigrated: number;
    lessonsMigrated: number;
    drillsMigrated: number;
    quizzesMigrated: number;
    mediaMigrated: number;
    resourcesMigrated: number;
    usersMigrated: number;
    totalMigrated: number;
    errors: string[];
}

// ============================================
// COLLECTIONS
// ============================================

const COLLECTIONS = {
    volumes: collection(db, 'volumes'),
    chapters: collection(db, 'chapters'),
    lessons: collection(db, 'lessons'),
    drills: collection(db, 'drills'),
    quizzes: collection(db, 'quizzes'),
    media: collection(db, 'media'),
    resources: collection(db, 'resources'),
    users: collection(db, 'users'),
    activityLog: collection(db, 'adminActivityLog'),
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get stats for a single collection
 */
async function getCollectionStats(
    collectionRef: ReturnType<typeof collection>,
    fieldName: string = 'courseId'
): Promise<ContentStats> {
    const snapshot = await getDocs(collectionRef);
    const withoutField = snapshot.docs.filter((doc) => !doc.data()[fieldName]).length;
    return {
        withoutCourseId: withoutField,
        total: snapshot.size,
    };
}

/**
 * Migrate a collection to add courseId
 */
async function migrateCollection(
    collectionName: string,
    collectionRef: ReturnType<typeof collection>,
    courseId: string,
    onProgress?: (progress: MigrationProgress) => void,
    fieldName: string = 'courseId'
): Promise<{ migrated: number; errors: string[] }> {
    const errors: string[] = [];
    let migrated = 0;

    const snapshot = await getDocs(collectionRef);
    const docsToMigrate = snapshot.docs.filter((d) => !d.data()[fieldName]);
    const total = docsToMigrate.length;

    if (total === 0) {
        onProgress?.({
            phase: collectionName as MigrationPhase,
            processed: 0,
            total: 0,
            message: `No ${collectionName} need migration`,
        });
        return { migrated: 0, errors: [] };
    }

    onProgress?.({
        phase: collectionName as MigrationPhase,
        processed: 0,
        total,
        message: `Migrating ${total} ${collectionName}...`,
    });

    // Process in batches of 500 (Firestore limit)
    const BATCH_SIZE = 500;
    for (let i = 0; i < docsToMigrate.length; i += BATCH_SIZE) {
        const batchDocs = docsToMigrate.slice(i, i + BATCH_SIZE);
        const batch = writeBatch(db);

        for (const docSnapshot of batchDocs) {
            try {
                const docRef = doc(db, collectionName, docSnapshot.id);
                batch.update(docRef, {
                    [fieldName]: courseId,
                    updatedAt: serverTimestamp(),
                });
                migrated++;
            } catch (err) {
                errors.push(`${collectionName}/${docSnapshot.id}: ${err instanceof Error ? err.message : 'Unknown error'}`);
            }
        }

        await batch.commit();

        onProgress?.({
            phase: collectionName as MigrationPhase,
            processed: Math.min(i + BATCH_SIZE, total),
            total,
            message: `Migrated ${Math.min(i + BATCH_SIZE, total)} of ${total} ${collectionName}`,
        });
    }

    return { migrated, errors };
}

// ============================================
// MIGRATION STATS
// ============================================

/**
 * Get counts of ALL documents that need migration
 */
export async function getMigrationStats(): Promise<MigrationStats> {
    const [volumes, chapters, lessons, drills, quizzes, media, resources, users] = await Promise.all([
        getCollectionStats(COLLECTIONS.volumes),
        getCollectionStats(COLLECTIONS.chapters),
        getCollectionStats(COLLECTIONS.lessons),
        getCollectionStats(COLLECTIONS.drills),
        getCollectionStats(COLLECTIONS.quizzes),
        getCollectionStats(COLLECTIONS.media),
        getCollectionStats(COLLECTIONS.resources),
        getCollectionStats(COLLECTIONS.users, 'enrolledCourses').then(stats => ({
            // For users, check enrolledCourses array
            withoutCourseId: stats.withoutCourseId,
            total: stats.total,
        })),
    ]);

    // Re-check users properly (enrolledCourses is an array)
    const usersSnapshot = await getDocs(COLLECTIONS.users);
    const usersWithoutEnrollment = usersSnapshot.docs.filter(
        (doc) => !doc.data().enrolledCourses || doc.data().enrolledCourses.length === 0
    ).length;

    const userStats: ContentStats = {
        withoutCourseId: usersWithoutEnrollment,
        total: usersSnapshot.size,
    };

    const totalNeedsMigration = 
        volumes.withoutCourseId + 
        chapters.withoutCourseId + 
        lessons.withoutCourseId + 
        drills.withoutCourseId + 
        quizzes.withoutCourseId + 
        media.withoutCourseId + 
        resources.withoutCourseId + 
        userStats.withoutCourseId;

    const totalDocuments = 
        volumes.total + 
        chapters.total + 
        lessons.total + 
        drills.total + 
        quizzes.total + 
        media.total + 
        resources.total + 
        userStats.total;

    return {
        volumes,
        chapters,
        lessons,
        drills,
        quizzes,
        media,
        resources,
        users: userStats,
        totalNeedsMigration,
        totalDocuments,
    };
}

// ============================================
// INDIVIDUAL MIGRATIONS (exported for flexibility)
// ============================================

export async function migrateVolumesToCourse(
    courseId: string,
    onProgress?: (progress: MigrationProgress) => void
) {
    return migrateCollection('volumes', COLLECTIONS.volumes, courseId, onProgress);
}

export async function migrateChaptersToCourse(
    courseId: string,
    onProgress?: (progress: MigrationProgress) => void
) {
    return migrateCollection('chapters', COLLECTIONS.chapters, courseId, onProgress);
}

export async function migrateLessonsToCourse(
    courseId: string,
    onProgress?: (progress: MigrationProgress) => void
) {
    return migrateCollection('lessons', COLLECTIONS.lessons, courseId, onProgress);
}

export async function migrateDrillsToCourse(
    courseId: string,
    onProgress?: (progress: MigrationProgress) => void
) {
    return migrateCollection('drills', COLLECTIONS.drills, courseId, onProgress);
}

export async function migrateQuizzesToCourse(
    courseId: string,
    onProgress?: (progress: MigrationProgress) => void
) {
    return migrateCollection('quizzes', COLLECTIONS.quizzes, courseId, onProgress);
}

export async function migrateMediaToCourse(
    courseId: string,
    onProgress?: (progress: MigrationProgress) => void
) {
    return migrateCollection('media', COLLECTIONS.media, courseId, onProgress);
}

export async function migrateResourcesToCourse(
    courseId: string,
    onProgress?: (progress: MigrationProgress) => void
) {
    return migrateCollection('resources', COLLECTIONS.resources, courseId, onProgress);
}

export async function migrateUsersToEnrollment(
    courseId: string,
    onProgress?: (progress: MigrationProgress) => void
): Promise<{ migrated: number; errors: string[] }> {
    const errors: string[] = [];
    let migrated = 0;

    const snapshot = await getDocs(COLLECTIONS.users);
    const usersToMigrate = snapshot.docs.filter(
        (doc) => !doc.data().enrolledCourses || doc.data().enrolledCourses.length === 0
    );
    const total = usersToMigrate.length;

    if (total === 0) {
        onProgress?.({
            phase: 'users',
            processed: 0,
            total: 0,
            message: 'No users need migration',
        });
        return { migrated: 0, errors: [] };
    }

    onProgress?.({
        phase: 'users',
        processed: 0,
        total,
        message: `Migrating ${total} users...`,
    });

    const BATCH_SIZE = 500;
    for (let i = 0; i < usersToMigrate.length; i += BATCH_SIZE) {
        const batchDocs = usersToMigrate.slice(i, i + BATCH_SIZE);
        const batch = writeBatch(db);

        for (const userDoc of batchDocs) {
            try {
                const docRef = doc(db, 'users', userDoc.id);
                batch.update(docRef, {
                    enrolledCourses: [courseId],
                    activeCourseId: courseId,
                    updatedAt: serverTimestamp(),
                });
                migrated++;
            } catch (err) {
                errors.push(`users/${userDoc.id}: ${err instanceof Error ? err.message : 'Unknown error'}`);
            }
        }

        await batch.commit();

        onProgress?.({
            phase: 'users',
            processed: Math.min(i + BATCH_SIZE, total),
            total,
            message: `Migrated ${Math.min(i + BATCH_SIZE, total)} of ${total} users`,
        });
    }

    return { migrated, errors };
}

// ============================================
// FULL MIGRATION
// ============================================

/**
 * Run the complete migration to add courseId to ALL content and enrollment to all users
 */
export async function runFullMigration(
    courseId: string,
    adminUserId: string,
    onProgress?: (progress: MigrationProgress) => void
): Promise<MigrationResult> {
    const allErrors: string[] = [];
    const results = {
        volumesMigrated: 0,
        chaptersMigrated: 0,
        lessonsMigrated: 0,
        drillsMigrated: 0,
        quizzesMigrated: 0,
        mediaMigrated: 0,
        resourcesMigrated: 0,
        usersMigrated: 0,
    };

    try {
        // Phase 1: Volumes
        onProgress?.({ phase: 'volumes', processed: 0, total: 0, message: 'Starting volume migration...' });
        const volumeResult = await migrateVolumesToCourse(courseId, onProgress);
        results.volumesMigrated = volumeResult.migrated;
        allErrors.push(...volumeResult.errors);

        // Phase 2: Chapters
        onProgress?.({ phase: 'chapters', processed: 0, total: 0, message: 'Starting chapter migration...' });
        const chapterResult = await migrateChaptersToCourse(courseId, onProgress);
        results.chaptersMigrated = chapterResult.migrated;
        allErrors.push(...chapterResult.errors);

        // Phase 3: Lessons
        onProgress?.({ phase: 'lessons', processed: 0, total: 0, message: 'Starting lesson migration...' });
        const lessonResult = await migrateLessonsToCourse(courseId, onProgress);
        results.lessonsMigrated = lessonResult.migrated;
        allErrors.push(...lessonResult.errors);

        // Phase 4: Drills
        onProgress?.({ phase: 'drills', processed: 0, total: 0, message: 'Starting drill migration...' });
        const drillResult = await migrateDrillsToCourse(courseId, onProgress);
        results.drillsMigrated = drillResult.migrated;
        allErrors.push(...drillResult.errors);

        // Phase 5: Quizzes
        onProgress?.({ phase: 'quizzes', processed: 0, total: 0, message: 'Starting quiz migration...' });
        const quizResult = await migrateQuizzesToCourse(courseId, onProgress);
        results.quizzesMigrated = quizResult.migrated;
        allErrors.push(...quizResult.errors);

        // Phase 6: Media
        onProgress?.({ phase: 'media', processed: 0, total: 0, message: 'Starting media migration...' });
        const mediaResult = await migrateMediaToCourse(courseId, onProgress);
        results.mediaMigrated = mediaResult.migrated;
        allErrors.push(...mediaResult.errors);

        // Phase 7: Resources
        onProgress?.({ phase: 'resources', processed: 0, total: 0, message: 'Starting resource migration...' });
        const resourceResult = await migrateResourcesToCourse(courseId, onProgress);
        results.resourcesMigrated = resourceResult.migrated;
        allErrors.push(...resourceResult.errors);

        // Phase 8: Users
        onProgress?.({ phase: 'users', processed: 0, total: 0, message: 'Starting user migration...' });
        const userResult = await migrateUsersToEnrollment(courseId, onProgress);
        results.usersMigrated = userResult.migrated;
        allErrors.push(...userResult.errors);

        const totalMigrated = 
            results.volumesMigrated + 
            results.chaptersMigrated + 
            results.lessonsMigrated + 
            results.drillsMigrated + 
            results.quizzesMigrated + 
            results.mediaMigrated + 
            results.resourcesMigrated + 
            results.usersMigrated;

        // Log the migration activity
        await addDoc(COLLECTIONS.activityLog, {
            userId: adminUserId,
            action: 'update',
            entityType: 'settings',
            entityId: 'migration',
            entityTitle: `Full multi-course migration to '${courseId}'`,
            changes: {
                volumes: { old: 0, new: results.volumesMigrated },
                chapters: { old: 0, new: results.chaptersMigrated },
                lessons: { old: 0, new: results.lessonsMigrated },
                drills: { old: 0, new: results.drillsMigrated },
                quizzes: { old: 0, new: results.quizzesMigrated },
                media: { old: 0, new: results.mediaMigrated },
                resources: { old: 0, new: results.resourcesMigrated },
                users: { old: 0, new: results.usersMigrated },
            },
            timestamp: serverTimestamp(),
        });

        onProgress?.({
            phase: 'complete',
            processed: totalMigrated,
            total: totalMigrated,
            message: `Migration complete: ${totalMigrated} documents migrated`,
        });

        return {
            success: allErrors.length === 0,
            ...results,
            totalMigrated,
            errors: allErrors,
        };
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown migration error';
        allErrors.push(errorMessage);

        const totalMigrated = 
            results.volumesMigrated + 
            results.chaptersMigrated + 
            results.lessonsMigrated + 
            results.drillsMigrated + 
            results.quizzesMigrated + 
            results.mediaMigrated + 
            results.resourcesMigrated + 
            results.usersMigrated;

        return {
            success: false,
            ...results,
            totalMigrated,
            errors: allErrors,
        };
    }
}
