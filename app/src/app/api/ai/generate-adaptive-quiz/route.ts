import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { adminAuth, adminDb } from '@/lib/firebase/admin-server';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import type { AIRequestContext, Quiz } from '@/types';
import { resolveRuntimeModelConfig } from '@/lib/ai/runtime-model';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface GenerateAdaptiveQuizRequest {
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    questionCount?: number;
    aiContext?: AIRequestContext;
}

function getBearerToken(request: NextRequest): string {
    const header = request.headers.get('authorization') || request.headers.get('Authorization') || '';
    return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
}

export async function POST(request: NextRequest) {
    try {
        const body: GenerateAdaptiveQuizRequest = await request.json();
        const { volumeId, chapterId, lessonId, questionCount = 10, aiContext } = body;

        const token = getBearerToken(request);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        const decoded = await adminAuth().verifyIdToken(token);
        const userId = decoded.uid;

        const resolvedContext = await resolveAIRequestContext({
            ...aiContext,
            screenType: aiContext?.screenType || 'adaptive_quiz',
        });
        const languagePromptBlock = buildLanguagePromptBlock(resolvedContext);

        const settingsSnap = await adminDb().collection('settings').doc('ai').get();
        const aiSettings = settingsSnap.exists ? (settingsSnap.data() as any) : {};
        const apiKey = String(aiSettings.apiKey || '');
        if (!apiKey) {
            return NextResponse.json(
                { error: 'AI not configured. Please add API key in settings.' },
                { status: 503 }
            );
        }

        const errorSnap = await adminDb()
            .collection('error_bank')
            .where('userId', '==', userId)
            .orderBy('nextReview', 'asc')
            .limit(200)
            .get();

        const errorEntries = errorSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));

        if (!errorEntries || errorEntries.length === 0) {
            return NextResponse.json(
                { error: 'No error history found. Complete some lessons first to build your error bank.' },
                { status: 400 }
            );
        }

        const errorPatterns = analyzeErrorPatterns(errorEntries);

        // Initialize Gemini
        const genAI = new GoogleGenerativeAI(apiKey);
        const runtimeModel = resolveRuntimeModelConfig(aiSettings, {
            temperature: 0.7,
            topP: 0.8,
            topK: 40,
            maxOutputTokens: 2048,
        });
        const model = genAI.getGenerativeModel({
            model: runtimeModel.modelId,
            generationConfig: runtimeModel.generationConfig,
            ...(runtimeModel.modelConfig || {}),
        });

        // Create adaptive quiz generation prompt
        const prompt = `You are an expert ${resolvedContext.targetLanguageName} teacher creating a personalized quiz based on a student's error patterns.
**ALL questions, options, answers, and explanations MUST be in ${resolvedContext.targetLanguageName}.**

STUDENT ERROR ANALYSIS:
${errorPatterns.summary}

WEAK AREAS (focus here):
${errorPatterns.weakAreas.map(area => `- ${area.category}: ${area.count} errors`).join('\n')}

RECENT ERRORS:
${errorPatterns.recentErrors.slice(0, 10).map(e => `- "${e.incorrect}" → "${e.correct}" (${e.category})`).join('\n')}

INSTRUCTIONS:
1. Create ${questionCount} quiz questions targeting these weak areas
2. Focus on categories with most errors
3. Use similar grammar patterns/vocabulary from their errors
4. Include variety: multiple choice, fill-in-blank, error correction
5. Make questions at appropriate difficulty (not too easy, not too hard)
6. Include clear explanations for correct answers in ${resolvedContext.targetLanguageName}

OUTPUT FORMAT (JSON — all text content in ${resolvedContext.targetLanguageName}):
{
  "quiz": {
    "title": "[Personalized quiz title in ${resolvedContext.targetLanguageName}]",
    "description": "[Description in ${resolvedContext.targetLanguageName}]",
    "estimatedTime": ${questionCount * 2},
    "questions": [
      {
        "type": "multiple_choice" | "fill_blank" | "short_answer",
        "question": "[question in ${resolvedContext.targetLanguageName}]",
        "options": ["[option1]", "[option2]", "[option3]", "[option4]"],
        "correctAnswer": "[correct answer]",
        "explanation": "[explanation in ${resolvedContext.targetLanguageName}]",
        "category": "[error category]",
        "points": 10
      }
    ]
  }
}

**CRITICAL LANGUAGE RULE: Every question, option, answer, and explanation MUST be in ${resolvedContext.targetLanguageName}. Do NOT use any other language.**

Return ONLY valid JSON, no markdown or extra text.`;

    const contextualPrompt = `${prompt}\n\n${languagePromptBlock}`;

        // Generate quiz
    const result = await model.generateContent(contextualPrompt);
        const response = result.response;
        const text = response.text();

        // Parse JSON response
        let quizData;
        try {
            const cleanedText = text.replace(/```json\n?|\n?```/g, '').trim();
            quizData = JSON.parse(cleanedText);
        } catch {
            console.error('Failed to parse AI response:', text);
            return NextResponse.json(
                { error: 'Failed to parse AI quiz response', details: text },
                { status: 500 }
            );
        }

        const quiz: Quiz = {
            id: `adaptive_${userId}_${Date.now()}`,
            title: quizData.quiz.title,
            description: quizData.quiz.description || `AI-generated adaptive quiz for ${resolvedContext.targetLanguageName} based on your errors`,
            volumeId: volumeId || undefined,
            chapterId: chapterId || undefined,
            lessonId: lessonId || undefined,
            type: 'adaptive',
            questions: (quizData.quiz.questions || []).map((q: any, index: number) => {
                const rawType = String(q.type || 'multiple_choice');
                const type = rawType === 'fill_blank' || rawType === 'short_answer' ? rawType : 'multiple_choice';
                const options: string[] = Array.isArray(q.options) ? q.options.map((s: any) => String(s)) : [];
                const correctAnswer = String(q.correctAnswer ?? '').trim();
                return {
                    id: `${index + 1}`,
                    type,
                    question: String(q.question ?? ''),
                    options: options.length ? options : undefined,
                    correctAnswer,
                    explanation: q.explanation ? String(q.explanation) : undefined,
                    points: Number(q.points || 10),
                    category: q.category,
                    difficulty: 3,
                };
            }),
            passingScore: 70,
            shuffleQuestions: true,
            shuffleOptions: true,
            showFeedback: true,
            status: 'published',
            order: 1,
            isAIGenerated: true,
            aiPrompt: 'adaptive-quiz-from-error-bank',
            createdAt: new Date(),
            updatedAt: new Date(),
            createdBy: userId,
        };

        return NextResponse.json({
            success: true,
            quiz,
            message: `Successfully generated adaptive quiz with ${quiz.questions.length} questions targeting your weak areas`,
            weakAreas: errorPatterns.weakAreas,
        });

    } catch (error) {
        console.error('Error generating adaptive quiz:', error);
        return NextResponse.json(
            {
                error: 'Failed to generate adaptive quiz',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}

// Helper function to analyze error patterns
function analyzeErrorPatterns(errorEntries: any[]) {
    const categoryCount: Record<string, number> = {};
    const weakAreas: Array<{ category: string; count: number }> = [];
    const recentErrors: Array<{ incorrect: string; correct: string; category: string }> = [];

    errorEntries.forEach((entry) => {
        const category = String(entry.errorType || 'general');
        const occurrences = Number(entry.occurrences || 1);
        categoryCount[category] = (categoryCount[category] || 0) + occurrences;

        const incorrect = String(entry.word || '').trim();
        const correct = String(entry.context || '').trim();
        if (incorrect && correct) {
            recentErrors.push({
                incorrect,
                correct,
                category,
            });
        }
    });

    // Sort to find weak areas
    const sortedCategories = Object.entries(categoryCount)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5);

    sortedCategories.forEach(([category, count]) => {
        weakAreas.push({ category, count });
    });

    const topCategories = weakAreas.map(w => w.category).join(', ');
    const totalErrors = Object.values(categoryCount).reduce((sum, count) => sum + count, 0);

    return {
        summary: `Student has ${totalErrors} total errors across ${Object.keys(categoryCount).length} categories. Top weak areas: ${topCategories}`,
        weakAreas,
        recentErrors: recentErrors.slice(0, 20), // Most recent 20
        categoryCount,
    };
}
