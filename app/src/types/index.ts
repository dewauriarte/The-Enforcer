// ============================================
// RE-EXPORTS FROM MODULAR TYPE FILES
// ============================================
export * from './course';
export * from './content-assignment';

// User roles in the system
export type UserRole = 'RECRUIT' | 'COMMANDER';

// CEFR levels
export type CEFRLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

// Session modes (from plan-maestro)
export type SessionMode = 'ACQUIRE' | 'FORGE' | 'PERFORM' | 'acquire' | 'forge' | 'perform';

export type AIScreenType =
    | 'quiz'
    | 'drill'
    | 'perform'
    | 'minigame'
    | 'adaptive_quiz'
    | 'feedback'
    | 'general';

export type AIOutputPolicy =
    | 'monolingual_target'
    | 'bilingual_support'
    | 'translation_first'
    | 'coach_native';

export interface AIRequestContext {
    courseId?: string;
    targetLanguage?: string;
    nativeLanguage?: string;
    screenType?: AIScreenType;
    outputPolicy?: AIOutputPolicy;
}

export type ScreenLanguagePolicyMap = Partial<Record<AIScreenType, AIOutputPolicy>>;

// Activity types for ACQUIRE mode (passive input)
export type AcquireActivityType =
    | 'listening'        // Podcasts, audiobooks with transcription
    | 'reading'          // Articles, graded readers, subtitles
    | 'extraction'       // Identify and save new chunks/vocabulary
    | 'video_library'    // Video lessons with comprehension
    | 'text_resources';  // Text-based learning materials

// Activity types for FORGE mode (active practice)
// Complete mapping from DrillType for automatic derivation
export type ForgeActivityType =
    // Military FSI/DLI drill types
    | 'speed_drill'          // 5 seconds per response, zero latency
    | 'pattern_drill'        // 100-500 reps, total automatization
    | 'substitution_drill'   // Change ONE element maintaining structure
    | 'transformation_drill' // Affirmative ↔ Negative ↔ Question
    | 'backward_buildup'     // Build long phrases from the end
    | 'expansion_drill'      // Add elements progressively to sentences
    | 'chain_drill'          // Each answer becomes next cue (20+ exchanges)
    // Standard active practice types
    | 'minimal_pairs'        // Audio discrimination (ship/sheep)
    | 'fill_gap'             // Complete sentences with missing words
    | 'translation'          // Translate ES → EN
    | 'error_correction'     // Find and fix grammatical errors
    | 'ordering'             // Arrange words/sentences in correct order
    | 'multiple_choice'      // Standard multiple choice drills
    | 'free_response'        // Open text answer
    | 'ai_analysis'          // Free response with brutal AI correction
    | 'srs_review';          // Spaced repetition with FSRS

// Activity types for PERFORM mode (production under pressure)
export type PerformActivityType =
    | 'speaking_task'   // Timed oral response with transcription + AI analysis
    | 'writing_task';   // Timed writing with exhaustive correction

// Error categories for Error Bank
export type ErrorCategory =
    | 'articles'
    | 'prepositions'
    | 'tense'
    | 'word_order'
    | 'collocation'
    | 'pronunciation'
    | 'register'
    | 'cohesion'
    | 'other';

// Notifications
export interface AppNotification {
    id: string;
    type: 'announcement' | 'personal' | 'system';
    title: string;
    message: string;
    broadcastId?: string;
    targetUserId?: string; // 'global' or undefined = global
    createdAt: Date;
    createdBy: string;
    read: boolean;
    readAt?: Date;
}

// User document in Firestore
export interface User {
    id: string;
    email: string;
    displayName: string;
    name?: string;
    photoURL?: string;
    role: UserRole;

    // Multi-course enrollment (Phase 1) - Optional for backwards compat, defaults to ['en']
    enrolledCourses?: string[];   // Course IDs: ['en', 'fr']
    activeCourseId?: string;      // Last active course: 'en'
    activeCourses?: string[];     // Course IDs with access enabled
    nativeLanguage?: string;      // Learner L1 (ISO 639-1): 'es', 'pt', 'de', etc.
    screenLanguagePolicies?: ScreenLanguagePolicyMap;
    screenLanguagePoliciesByCourse?: Record<string, ScreenLanguagePolicyMap>;

    // Current progress (per active course)
    currentVolume: number;        // 1-6
    currentChapter: number;

    // Stats
    totalInputHours: number;
    totalSpeakingHours: number;
    totalXP?: number;
    cefrLevel?: CEFRLevel;
    lastSeen?: Date;
    streak?: {
        current: number;
        longest: number;
    };
    createdAt: Date;
    updatedAt: Date;
}

// Alias for User type
export type AppUser = User;

// Progress tracking per volume
export interface VolumeProgress {
    volumeId: number;
    chaptersCompleted: number[];
    gatesPassed: boolean;
    testScore: number | null;
    lastAccessedAt: Date;
}

// Session document
export interface Session {
    id: string;
    userId: string;
    mode: SessionMode;
    volumeId: number;
    chapterId: number;
    startedAt: Date;
    endedAt: Date | null;
    metrics: SessionMetrics;
}

// Metrics tracked per session
export interface SessionMetrics {
    wpm: number; // Words per minute
    latency: number; // Seconds to start responding
    errorRate: number; // Percentage 0-100
    totalWords: number;
    errorsCount: number;
}

// Attempt within a session
export interface Attempt {
    id: string;
    sessionId: string;
    transcript: string;
    audioUrl: string | null;
    feedback: AIFeedback | null;
    timestamp: Date;
}

// AI feedback structure (from Drill Sergeant / Gemini)
export interface AIFeedback {
    assessment?: {
        overallRating: number;
        fluencyScore: number;
        accuracyScore: number;
        latencyFeedback: 'ACCEPTABLE' | 'SLOW' | 'CRITICAL';
    };
    errors?: ErrorItem[];
    drillCommand?: {
        instruction: string;
        repetitions: number;
        pattern: string;
    };
    verdict?: string;
}

// Single error item
export interface ErrorItem {
    category: ErrorCategory;
    severity: 1 | 2 | 3 | 4 | 5;
    bad: string;
    good: string;
    reason: string;
}

// Drill item
export interface DrillItem {
    prompt: string;
    expectedPattern: string;
}

// Error Bank entry
export interface ErrorBankEntry {
    id: string;
    userId: string;
    category: ErrorCategory;
    badExample: string;
    correction: string;
    severity: 1 | 2 | 3 | 4 | 5;
    occurrences: number;
    lastSeen: Date;
    mastered: boolean;
}

// ============================================
// CONTENT STATUS
// ============================================
export type ContentStatus = 'draft' | 'published' | 'archived';

// ============================================
// CONTENT PAGINATION (Book-style pages)
// ============================================

/**
 * Represents a single page in paginated content.
 * Used to divide long content into digestible, sequential pages like a digital book.
 */
export interface ContentPage {
    id: string;
    label: string;          // Display label, auto-generated as "Page 1", "Page 2", etc. (editable by admin)
    content: string;        // Markdown content for this page
    order: number;          // Page sequence (0-indexed)
    estimatedMinutes?: number; // Estimated reading time for this page
}

/**
 * Tracks user progress through paginated content.
 * Validates completion with scroll-to-bottom + minimum time spent.
 */
export interface ContentPageProgress {
    id: string;
    userId: string;
    
    // Content reference
    contentType: 'volume' | 'chapter' | 'lesson';
    contentId: string;
    
    // Progress tracking
    currentPage: number;              // Current page index (0-indexed)
    completedPages: number[];         // Array of completed page indices [0, 1, 2]
    lastPageVisited: number;          // Last page visited (0-indexed)
    
    // Completion status
    isFullyCompleted: boolean;        // True when all pages are completed
    completedAt?: Date;               // Timestamp when fully completed
    
    // Interaction validation per page
    pageInteractions: PageInteraction[];
    
    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Records user interaction with a specific page.
 * Used to validate meaningful engagement before allowing progression.
 */
export interface PageInteraction {
    pageIndex: number;                // Which page (0-indexed)
    scrolledToBottom: boolean;        // Did user scroll to bottom?
    timeSpent: number;                // Total seconds spent on this page
    visitedAt: Date;                  // First visit timestamp
    lastUpdatedAt?: Date;             // Last interaction update
}

// ============================================
// CURRICULUM STRUCTURE (Admin Managed)
// ============================================

export interface Volume {
    id: string;
    courseId?: string;        // Links to Course - defaults to 'en'
    volumeNumber: number;     // 0-6
    title: string;
    description: string;
    // Pagination support (book-style sequential pages)
    contentPages?: ContentPage[];          // Array of pages for volume content
    pageCount?: number;                    // Computed field: contentPages?.length
    coverImage?: string;                   // Optional volume cover image
    cefrLevelStart: CEFRLevel;
    cefrLevelEnd: CEFRLevel;
    estimatedWeeks: number;
    estimatedHoursPerDay: number;
    objectives: string[];
    status: ContentStatus;
    order: number;
    isDeleted?: boolean;
    deletedAt?: Date | null;
    deletedBy?: string | null;
    purgeAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;        // userId
}

export interface Chapter {
    id: string;
    volumeId: string;
    courseId?: string;  // Multi-course support
    chapterNumber: number;
    title: string;
    description: string;
    // Pagination support (book-style sequential pages)
    contentPages?: ContentPage[];        // Array of pages for chapter content
    pageCount?: number;                  // Computed field: contentPages?.length
    coverImage?: string;                 // Optional chapter cover
    objectives: string[];
    estimatedMinutes: number;
    status: ContentStatus;
    order: number;
    isDeleted?: boolean;
    deletedAt?: Date | null;
    deletedBy?: string | null;
    purgeAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

export interface Lesson {
    id: string;
    chapterId: string;
    volumeId: string;
    courseId?: string;  // Multi-course support
    lessonNumber: number;
    title: string;
    description: string;
    // Pagination support (book-style sequential pages)
    contentPages?: ContentPage[];        // Array of pages for lesson content
    pageCount?: number;                  // Computed field: contentPages?.length
    objectives?: string[];
    mode: SessionMode; // ACQUIRE, FORGE, or PERFORM
    estimatedMinutes: number;
    status: ContentStatus;
    order: number;
    resources: string[]; // ResourceItem IDs
    drills: string[]; // Drill IDs
    quizzes: string[]; // Quiz IDs
    isDeleted?: boolean;
    deletedAt?: Date | null;
    deletedBy?: string | null;
    purgeAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

export interface GateRequirements {
    id: string;
    volumeId: string;
    chapterId?: string;
    minTestScore: number; // 0-100
    minWpm: number;
    maxErrorRate: number;
    minChunksMemorized: number;
    minInputHours: number;
    minSpeakingMinutes: number;
    projectRequired: boolean;
    projectDescription?: string;
}

// ============================================
// DRILLS (Admin Managed)
// ============================================

export type DrillType =
    | 'minimal_pairs'      // Audio discrimination
    | 'fill_gap'           // Complete the sentence
    | 'pattern_drill'      // Substitution/transformation
    | 'translation'        // ES -> EN
    | 'shadowing'          // Repeat after audio
    | 'error_correction'   // Find and fix error
    | 'ordering'           // Arrange words/sentences
    | 'matching'           // Match pairs
    | 'dictation'          // Write what you hear
    // Military drill types
    | 'substitution_drill' // Change ONE element maintaining structure
    | 'transformation_drill' // Transform sentence (aff→neg→question)
    | 'backward_buildup'   // Build long phrases from the end
    | 'expansion_drill'    // Add elements progressively
    | 'chain_drill'        // Each answer becomes next cue
    | 'speed_drill'        // Timed rapid-fire responses
    | 'multiple_choice'    // Basic multiple choice
    | 'free_response'      // Open text answer with AI feedback
    | 'speaking'           // Audio/Speech response with AI analysis
    | 'true_false';        // True or False statement

export interface Drill {
    id: string;
    volumeId: string;
    chapterId?: string;
    lessonId?: string;
    courseId?: string;  // Multi-course support
    // Mode association (which learning mode this drill belongs to)
    sessionMode?: SessionMode;           // ACQUIRE, FORGE, or PERFORM (defaults to FORGE)
    activityType?: ForgeActivityType;    // Specific activity type within FORGE mode
    type: DrillType;
    title: string;
    instructions: string;
    difficulty: 1 | 2 | 3 | 4 | 5;
    targetCategory: ErrorCategory;
    items: DrillExercise[];
    timeLimit?: number; // seconds per item
    repetitionsRequired: number;
    status: ContentStatus;
    order: number;
    // Rich content and multimedia attachments
    content?: string; // Markdown/Rich text content (explanation, theory, examples)
    attachments?: DrillAttachment[]; // Attached files (videos, audio, documents, images)
    isDeleted?: boolean;
    deletedAt?: Date | null;
    deletedBy?: string | null;
    purgeAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

// Attachment for drill-level multimedia content
export interface DrillAttachment {
    id: string;
    type: 'video' | 'audio' | 'image' | 'document' | 'youtube' | 'external_link';
    title: string;
    description?: string;
    url: string;
    thumbnailUrl?: string;
    duration?: string; // For video/audio: "5:30", "1h 20m"
    fileSize?: number; // bytes
    order: number;
}

export interface DrillExercise {
    id: string;
    type?: DrillType; // Individual exercise type (for mixed drills)
    prompt: string;
    promptAudioUrl?: string;
    correctAnswer: string;
    alternatives?: string[]; // For multiple choice
    explanation?: string;
    audioUrl?: string;
    imageUrl?: string;
    videoUrl?: string;
    // Additional media for exercise context
    contextText?: string; // Additional context or passage for the exercise
    contextAudioUrl?: string;
    contextVideoUrl?: string;
    youtubeUrl?: string; // For embedding YouTube videos
    // For ordering exercises
    orderingItems?: { id: string; text: string }[]; // Items in correct order
    // For matching exercises
    matchingPairs?: { left: string; right: string }[];
    // For transformation exercises
    transformationType?: 'affirmative' | 'negative' | 'question' | 'past' | 'present' | 'future';
    // For expansion exercises
    expansionElement?: string; // Element to add to sentence
    // For substitution exercises
    substitutionCue?: string; // Element to substitute in
    timeLimit?: number; // Specific time limit for this exercise (overrides drill default)
}

// ============================================
// QUIZZES (Admin Managed + AI Generated)
// ============================================

export type QuizType =
    | 'adaptive'      // Adjusts difficulty based on performance
    | 'fixed'         // Static question set
    | 'placement'     // Initial level assessment
    | 'gate'          // Must pass to proceed
    | 'initial'       // Pre-volume assessment (before starting volume)
    | 'final'         // Post-volume comprehensive exam
    | 'chapter_test'  // End-of-chapter assessment
    | 'lesson_quiz';  // Quick lesson check

export type QuestionType =
    | 'multiple_choice'
    | 'multiple_select'
    | 'fill_blank'
    | 'true_false'
    | 'short_answer'
    | 'audio_response'
    | 'matching'
    | 'ordering'
    | 'slider'        // Guess a number on a range (Kahoot-style)
    | 'poll'          // Opinion-based, no correct answer
    | 'categorize'    // Sort items into categories
    | 'hotspot';      // Click on correct area of image

export interface Quiz {
    id: string;
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    courseId?: string;  // Multi-course support
    // Mode association (which learning mode this quiz belongs to)
    sessionMode?: SessionMode;  // ACQUIRE, FORGE, or PERFORM
    title: string;
    description: string;
    type: QuizType;
    questions: QuizQuestion[];
    timeLimit?: number; // Total quiz time in minutes
    defaultQuestionTime?: number; // Default seconds per question (Kahoot-style)
    passingScore: number; // percentage
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    showFeedback: boolean;
    // Gamification settings (Kahoot/Quizizz style)
    showLeaderboard?: boolean;     // Show running scores during quiz
    streakBonusEnabled?: boolean;  // Bonus points for consecutive correct answers
    speedBonusEnabled?: boolean;   // Bonus points for fast answers
    liveMode?: boolean;            // Instructor-paced vs self-paced
    maxAttempts?: number;
    status: ContentStatus;
    order: number;
    isAIGenerated: boolean;
    aiPrompt?: string; // Prompt used to generate
    isDeleted?: boolean;
    deletedAt?: Date | null;
    deletedBy?: string | null;
    purgeAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

export interface QuizQuestion {
    id: string;
    type: QuestionType;
    question: string;
    questionAudioUrl?: string;
    questionImageUrl?: string;
    options?: string[];
    optionImages?: string[];      // Image URL per option
    optionAudios?: string[];      // Audio URL per option
    correctAnswer: string | string[];
    explanation?: string;
    points: number;
    // Per-question timing (Kahoot-style)
    timeLimit?: number;           // Seconds for this question (overrides quiz default)
    bonusTimePoints?: boolean;    // Award extra points for fast answers on this question
    category?: ErrorCategory;
    difficulty: 1 | 2 | 3 | 4 | 5;
    // For matching questions
    matchingPairs?: { left: string; right: string }[];
    // For ordering questions
    orderingItems?: string[];
    // For slider questions (guess a number)
    sliderMin?: number;
    sliderMax?: number;
    sliderStep?: number;
    sliderCorrectValue?: number;
    sliderTolerance?: number;     // How close to correct for partial points
    // For categorize questions (sort items into groups)
    categories?: string[];        // Category names
    categoryItems?: { item: string; category: string }[]; // Items with their correct category
    // For hotspot questions (click on image)
    hotspotImageUrl?: string;
    hotspotCoordinates?: { x: number; y: number; radius: number };
    // For poll questions (no correct answer)
    isPoll?: boolean;             // True if this is an opinion poll (no scoring)
}

// ============================================
// PERFORM TASKS (Speaking & Writing under pressure)
// ============================================

export type PerformTaskType = 'speaking' | 'writing';

export interface PerformTask {
    id: string;
    courseId?: string;       // Multi-course support
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    type: PerformTaskType;
    title: string;
    prompt: string;         // The task/prompt displayed to the user
    instructions?: string;  // Additional instructions
    cefrLevel: CEFRLevel;   // Target level (A1-C2)
    timeLimit: number;      // Seconds to complete the task
    // Assessment criteria
    minWords?: number;      // Minimum word count (for writing)
    maxWords?: number;      // Maximum word count (for writing)
    targetWpm?: number;     // Target words per minute (for speaking)
    rubric?: string[];      // Assessment criteria points
    // Categorization
    topic?: string;         // Topic category (e.g., "self-introduction", "travel", "debate")
    difficulty: 1 | 2 | 3 | 4 | 5;
    status: ContentStatus;
    order: number;
    // Soft delete
    isDeleted?: boolean;
    deletedAt?: Date | null;
    deletedBy?: string | null;
    purgeAt?: Date | null;
    // Timestamps
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

// ============================================
// MINIGAME ITEMS (Admin Managed)
// ============================================

export type MinigameType = 'speed_pairs' | 'fill_gap' | 'roleplay';

export interface MinigameItemBase {
    id: string;
    game: MinigameType;
    courseId: string;
    // Curriculum association (optional)
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    // Metadata
    cefrLevel?: CEFRLevel;
    order: number;
    status: ContentStatus;
    // Soft delete
    isDeleted?: boolean;
    deletedAt?: Date | null;
    deletedBy?: string | null;
    purgeAt?: Date | null;
    // Timestamps
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

export interface SpeedPairsItem extends MinigameItemBase {
    game: 'speed_pairs';
    word1: string;
    word2: string;
    sound1: string;          // IPA notation e.g., "/iː/"
    sound2: string;          // IPA notation e.g., "/ɪ/"
    audioUrl1?: string;
    audioUrl2?: string;
}

export interface FillGapItem extends MinigameItemBase {
    game: 'fill_gap';
    sentence: string;        // Sentence with _____ placeholder
    correctAnswer: string;
    hints?: string[];
    category: 'grammar' | 'vocabulary' | 'preposition' | 'verb' | 'article' | 'other';
}

export interface RoleplayScenario extends MinigameItemBase {
    game: 'roleplay';
    title: string;
    description: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    aiPersona: string;       // e.g., "friendly barista", "professional interviewer"
    initialPrompt: string;   // First message from AI
    targetPhrases?: string[]; // Phrases user should try to use
    maxTurns?: number;       // Optional limit on conversation turns
}

export type MinigameItem = SpeedPairsItem | FillGapItem | RoleplayScenario;

// ============================================
// MEDIA ASSETS (Admin Managed)
// ============================================

export type MediaType =
    | 'image'
    | 'audio'
    | 'video'
    | 'document'
    | 'youtube'
    | 'external_link';

export interface MediaAsset {
    id: string;
    name: string;
    description?: string | null;
    type: MediaType;
    url: string;
    thumbnailUrl?: string;
    mimeType?: string;
    fileSize?: number; // bytes
    size?: number; // alias for fileSize (bytes)
    duration?: number; // seconds (for audio/video)
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    courseId?: string;  // Multi-course support
    // Mode association (which learning mode this media belongs to)
    sessionMode?: SessionMode;  // ACQUIRE, FORGE, or PERFORM
    tags: string[];
    status: ContentStatus;
    order: number;
    isDeleted?: boolean;
    deletedAt?: Date | null;
    deletedBy?: string | null;
    purgeAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

// ============================================
// RESOURCES (External Links, Embeds)
// ============================================

export type ResourceType =
    | 'youtube_video'
    | 'video'
    | 'podcast'
    | 'article'
    | 'book'
    | 'app'
    | 'website'
    | 'tool'
    | 'document'
    | 'game'
    | 'course';

export interface ResourceItem {
    id: string;
    title: string;
    description: string;
    type: ResourceType;
    url: string;
    thumbnailUrl?: string | null;
    author?: string;
    duration?: string; // "6 min", "2 hours"
    cefrLevel?: CEFRLevel;
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    courseId?: string;  // Multi-course support
    // Mode association (which learning mode this resource belongs to)
    sessionMode?: SessionMode;              // ACQUIRE, FORGE, or PERFORM (defaults to ACQUIRE)
    acquireActivityType?: AcquireActivityType; // Specific activity type for ACQUIRE mode
    tags: string[];
    isFree: boolean;
    isPremium?: boolean;
    status: ContentStatus;
    order: number;
    isDeleted?: boolean;
    deletedAt?: Date | null;
    deletedBy?: string | null;
    purgeAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

// ============================================
// SRS CARDS (Flashcards - Admin + User)
// ============================================

export interface SRSCard {
    id: string;
    userId?: string; // null for system cards
    front: string;
    back: string;
    pronunciation?: string;
    audioUrl?: string;
    imageUrl?: string;
    context?: string;
    example?: string;
    notes?: string;
    ipa?: string; // Phonetic transcription
    tags: string[];
    volumeId?: string;
    chapterId?: string;
    category?: ErrorCategory;
    difficulty: 1 | 2 | 3 | 4 | 5;
    // FSRS fields
    nextReview: Date;
    interval: number; // days
    easeFactor: number;
    repetitions: number;
    lapses: number;
    state: 'new' | 'learning' | 'review' | 'relearning';
    status: ContentStatus;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

// ============================================
// USER PROGRESS TRACKING
// ============================================

export interface UserProgress {
    id: string;
    userId: string;
    volumeId: string;
    chapterId?: string;
    lessonId?: string;
    completedAt?: Date;
    score?: number;
    timeSpent: number; // minutes
    attempts: number;
    // Mode-level completion (written by updateLessonModeStatus)
    acquireCompleted?: boolean;
    forgeCompleted?: boolean;
    performCompleted?: boolean;
    acquireScore?: number;
    forgeScore?: number;
    performScore?: number;
}

export interface QuizAttempt {
    id: string;
    userId: string;
    quizId: string;
    score: number;
    answers: { questionId: string; answer: string | string[]; correct: boolean }[];
    timeSpent: number; // seconds
    completedAt: Date;
}

export interface DrillAttempt {
    id: string;
    userId: string;
    drillId: string;
    correctCount: number;
    totalCount: number;
    averageLatency: number; // ms
    errors: { exerciseId: string; userAnswer: string; correctAnswer: string }[];
    completedAt: Date;
}

// ============================================
// ADMIN ACTIVITY LOG
// ============================================

export type AdminAction =
    | 'create'
    | 'update'
    | 'delete'
    | 'hard_delete'
    | 'publish'
    | 'archive'
    | 'restore';

export interface AdminActivityLog {
    id: string;
    userId: string;
    action: AdminAction;
    entityType: 'volume' | 'chapter' | 'lesson' | 'drill' | 'quiz' | 'media' | 'resource' | 'user' | 'settings' | 'perform_task' | 'minigame_item';
    entityId: string;
    entityTitle: string;
    changes?: Record<string, { old: unknown; new: unknown }>;
    details?: string;
    timestamp: Date;
}

// ============================================
// GAMIFICATION
// ============================================

export interface Achievement {
    id: string;
    code: string;
    title: string;
    description: string;
    icon: string;
    category: 'streak' | 'volume' | 'speaking' | 'chunks' | 'input';
    requirement: number;
    points: number;
}

export interface UserAchievement {
    id: string;
    usedId: string;
    achievementId: string;
    unlockedAt: Date;
}

// ============================================
// PERFORM TASK ATTEMPTS & AI FEEDBACK
// ============================================

export interface PerformAttempt {
    id: string;
    userId: string;
    taskId: string;
    taskType: PerformTaskType;
    prompt: string;
    userResponse: string;
    audioUrl?: string;           // For speaking tasks - stored audio
    transcription?: string;      // For speaking tasks - transcribed text
    wordCount: number;
    timeSpent: number;           // seconds
    evaluation: PerformEvaluation;
    completedAt: Date;
}

export interface PerformEvaluation {
    assessment: {
        overallScore: number;        // 0-100
        fluencyScore: number;        // 0-10
        accuracyScore: number;       // 0-10
        lexicalScore: number;        // 0-10
        coherenceScore: number;      // 0-10
        taskCompletionScore: number; // 0-10
        estimatedCEFR: CEFRLevel;
        estimatedILR: string;
        latencyFeedback: 'EXCELLENT' | 'ACCEPTABLE' | 'SLOW' | 'CRITICAL';
    };
    errors: PerformError[];
    strengths: string[];
    areasForImprovement: string[];
    drillCommand?: {
        instruction: string;
        repetitions: number;
        pattern: string;
    };
    verdict: string;
    progressNote: string;
    correctedVersion?: string;
    repeat?: {
        targetText: string;
        repetitions: number;
        passCriteria: string;
    };
    repeatCheck?: {
        passed: boolean;
        similarity: number; // 0-100
        notes: string[];
    };
}

export interface PerformError {
    category: ErrorCategory | 'spelling' | 'punctuation';
    severity: 1 | 2 | 3 | 4 | 5;
    bad: string;
    good: string;
    reason: string;
}

export interface UserStats {
    userId: string;
    currentStreak: number;
    longestStreak: number;
    totalPoints: number;
    totalChunks: number;
    weeklyPoints: number;
    level: 'bronze' | 'silver' | 'gold';
    lastActiveDate: Date;
}

// ============================================
// AI Settings & Gemini Models
// ============================================

export type GeminiModelId =
    | 'gemini-3.1-pro-preview'
    | 'gemini-3-flash-preview'
    | 'gemini-3.1-flash-lite-preview'
    | 'gemini-2.5-pro'
    | 'gemini-2.5-flash'
    | 'gemini-2.5-flash-lite';

export type ReasoningMode = 'off' | 'low' | 'medium' | 'high';

export interface GeminiModelInfo {
    id: GeminiModelId;
    name: string;
    shortName: string;
    description: string;
    contextWindow: string;
    inputPrice: string;  // per 1M tokens
    outputPrice: string; // per 1M tokens
    capabilities: string[];
    tier: 'free' | 'paid';
    reasoningSupport: 'none' | 'limited' | 'adaptive' | 'full';
    efficiency: {
        speed: 1 | 2 | 3 | 4 | 5;
        cost: 1 | 2 | 3 | 4 | 5;
        quality: 1 | 2 | 3 | 4 | 5;
    };
    recommendedUse: string;
    recommended?: boolean;
}

export interface AISettings {
    id: string;
    apiKey: string; // Encrypted/obfuscated
    selectedModel: GeminiModelId;
    fallbackModel: GeminiModelId;
    reasoningMode: ReasoningMode;
    temperature: number; // 0-2
    topP: number; // 0-1
    topK: number; // 1-100
    maxOutputTokens: number;
    isConfigured: boolean;
    lastValidated?: Date;
    updatedAt: Date;
    updatedBy: string;
}

export interface AIMonthlyMetrics {
    id: string;
    courseId: string;
    month: string; // YYYY-MM
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    inputTokensEstimate: number;
    outputTokensEstimate: number;
    estimatedCostUsd: number;
    lastModelId?: GeminiModelId;
    updatedAt?: Date;
}

export interface AIRequestLog {
    id: string;
    requestType: string;
    courseId: string;
    targetLanguage?: string | null;
    nativeLanguage?: string | null;
    screenType?: AIScreenType | null;
    outputPolicy?: AIOutputPolicy | null;
    userId?: string | null;
    modelId: GeminiModelId;
    fallbackUsed: boolean;
    status: 'success' | 'error';
    durationMs: number;
    inputTokensEstimate: number;
    outputTokensEstimate: number;
    estimatedCostUsd: number;
    errorMessage?: string | null;
    createdAt?: Date;
}
