import type { QuestionType, QuizType } from '@/types';

export const QUIZ_TYPE_OPTIONS: Array<{ value: QuizType; label: string; helper?: string }> = [
    { value: 'fixed', label: 'Fixed' },
    { value: 'adaptive', label: 'Adaptive' },
    { value: 'placement', label: 'Placement Test' },
    { value: 'gate', label: 'Gate Test' },
    { value: 'initial', label: 'Initial Assessment', helper: 'Before starting volume' },
    { value: 'final', label: 'Final Exam', helper: 'After finishing volume' },
    { value: 'chapter_test', label: 'Chapter Test' },
    { value: 'lesson_quiz', label: 'Lesson Quiz' },
];

export const QUESTION_TYPE_OPTIONS: Array<{ value: QuestionType; label: string; aiGeneratable: boolean }> = [
    { value: 'multiple_choice', label: 'Multiple Choice', aiGeneratable: true },
    { value: 'multiple_select', label: 'Multiple Select', aiGeneratable: true },
    { value: 'fill_blank', label: 'Fill Blank', aiGeneratable: true },
    { value: 'true_false', label: 'True/False', aiGeneratable: true },
    { value: 'short_answer', label: 'Short Answer', aiGeneratable: true },
    { value: 'ordering', label: 'Ordering', aiGeneratable: true },
    { value: 'matching', label: 'Matching', aiGeneratable: true },
    { value: 'categorize', label: 'Categorize', aiGeneratable: true },
    { value: 'audio_response', label: 'Audio Response', aiGeneratable: false },
    { value: 'slider', label: 'Slider', aiGeneratable: true },
    { value: 'poll', label: 'Poll', aiGeneratable: true },
    { value: 'hotspot', label: 'Hotspot', aiGeneratable: false },
];

export const AI_GENERATABLE_QUESTION_TYPES = QUESTION_TYPE_OPTIONS.filter((t) => t.aiGeneratable).map((t) => t.value);

export function normalizeQuizType(value: unknown, fallback: QuizType = 'fixed'): QuizType {
    const str = String(value);
    const match = QUIZ_TYPE_OPTIONS.find((o) => o.value === str);
    return match?.value ?? fallback;
}
