// ============================================
// CONTENT ASSIGNMENT SYSTEM
// ============================================
// Allows assigning quizzes, drills, resources, media, and perform tasks
// to volumes, chapters, and lessons with timing control.

/**
 * Display phase determines WHEN the content appears in the lesson flow:
 * - 'before': Before the main content (pre-assessment, introduction)
 * - 'during': Intercalated between content pages
 * - 'after': After all content pages (final exam, review)
 */
export type DisplayPhase = 'before' | 'during' | 'after';

/**
 * Types of content that can be assigned
 */
export type AssignableContentType = 
    | 'quiz' 
    | 'drill' 
    | 'resource' 
    | 'media' 
    | 'perform_task'
    | 'minigame';

/**
 * Where the content is assigned (curriculum level)
 */
export type AssignmentLevel = 'volume' | 'chapter' | 'lesson';

/**
 * ContentAssignment - Links any assignable content to a curriculum item
 * with timing and display configuration.
 * 
 * Stored in Firebase collection: 'content_assignments'
 */
export interface ContentAssignment {
    id: string;
    
    // What content is being assigned
    contentType: AssignableContentType;
    contentId: string;              // ID of the quiz/drill/resource/media/perform_task
    
    // Denormalized content info for display (updated on assignment)
    contentTitle: string;           // Cached title for quick display
    contentSubtype?: string;        // e.g., quiz type, drill type, resource type
    
    // Where it's assigned (curriculum level)
    assignedTo: AssignmentLevel;    // 'volume' | 'chapter' | 'lesson'
    volumeId: string;               // Always required (parent volume)
    chapterId?: string;             // Required if assignedTo is 'chapter' or 'lesson'
    lessonId?: string;              // Required if assignedTo is 'lesson'
    courseId?: string;              // For multi-course support
    
    // When it appears in the content flow
    displayPhase: DisplayPhase;     // 'before' | 'during' | 'after'
    displayAfterPage?: number;      // If displayPhase='during', show after this page (0-indexed)
    
    // Configuration
    isRequired: boolean;            // Must complete to proceed
    order: number;                  // Order within the same phase
    
    // Optional display settings
    title?: string;                 // Override display title
    description?: string;           // Additional context for the user
    
    // Soft delete
    isDeleted?: boolean;
    deletedAt?: Date | null;
    deletedBy?: string | null;
    
    // Timestamps
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

/**
 * CreateContentAssignmentInput - Data needed to create a new assignment
 */
export interface CreateContentAssignmentInput {
    contentType: AssignableContentType;
    contentId: string;
    contentTitle: string;
    contentSubtype?: string;
    
    assignedTo: AssignmentLevel;
    volumeId: string;
    chapterId?: string;
    lessonId?: string;
    courseId?: string;
    
    displayPhase: DisplayPhase;
    displayAfterPage?: number;
    
    isRequired?: boolean;
    order?: number;
    title?: string;
    description?: string;
}

/**
 * UpdateContentAssignmentInput - Partial data for updating an assignment
 */
export interface UpdateContentAssignmentInput {
    displayPhase?: DisplayPhase;
    displayAfterPage?: number | null;
    isRequired?: boolean;
    order?: number;
    title?: string;
    description?: string;
}

/**
 * ContentAssignmentFilters - Query filters for fetching assignments
 */
export interface ContentAssignmentFilters {
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    courseId?: string;
    assignedTo?: AssignmentLevel;
    contentType?: AssignableContentType;
    displayPhase?: DisplayPhase;
    isRequired?: boolean;
    includeDeleted?: boolean;
}

/**
 * GroupedAssignments - Assignments grouped by display phase for rendering
 */
export interface GroupedAssignments {
    before: ContentAssignment[];
    during: ContentAssignment[];  // Sorted by displayAfterPage, then order
    after: ContentAssignment[];
}

/**
 * Helper function to group assignments by phase
 */
export function groupAssignmentsByPhase(assignments: ContentAssignment[]): GroupedAssignments {
    const grouped: GroupedAssignments = {
        before: [],
        during: [],
        after: [],
    };
    
    for (const assignment of assignments) {
        grouped[assignment.displayPhase].push(assignment);
    }
    
    // Sort each group by order
    grouped.before.sort((a, b) => a.order - b.order);
    grouped.after.sort((a, b) => a.order - b.order);
    
    // Sort 'during' by displayAfterPage first, then by order
    grouped.during.sort((a, b) => {
        const pageA = a.displayAfterPage ?? 0;
        const pageB = b.displayAfterPage ?? 0;
        if (pageA !== pageB) return pageA - pageB;
        return a.order - b.order;
    });
    
    return grouped;
}

/**
 * Get assignments that should appear after a specific page
 */
export function getAssignmentsAfterPage(
    assignments: ContentAssignment[], 
    pageIndex: number
): ContentAssignment[] {
    return assignments
        .filter(a => a.displayPhase === 'during' && a.displayAfterPage === pageIndex)
        .sort((a, b) => a.order - b.order);
}

/**
 * Display labels for phases (for UI)
 */
export const DISPLAY_PHASE_LABELS: Record<DisplayPhase, { label: string; description: string; color: string }> = {
    before: {
        label: 'Antes del contenido',
        description: 'Se muestra antes de las páginas de contenido',
        color: 'text-green-400',
    },
    during: {
        label: 'Durante el contenido',
        description: 'Se intercala entre las páginas de contenido',
        color: 'text-yellow-400',
    },
    after: {
        label: 'Después del contenido',
        description: 'Se muestra después de todas las páginas',
        color: 'text-red-400',
    },
};

/**
 * Display labels for content types (for UI)
 */
export const CONTENT_TYPE_LABELS: Record<AssignableContentType, { label: string; icon: string; color: string }> = {
    quiz: {
        label: 'Quiz',
        icon: 'HelpCircle',
        color: 'text-purple-400',
    },
    drill: {
        label: 'Drill',
        icon: 'Zap',
        color: 'text-orange-400',
    },
    resource: {
        label: 'Recurso',
        icon: 'Globe',
        color: 'text-blue-400',
    },
    media: {
        label: 'Media',
        icon: 'Image',
        color: 'text-pink-400',
    },
    perform_task: {
        label: 'Perform Task',
        icon: 'Mic',
        color: 'text-cyan-400',
    },
    minigame: {
        label: 'Minigame',
        icon: 'Gamepad2',
        color: 'text-emerald-400',
    },
};
