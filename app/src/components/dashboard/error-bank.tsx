"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/firebase/auth";
import { db } from "@/lib/firebase/config";
import { collection, query, where, orderBy, limit, getDocs, Timestamp } from "firebase/firestore";
import type { ErrorBankEntry, ErrorCategory } from "@/types";
import { RefreshCw } from "lucide-react";

// Default example errors for new users
const defaultErrors: ErrorBankEntry[] = [
    {
        id: "example-1",
        userId: "system",
        category: "prepositions",
        badExample: "I arrived to London",
        correction: "I arrived in London",
        severity: 3,
        occurrences: 0,
        lastSeen: new Date(),
        mastered: false
    },
    {
        id: "example-2",
        userId: "system",
        category: "tense",
        badExample: "I have went there",
        correction: "I have gone there",
        severity: 4,
        occurrences: 0,
        lastSeen: new Date(),
        mastered: false
    },
    {
        id: "example-3",
        userId: "system",
        category: "articles",
        badExample: "The nature is beautiful",
        correction: "Nature is beautiful",
        severity: 2,
        occurrences: 0,
        lastSeen: new Date(),
        mastered: false
    }
];

export function ErrorBank() {
    const { user } = useAuth();
    const [errors, setErrors] = useState<ErrorBankEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchErrors = async () => {
        if (!user) {
            setErrors(defaultErrors);
            setLoading(false);
            return;
        }

        try {
            // Fetch user's error bank entries from Firestore
            const errorBankRef = collection(db, 'error_bank');
            const q = query(
                errorBankRef,
                where('userId', '==', user.uid),
                orderBy('lastSeen', 'desc'),
                limit(10)
            );

            const snapshot = await getDocs(q);
            
            if (snapshot.empty) {
                // Show defaults for new users
                setErrors(defaultErrors);
            } else {
                const fetchedErrors: ErrorBankEntry[] = snapshot.docs.map(doc => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        userId: data.userId,
                        category: data.category as ErrorCategory,
                        badExample: data.badExample || data.word || '',
                        correction: data.correction || data.context || '',
                        severity: data.severity || 3,
                        occurrences: data.occurrences || data.reviewCount || 1,
                        lastSeen: data.lastSeen?.toDate() || data.createdAt?.toDate() || new Date(),
                        mastered: data.mastered || false
                    };
                });
                setErrors(fetchedErrors);
            }
        } catch (error) {
            console.error('Error fetching error bank:', error);
            setErrors(defaultErrors);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchErrors();
    }, [user]);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchErrors();
    };

    const getSeverityColor = (severity: number) => {
        if (severity >= 4) return "text-[#ff0033] border-[#ff0033]";
        if (severity === 3) return "text-orange-500 border-orange-500";
        return "text-[#00f3ff] border-[#00f3ff]";
    };

    return (
        <Card className="border-zinc-800 bg-zinc-900/30 font-mono">
            <CardHeader className="border-b border-zinc-800 pb-3">
                <div className="flex justify-between items-center">
                    <CardTitle className="text-[#ff0033] text-lg tracking-wider flex items-center gap-2">
                        <span>[!]</span> ERROR_BANK_DATABASE
                    </CardTitle>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="h-6 w-6 p-0 text-zinc-500 hover:text-[#00f3ff]"
                        >
                            <RefreshCw className={cn("h-3 w-3", refreshing && "animate-spin")} />
                        </Button>
                        <span className="text-xs text-zinc-500">{errors.length} RECORDS</span>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0">
                {loading ? (
                    <div className="p-4 space-y-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="space-y-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-6 w-full" />
                            </div>
                        ))}
                    </div>
                ) : errors.length === 0 ? (
                    <div className="p-8 text-center">
                        <p className="text-zinc-500 text-sm">No errors recorded yet.</p>
                        <p className="text-zinc-600 text-xs mt-2">Complete FORGE or PERFORM sessions to track errors.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-zinc-800">
                    {errors.map((error) => (
                        <div key={error.id} className="p-4 hover:bg-zinc-900/50 transition-colors group">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex gap-2">
                                    <span className={cn("text-xs px-1.5 py-0.5 border text-[10px]", getSeverityColor(error.severity))}>
                                        SEV.{error.severity}
                                    </span>
                                    <span className="text-xs text-zinc-500 uppercase">[{error.category}]</span>
                                </div>
                                <span className="text-xs text-zinc-600">
                                    Occurrences: {error.occurrences}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm mt-2">
                                <div className="text-zinc-400 group-hover:text-zinc-300 transition-colors break-words">
                                    <span className="text-[#ff0033] mr-2 flex-shrink-0">✗</span>
                                    <span className="line-through opacity-70 break-all">{error.badExample}</span>
                                </div>
                                <div className="text-white break-words">
                                    <span className="text-[#00ff41] mr-2 flex-shrink-0">✓</span>
                                    <span className="break-all">{error.correction}</span>
                                </div>
                            </div>

                            {error.mastered && (
                                <div className="mt-2 text-right">
                                    <span className="text-[10px] text-[#00ff41] border border-[#00ff41] px-1">
                                        MASTERED
                                    </span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                )}
                <div className="p-3 text-center border-t border-zinc-800">
                    <button className="text-xs text-zinc-500 hover:text-[#00f3ff] transition-colors">
                        VIEW_FULL_DATABASE {">>"}
                    </button>
                </div>
            </CardContent>
        </Card>
    );
}
