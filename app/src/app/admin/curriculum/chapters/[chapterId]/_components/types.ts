'use client';

export interface ObjectiveItem {
    id: string;
    text: string;
}

export interface SectionsOpenState {
    info: boolean;
    contentPreview: boolean;
    summary: boolean;
    lessons: boolean;
    objectives: boolean;
    exercises: boolean;
    resources: boolean;
    media: boolean;
}
