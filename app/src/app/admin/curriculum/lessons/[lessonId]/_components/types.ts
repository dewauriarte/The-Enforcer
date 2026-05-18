'use client';

export interface ObjectiveItem {
    id: string;
    text: string;
}

export interface SectionsOpenState {
    info: boolean;
    content: boolean;
    mode: boolean;
    objectives: boolean;
    exercises: boolean;
    resources: boolean;
}
