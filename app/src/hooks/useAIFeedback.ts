'use client';

import { useState, useCallback } from 'react';
import type { AIRequestContext, CEFRLevel, SessionMode, AIFeedback } from '@/types';
import { useAuth } from '@/lib/firebase/auth';

interface FeedbackRequest {
    userInput: string;
    userLevel: CEFRLevel;
    mode: SessionMode;
    targetStructure?: string;
    previousErrors?: string[];
    aiContext?: AIRequestContext;
}

interface FeedbackResponse {
    success: boolean;
    feedback: AIFeedback | null;
    rawResponse?: string;
    error?: string;
}

export function useAIFeedback() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<AIFeedback | null>(null);
    const [rawResponse, setRawResponse] = useState<string | null>(null);

    const getFeedback = useCallback(async (request: FeedbackRequest): Promise<FeedbackResponse> => {
        setLoading(true);
        setError(null);
        setFeedback(null);
        setRawResponse(null);

        try {
            if (!user) {
                throw new Error('User not authenticated');
            }

            const token = await user.getIdToken();
            const response = await fetch('/api/feedback', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(request),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to get feedback');
            }

            setFeedback(data.feedback);
            setRawResponse(data.rawResponse);

            return {
                success: true,
                feedback: data.feedback,
                rawResponse: data.rawResponse,
            };
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error';
            setError(errorMessage);
            return {
                success: false,
                feedback: null,
                error: errorMessage,
            };
        } finally {
            setLoading(false);
        }
    }, [user]);

    const clearFeedback = useCallback(() => {
        setFeedback(null);
        setRawResponse(null);
        setError(null);
    }, []);

    return {
        loading,
        error,
        feedback,
        rawResponse,
        getFeedback,
        clearFeedback,
    };
}
