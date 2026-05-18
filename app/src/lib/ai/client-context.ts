import type { AIOutputPolicy, AIRequestContext, AIScreenType, AppUser, ScreenLanguagePolicyMap } from '@/types';

const DEFAULT_NATIVE_LANGUAGE = 'es';
const DEFAULT_POLICY_BY_SCREEN: Record<AIScreenType, AIOutputPolicy> = {
    quiz: 'monolingual_target',
    drill: 'monolingual_target',
    perform: 'coach_native',
    minigame: 'bilingual_support',
    adaptive_quiz: 'bilingual_support',
    feedback: 'coach_native',
    general: 'monolingual_target',
};

function resolvePolicy(
    appUser: AppUser | null | undefined,
    courseId: string,
    screenType: AIScreenType
): AIOutputPolicy {
    const byCourse = appUser?.screenLanguagePoliciesByCourse?.[courseId];
    const legacy = appUser?.screenLanguagePolicies;
    const policy = byCourse?.[screenType] || legacy?.[screenType];
    return policy || DEFAULT_POLICY_BY_SCREEN[screenType] || 'monolingual_target';
}

export function getDefaultScreenPolicies(): ScreenLanguagePolicyMap {
    return {
        quiz: DEFAULT_POLICY_BY_SCREEN.quiz,
        drill: DEFAULT_POLICY_BY_SCREEN.drill,
        perform: DEFAULT_POLICY_BY_SCREEN.perform,
        minigame: DEFAULT_POLICY_BY_SCREEN.minigame,
        adaptive_quiz: DEFAULT_POLICY_BY_SCREEN.adaptive_quiz,
        feedback: DEFAULT_POLICY_BY_SCREEN.feedback,
    };
}

export function buildClientAIContext(params: {
    appUser?: AppUser | null;
    courseId?: string | null;
    screenType: AIScreenType;
}): AIRequestContext {
    const courseId = String(params.courseId || params.appUser?.activeCourseId || 'en').trim() || 'en';
    const nativeLanguage = String(params.appUser?.nativeLanguage || DEFAULT_NATIVE_LANGUAGE).trim().toLowerCase() || DEFAULT_NATIVE_LANGUAGE;
    const outputPolicy = resolvePolicy(params.appUser, courseId, params.screenType);

    return {
        courseId,
        targetLanguage: courseId,
        nativeLanguage,
        screenType: params.screenType,
        outputPolicy,
    };
}
