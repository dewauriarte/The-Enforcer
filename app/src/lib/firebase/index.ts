export { auth, db, storage, googleProvider } from './config';
export { AuthProvider, useAuth } from './auth';

// Session management
export {
    startSession,
    endSession,
    updateSessionMetrics,
    getSession,
    getUserSessions,
    getTodaySessionStats,
    getWeeklyStats,
    addAttempt,
    getSessionAttempts,
} from './sessions';

// Progress tracking
export {
    recordProgress,
    getUserProgress,
    recordQuizAttempt,
    getUserQuizAttempts,
    recordDrillAttempt,
    getUserDrillAttempts,
    getUserStats,
    updateUserStats,
    addPoints,
    incrementStreak,
    getAchievements,
    getUserAchievements,
    unlockAchievement,
    addInputTime,
    getTotalInputHours,
} from './progress';

// Content fetching
export {
    getPublishedVolumes,
    getVolumeById,
    getVolumeChapters,
    getChapterById,
    getChapterLessons,
    getLessonById,
    getDrillsByVolume,
    getDrillById,
    getAllPublishedDrills,
    getQuizzesByVolume,
    getQuizById,
    getAllPublishedQuizzes,
    getResourcesByLevel,
    getResourcesByVolume,
    getCardsForReview,
    getNewCards,
    getMediaByType,
} from './content';

// Course management (Multi-language support)
export {
    getCourses,
    getCourse,
    getActiveCourses,
    createCourse,
    updateCourse,
    deleteCourse,
    seedEnglishCourse,
    ENGLISH_COURSE,
    COMING_SOON_COURSES,
} from './courses';

// Data migration (Multi-language support)
export {
    getMigrationStats,
    migrateVolumesToCourse,
    migrateChaptersToCourse,
    migrateLessonsToCourse,
    migrateDrillsToCourse,
    migrateQuizzesToCourse,
    migrateMediaToCourse,
    migrateResourcesToCourse,
    migrateUsersToEnrollment,
    runFullMigration,
    type MigrationStats,
    type MigrationProgress,
    type MigrationResult,
} from './migration';
