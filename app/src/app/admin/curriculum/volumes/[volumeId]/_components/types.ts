'use client';

import type { Volume, Chapter, Lesson, Drill, Quiz, MediaAsset, ResourceItem, CEFRLevel, ContentStatus } from '@/types';

export interface ObjectiveItem {
    id: string;
    text: string;
}

export interface SectionsOpenState {
    info: boolean;
    content: boolean;
    chapters: boolean;
    objectives: boolean;
    exercises: boolean;
    resources: boolean;
    media: boolean;
}

export interface VolumeEditorState {
    // Data
    volume: Volume | null;
    chapters: Chapter[];
    lessons: Lesson[];
    drills: Drill[];
    quizzes: Quiz[];
    resources: ResourceItem[];
    media: MediaAsset[];

    // Form state
    title: string;
    description: string;
    volumeNumber: number;
    cefrLevelStart: CEFRLevel;
    cefrLevelEnd: CEFRLevel;
    estimatedWeeks: number;
    estimatedHoursPerDay: number;
    objectives: ObjectiveItem[];
    status: ContentStatus;

    // UI state
    loading: boolean;
    saving: boolean;
    hasChanges: boolean;
    sectionsOpen: SectionsOpenState;
}

export interface VolumeEditorDialogState {
    // Dialog visibility
    deleteChapterDialog: Chapter | null;
    drillCreatorOpen: boolean;
    quizBuilderOpen: boolean;
    resourceBuilderOpen: boolean;
    mediaUploaderOpen: boolean;
    drillAIGeneratorOpen: boolean;
    quizAIGeneratorOpen: boolean;

    // Preview state
    quizPreviewOpen: boolean;
    previewQuiz: Quiz | null;
    drillPreviewOpen: boolean;
    previewDrill: Drill | null;
    mediaPreviewOpen: boolean;
    previewMedia: MediaAsset | null;

    // Editing state
    editingDrill: Drill | null;
    editingQuiz: Quiz | null;
    editingResource: ResourceItem | null;
    editingMedia: MediaAsset | null;

    // Delete confirmations
    deleteDrillDialog: Drill | null;
    deleteQuizDialog: Quiz | null;
    deleteResourceDialog: ResourceItem | null;
    deleteMediaDialog: MediaAsset | null;
}
