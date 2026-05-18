import { adminDb } from '@/lib/firebase/admin-server';
import type { AIOutputPolicy, AIRequestContext, AIScreenType } from '@/types';

export interface ResolvedAIRequestContext {
    courseId: string;
    targetLanguage: string;
    targetLanguageName: string;
    nativeLanguage: string;
    screenType: AIScreenType;
    outputPolicy: AIOutputPolicy;
}

const DEFAULT_COURSE_ID = 'en';
const DEFAULT_NATIVE_LANGUAGE = 'es';
const DEFAULT_SCREEN_TYPE: AIScreenType = 'general';
const DEFAULT_POLICY_BY_SCREEN: Record<AIScreenType, AIOutputPolicy> = {
    quiz: 'monolingual_target',
    drill: 'monolingual_target',
    perform: 'coach_native',
    minigame: 'bilingual_support',
    adaptive_quiz: 'bilingual_support',
    feedback: 'coach_native',
    general: 'monolingual_target',
};

const LANGUAGE_NAMES: Record<string, string> = {
    en: 'English',
    es: 'Spanish',
    fr: 'French',
    de: 'German',
    it: 'Italian',
    pt: 'Portuguese',
    ru: 'Russian',
    ja: 'Japanese',
    ko: 'Korean',
    zh: 'Chinese',
    ar: 'Arabic',
};

function normalizeLanguageCode(value?: string): string {
    return String(value || '').trim().toLowerCase() || DEFAULT_COURSE_ID;
}

function toLanguageName(languageCode: string): string {
    return LANGUAGE_NAMES[languageCode] || languageCode.toUpperCase();
}

export async function resolveAIRequestContext(
    incoming?: AIRequestContext
): Promise<ResolvedAIRequestContext> {
    const courseId = String(incoming?.courseId || DEFAULT_COURSE_ID).trim() || DEFAULT_COURSE_ID;
    const screenType = incoming?.screenType || DEFAULT_SCREEN_TYPE;

    const defaults: ResolvedAIRequestContext = {
        courseId,
        targetLanguage: normalizeLanguageCode(incoming?.targetLanguage || courseId),
        targetLanguageName: toLanguageName(normalizeLanguageCode(incoming?.targetLanguage || courseId)),
        nativeLanguage: normalizeLanguageCode(incoming?.nativeLanguage || DEFAULT_NATIVE_LANGUAGE),
        screenType,
        outputPolicy: incoming?.outputPolicy || DEFAULT_POLICY_BY_SCREEN[screenType],
    };

    try {
        const snap = await adminDb().collection('courses').doc(courseId).get();
        if (!snap.exists) return defaults;

        const data = snap.data() as {
            targetLanguage?: string;
            name?: string;
            nativeName?: string;
        };

        const targetLanguage = normalizeLanguageCode(data.targetLanguage || defaults.targetLanguage);
        const targetLanguageName = String(data.nativeName || data.name || toLanguageName(targetLanguage)).trim();

        return {
            ...defaults,
            targetLanguage,
            targetLanguageName: targetLanguageName || toLanguageName(targetLanguage),
        };
    } catch {
        return defaults;
    }
}

export function buildLanguagePromptBlock(context: ResolvedAIRequestContext): string {
    const policyInstructionByType: Record<AIOutputPolicy, string> = {
        monolingual_target:
            `Use only ${context.targetLanguageName} for questions, examples, and expected answers.`,
        bilingual_support:
            `Use ${context.nativeLanguage} for brief explanations and ${context.targetLanguageName} for exercises and answers.`,
        translation_first:
            `Prioritize translation pairs between ${context.nativeLanguage} and ${context.targetLanguageName}.`,
        coach_native:
            `Give coaching in ${context.nativeLanguage}, but keep practice tasks in ${context.targetLanguageName}.`,
    };

    return `LANGUAGE CONTEXT:\n- COURSE_ID: ${context.courseId}\n- TARGET_LANGUAGE_CODE: ${context.targetLanguage}\n- TARGET_LANGUAGE_NAME: ${context.targetLanguageName}\n- NATIVE_LANGUAGE_CODE: ${context.nativeLanguage}\n- SCREEN_TYPE: ${context.screenType}\n- OUTPUT_POLICY: ${context.outputPolicy}\n- POLICY_INSTRUCTION: ${policyInstructionByType[context.outputPolicy]}`;
}
