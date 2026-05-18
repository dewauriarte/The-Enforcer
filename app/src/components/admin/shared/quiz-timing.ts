import type { QuestionType, QuizQuestion } from '@/types';

export const RECOMMENDED_SECONDS_BY_QUESTION_TYPE: Record<QuestionType, number> = {
    multiple_choice: 20,
    multiple_select: 30,
    true_false: 15,
    fill_blank: 30,
    short_answer: 45,
    matching: 60,
    ordering: 45,
    audio_response: 60,
    slider: 20,
    poll: 15,
    categorize: 60,
    hotspot: 25,
};

export function recommendedSecondsForQuestionType(type: QuestionType): number {
    return RECOMMENDED_SECONDS_BY_QUESTION_TYPE[type] ?? 30;
}

export function estimateQuizSeconds(
    questions: Pick<QuizQuestion, 'type' | 'timeLimit'>[],
    defaultQuestionTime?: number
): number {
    return questions.reduce((sum, q) => {
        const seconds = q.timeLimit ?? defaultQuestionTime ?? recommendedSecondsForQuestionType(q.type);
        return sum + Math.max(0, seconds || 0);
    }, 0);
}

export function suggestDefaultQuestionTimeSeconds(
    questions: Pick<QuizQuestion, 'type'>[]
): number {
    if (questions.length === 0) return 30;
    const values = questions
        .map((q) => recommendedSecondsForQuestionType(q.type))
        .filter((n) => Number.isFinite(n) && n > 0)
        .sort((a, b) => a - b);
    if (values.length === 0) return 30;
    return values[Math.floor(values.length / 2)];
}

export function closestBucket(value: number, buckets: number[]): number {
    if (!Number.isFinite(value)) return buckets[0] ?? 30;
    let best = buckets[0] ?? 30;
    let bestDelta = Infinity;
    for (const b of buckets) {
        const delta = Math.abs(b - value);
        if (delta < bestDelta) {
            best = b;
            bestDelta = delta;
        }
    }
    return best;
}

export function suggestTimePerQuestionBucket(
    selectedTypes: QuestionType[],
    buckets: number[] = [15, 20, 30, 45, 60, 90]
): number {
    if (selectedTypes.length === 0) return 30;
    const avg =
        selectedTypes.reduce((sum, t) => sum + recommendedSecondsForQuestionType(t), 0) /
        selectedTypes.length;
    return closestBucket(avg, buckets);
}

