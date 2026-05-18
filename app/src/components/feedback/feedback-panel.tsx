'use client';

import type { AIFeedback } from '@/types';

interface FeedbackPanelProps {
    feedback: AIFeedback | null;
    loading?: boolean;
    className?: string;
}

/**
 * Full feedback panel — displays AI assessment results with
 * scores, error breakdown, drill commands, and verdict.
 * 
 * Military/terminal theme consistent with The Enforcer UI.
 */
export function FeedbackPanel({ feedback, loading, className }: FeedbackPanelProps) {
    if (loading) {
        return (
            <div className={`border border-[#00f3ff]/30 bg-zinc-950 p-6 font-mono ${className || ''}`}>
                <div className="flex items-center gap-3 text-[#00f3ff]">
                    <div className="relative">
                        <div className="w-6 h-6 border-2 border-[#00f3ff]/30 rounded-full" />
                        <div className="absolute top-0 left-0 w-6 h-6 border-2 border-[#00f3ff] border-t-transparent rounded-full animate-spin" />
                    </div>
                    <span className="text-sm tracking-widest animate-pulse">ANALYZING RESPONSE...</span>
                </div>
            </div>
        );
    }

    if (!feedback) return null;

    const { assessment, errors, drillCommand, verdict } = feedback;

    return (
        <div className={`border border-[#00f3ff]/20 bg-zinc-950 font-mono divide-y divide-zinc-800 ${className || ''}`}>
            {/* Assessment Scores */}
            {assessment && (
                <div className="p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs tracking-widest text-[#00f3ff] uppercase font-bold">
                        <span>[ASSESSMENT]</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <ScoreBlock label="Overall" value={assessment.overallRating} max={5} />
                        <ScoreBlock label="Fluency" value={assessment.fluencyScore} max={10} />
                        <ScoreBlock label="Accuracy" value={assessment.accuracyScore} max={10} />
                        <LatencyBadge latency={assessment.latencyFeedback} />
                    </div>
                </div>
            )}

            {/* Error Items */}
            {errors && errors.length > 0 && (
                <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-xs tracking-widest text-[#ff0033] uppercase font-bold">
                            [ERRORS DETECTED: {errors.length}]
                        </span>
                    </div>
                    <div className="space-y-2">
                        {errors.map((error, i) => (
                            <div
                                key={i}
                                className="flex items-start gap-3 p-2 bg-[#ff0033]/5 border border-[#ff0033]/10 rounded-sm"
                            >
                                <span className="flex-shrink-0 text-xs px-1.5 py-0.5 bg-[#ff0033]/20 text-[#ff0033] rounded-sm font-bold">
                                    S{error.severity}
                                </span>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 text-xs">
                                        <span className="text-zinc-400 uppercase">{error.category}</span>
                                    </div>
                                    {error.bad && (
                                        <p className="text-xs text-zinc-500 mt-1">
                                            <span className="text-[#ff0033]">✗</span> {error.bad}
                                        </p>
                                    )}
                                    {error.good && (
                                        <p className="text-xs text-zinc-400 mt-0.5">
                                            <span className="text-[#00ff41]">✓</span> {error.good}
                                        </p>
                                    )}
                                    {error.reason && (
                                        <p className="text-xs text-zinc-500 mt-1 italic">{error.reason}</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Drill Command */}
            {drillCommand && (
                <div className="p-4 space-y-2">
                    <div className="text-xs tracking-widest text-[#ffa500] uppercase font-bold">
                        [DRILL COMMAND]
                    </div>
                    <div className="bg-[#ffa500]/5 border border-[#ffa500]/20 p-3 rounded-sm space-y-1">
                        <p className="text-sm text-zinc-200">{drillCommand.instruction}</p>
                        <div className="flex gap-4 text-xs text-zinc-500">
                            <span>Pattern: <span className="text-zinc-300">{drillCommand.pattern}</span></span>
                            <span>Reps: <span className="text-zinc-300">{drillCommand.repetitions}×</span></span>
                        </div>
                    </div>
                </div>
            )}

            {/* Verdict */}
            {verdict && (
                <div className="p-4">
                    <div className="text-xs tracking-widest text-[#00ff41] uppercase font-bold mb-2">
                        [VERDICT]
                    </div>
                    <p className="text-sm text-zinc-300 leading-relaxed">{verdict}</p>
                </div>
            )}
        </div>
    );
}

// --- Internal sub-components ---

function ScoreBlock({ label, value, max }: { label: string; value: number; max: number }) {
    const pct = Math.round((value / max) * 100);
    const color = pct >= 70 ? '#00ff41' : pct >= 40 ? '#ffa500' : '#ff0033';

    return (
        <div className="space-y-1">
            <div className="text-xs text-zinc-500 uppercase">{label}</div>
            <div className="text-lg font-bold" style={{ color }}>
                {value}<span className="text-xs text-zinc-600">/{max}</span>
            </div>
            <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                />
            </div>
        </div>
    );
}

function LatencyBadge({ latency }: { latency: 'ACCEPTABLE' | 'SLOW' | 'CRITICAL' }) {
    const config = {
        ACCEPTABLE: { color: '#00ff41', label: 'FAST' },
        SLOW: { color: '#ffa500', label: 'SLOW' },
        CRITICAL: { color: '#ff0033', label: 'CRITICAL' },
    };
    const { color, label } = config[latency];

    return (
        <div className="space-y-1">
            <div className="text-xs text-zinc-500 uppercase">Latency</div>
            <div className="text-lg font-bold" style={{ color }}>
                {label}
            </div>
            <div className="h-1 rounded-full" style={{ backgroundColor: color }} />
        </div>
    );
}
