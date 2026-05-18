import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { adminDb } from '@/lib/firebase/admin-server';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import { buildDrillSergeantPrompt } from '@/lib/ai/prompts';
import type { AIRequestContext, CEFRLevel, PerformTaskType } from '@/types';
import { requireAuth } from '@/lib/api/require-auth';
import { resolveRuntimeModelConfig } from '@/lib/ai/runtime-model';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface EvaluatePerformRequest {
    taskType: PerformTaskType;
    prompt: string;
    userResponse: string;
    userLevel: CEFRLevel;
    timeSpent: number; // seconds
    wordCount?: number;
    targetWpm?: number;
    minWords?: number;
    maxWords?: number;
    rubric?: string[];
    mode?: 'initial' | 'repeat_correction';
    expectedText?: string;
    aiContext?: AIRequestContext;
}

interface PerformEvaluation {
    assessment: {
        overallScore: number; // 0-100
        fluencyScore: number; // 0-10
        accuracyScore: number; // 0-10
        lexicalScore: number; // 0-10
        coherenceScore: number; // 0-10
        taskCompletionScore: number; // 0-10
        estimatedCEFR: CEFRLevel;
        estimatedILR: string;
        latencyFeedback: 'EXCELLENT' | 'ACCEPTABLE' | 'SLOW' | 'CRITICAL';
    };
    errors: Array<{
        category: string;
        severity: 1 | 2 | 3 | 4 | 5;
        bad: string;
        good: string;
        reason: string;
    }>;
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

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        if (!auth.ok) return auth.response;

        const body: EvaluatePerformRequest = await request.json();
        const {
            taskType,
            prompt,
            userResponse,
            userLevel,
            timeSpent,
            wordCount,
            targetWpm,
            minWords,
            maxWords,
            rubric,
            mode = 'initial',
            expectedText,
            aiContext,
        } = body;

        const resolvedContext = await resolveAIRequestContext({
            ...aiContext,
            screenType: aiContext?.screenType || 'perform',
        });
        const languagePromptBlock = buildLanguagePromptBlock(resolvedContext);

        if (!taskType || !prompt || !userResponse || !userLevel) {
            return NextResponse.json(
                { error: 'Missing required fields: taskType, prompt, userResponse, userLevel' },
                { status: 400 }
            );
        }
        if (mode === 'repeat_correction' && !String(expectedText || '').trim()) {
            return NextResponse.json(
                { error: 'Missing required field: expectedText (repeat_correction mode)' },
                { status: 400 }
            );
        }

        const settingsSnap = await adminDb().collection('settings').doc('ai').get();
        const aiSettings = settingsSnap.exists ? (settingsSnap.data() as any) : {};
        const apiKey = String(aiSettings.apiKey || '');
        if (!apiKey) {
            return NextResponse.json(
                { error: 'AI not configured' },
                { status: 503 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const runtimeModel = resolveRuntimeModelConfig(aiSettings, {
            temperature: 0.4,
            topP: 0.85,
            topK: 40,
            maxOutputTokens: 2048,
        });
        const model = genAI.getGenerativeModel({
            model: runtimeModel.modelId,
            generationConfig: runtimeModel.generationConfig,
            ...(runtimeModel.modelConfig || {}),
        });

        const taskSpecificGuidelines = taskType === 'speaking'
            ? `## SPEAKING TASK EVALUATION
- Evaluate as if this were transcribed speech
- Consider natural speech patterns, pauses represented by "...", self-corrections
- Assess pronunciation feasibility based on written form
- Calculate effective WPM: ${wordCount ? Math.round((wordCount / timeSpent) * 60) : 'N/A'} (target: ${targetWpm || 'N/A'})
- Latency/hesitation patterns in the response`
            : `## WRITING TASK EVALUATION
- Evaluate formal/informal register appropriateness
- Check paragraph structure and organization
- Assess vocabulary range and precision
- Word count: ${wordCount || 'N/A'} (target: ${minWords || 'N/A'}-${maxWords || 'N/A'})
- Time spent: ${timeSpent} seconds`;

        const repeatContext =
            mode === 'repeat_correction'
                ? `## REPEAT-CORRECTION MODE (STRICT)
- You must validate whether the user's response matches the expected corrected text.
- Focus on correctness and fidelity to the target.
- Be tolerant of minor punctuation differences and filler words, but NOT tense/article/preposition errors.
- Provide a boolean pass/fail with short notes and a similarity score.

## EXPECTED CORRECT TEXT (TARGET):
"""
${expectedText || ''}
"""
`
                : '';

        const requiredOutputFormat =
            mode === 'repeat_correction'
                ? `{
    "assessment": {
        "overallScore": 0-100,
        "fluencyScore": 0-10,
        "accuracyScore": 0-10,
        "lexicalScore": 0-10,
        "coherenceScore": 0-10,
        "taskCompletionScore": 0-10,
        "estimatedCEFR": "A1" | "A2" | "B1" | "B2" | "C1" | "C2",
        "estimatedILR": "0" | "0+" | "1" | "1+" | "2" | "2+" | "3" | "3+" | "4",
        "latencyFeedback": "EXCELLENT" | "ACCEPTABLE" | "SLOW" | "CRITICAL"
    },
    "errors": [
        {
            "category": "articles" | "prepositions" | "tense" | "word_order" | "collocation" | "spelling" | "punctuation" | "register" | "cohesion" | "other",
            "severity": 1-5,
            "bad": "exact text from response",
            "good": "correct version",
            "reason": "brief explanation with CEFR reference"
        }
    ],
    "strengths": ["specific strength 1"],
    "areasForImprovement": ["area 1"],
    "verdict": "One sentence summary",
    "progressNote": "Short next step",
    "correctedVersion": "The expected correct text (copy of target)",
    "repeat": {
        "targetText": "The expected correct text (copy of target)",
        "repetitions": 1,
        "passCriteria": "Exact meaning and grammar match; minor punctuation tolerated"
    },
    "repeatCheck": {
        "passed": true | false,
        "similarity": 0-100,
        "notes": ["short note 1", "short note 2"]
    }
}`
                : `{
    "assessment": {
        "overallScore": 0-100,
        "fluencyScore": 0-10,
        "accuracyScore": 0-10,
        "lexicalScore": 0-10,
        "coherenceScore": 0-10,
        "taskCompletionScore": 0-10,
        "estimatedCEFR": "A1" | "A2" | "B1" | "B2" | "C1" | "C2",
        "estimatedILR": "0" | "0+" | "1" | "1+" | "2" | "2+" | "3" | "3+" | "4",
        "latencyFeedback": "EXCELLENT" | "ACCEPTABLE" | "SLOW" | "CRITICAL"
    },
    "errors": [
        {
            "category": "articles" | "prepositions" | "tense" | "word_order" | "collocation" | "spelling" | "punctuation" | "register" | "cohesion" | "other",
            "severity": 1-5,
            "bad": "exact text from response",
            "good": "correct version",
            "reason": "brief explanation with CEFR reference"
        }
    ],
    "strengths": ["specific strength 1", "specific strength 2"],
    "areasForImprovement": ["area 1", "area 2"],
    "drillCommand": {
        "instruction": "what they must practice",
        "repetitions": 5-20,
        "pattern": "the pattern to drill"
    },
    "verdict": "One memorable sentence summarizing performance",
    "progressNote": "What they need to reach next CEFR level",
    "correctedVersion": "The user's text with all errors corrected",
    "repeat": {
        "targetText": "The correctedVersion text",
        "repetitions": 3-15,
        "passCriteria": "Repeat the correctedVersion without new grammar errors"
    }
}`;

        const evaluationPrompt = `${buildDrillSergeantPrompt(resolvedContext.targetLanguageName)}

${taskSpecificGuidelines}
${repeatContext}

## CURRENT EVALUATION CONTEXT:
- **Task Type**: ${taskType.toUpperCase()}
- **User CEFR Level**: ${userLevel}
- **Time Allowed/Spent**: ${timeSpent} seconds
${rubric?.length ? `- **Assessment Rubric Points**:\n${rubric.map((r, i) => `  ${i + 1}. ${r}`).join('\n')}` : ''}

## TASK PROMPT GIVEN TO USER:
"""
${prompt}
"""

## USER'S RESPONSE TO EVALUATE:
"""
${userResponse}
"""

## REQUIRED OUTPUT FORMAT (JSON):
${requiredOutputFormat}
Analyze strictly against CEFR ${userLevel} standards. Be precise with error identification. Return ONLY valid JSON.

${languagePromptBlock}`;


        const result = await model.generateContent(evaluationPrompt);
        const text = result.response.text();
        
        // Clean JSON from markdown code blocks if present
        const cleanedText = text.replace(/```json\n?|\n?```/g, '').trim();
        
        let evaluation: PerformEvaluation;
        try {
            evaluation = JSON.parse(cleanedText);
        } catch {
            console.error('Failed to parse AI response:', cleanedText);
            // Return a fallback evaluation
            evaluation = {
                assessment: {
                    overallScore: 50,
                    fluencyScore: 5,
                    accuracyScore: 5,
                    lexicalScore: 5,
                    coherenceScore: 5,
                    taskCompletionScore: 5,
                    estimatedCEFR: userLevel,
                    estimatedILR: '1',
                    latencyFeedback: 'ACCEPTABLE',
                },
                errors: [],
                strengths: ['Response submitted'],
                areasForImprovement: ['Unable to process detailed feedback'],
                verdict: 'Evaluation processing error. Your response was received.',
                progressNote: 'Please try again for detailed feedback.',
            };
        }

        const repetitionsFromModel = evaluation?.drillCommand?.repetitions;
        const targetText = (mode === 'repeat_correction' ? expectedText : evaluation?.correctedVersion) || evaluation?.correctedVersion;
        evaluation.repeat = evaluation.repeat || {
            targetText: String(targetText || ''),
            repetitions: typeof repetitionsFromModel === 'number' ? repetitionsFromModel : mode === 'repeat_correction' ? 1 : 5,
            passCriteria: mode === 'repeat_correction'
                ? 'Exact meaning and grammar match; minor punctuation tolerated'
                : 'Repeat the corrected version without new grammar errors',
        };

        if (mode === 'repeat_correction' && !evaluation.repeatCheck) {
            evaluation.repeatCheck = {
                passed: evaluation.assessment.overallScore >= 80,
                similarity: evaluation.assessment.overallScore,
                notes: [],
            };
        }

        return NextResponse.json({
            success: true,
            evaluation,
            metadata: {
                taskType,
                userLevel,
                timeSpent,
                wordCount,
                mode,
                evaluatedAt: new Date().toISOString(),
            },
        });

    } catch (error) {
        console.error('Error evaluating perform task:', error);
        return NextResponse.json(
            { 
                error: 'Evaluation failed',
                message: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
