// ============================================
// COURSE TYPES
// Multi-language course definitions
// ============================================

/**
 * Course status for availability
 */
export type CourseStatus = 'active' | 'coming_soon' | 'archived';

/**
 * Course definition - represents a target language course
 * Each course contains its own set of Volumes, Chapters, Lessons, etc.
 */
export interface Course {
    id: string;              // Unique slug: 'en', 'fr', 'de'
    name: string;            // Display name: 'English', 'French'
    targetLanguage: string;  // ISO 639-1 code: 'en', 'fr', 'de'
    nativeName: string;      // Name in target language: 'Français', 'Deutsch'
    flag: string;            // Emoji flag: 🇺🇸, 🇫🇷, 🇩🇪
    description: string;     // Course description
    status: CourseStatus;
    order: number;           // Display order
    volumeCount?: number;    // Computed: number of volumes
    createdAt: Date;
    updatedAt: Date;
}

/**
 * User's enrollment in a course
 */
export interface CourseEnrollment {
    courseId: string;
    enrolledAt: Date;
    currentVolumeId?: string;
    currentChapterId?: string;
    lastAccessedAt?: Date;
}

/**
 * Course context for routing and data fetching
 */
export interface CourseContext {
    courseId: string;
    course: Course | null;
    isLoading: boolean;
    error?: string;
}
