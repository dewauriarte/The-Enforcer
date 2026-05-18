"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatsOverview() {
    // Mock metrics
    const metrics = {
        fluency: 72,
        accuracy: 65,
        vocabulary: 81,
        drillsCompleted: 142,
        streak: 4
    };

    const renderBar = (value: number, color: string) => (
        <div className="h-1.5 w-full bg-zinc-800 overflow-hidden mt-2">
            <div
                className={cn("h-full transition-all duration-1000", color)}
                style={{ width: `${value}%` }}
            />
        </div>
    );

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 w-full max-w-full overflow-hidden">
            <Card className="border-zinc-800 bg-zinc-900/30 p-4 font-mono w-full">
                <div className="flex justify-between items-end mb-1">
                    <span className="text-xs text-zinc-500 truncate mr-2">ACCURACY</span>
                    <span className="text-lg font-bold text-[#00f3ff]">{metrics.accuracy}%</span>
                </div>
                {renderBar(metrics.accuracy, "bg-[#00f3ff]")}
            </Card>

            <Card className="border-zinc-800 bg-zinc-900/30 p-4 font-mono w-full">
                <div className="flex justify-between items-end mb-1">
                    <span className="text-xs text-zinc-500 truncate mr-2">FLUENCY</span>
                    <span className="text-lg font-bold text-[#00ff41]">{metrics.fluency}%</span>
                </div>
                {renderBar(metrics.fluency, "bg-[#00ff41]")}
            </Card>

            <Card className="border-zinc-800 bg-zinc-900/30 p-4 font-mono w-full">
                <div className="flex justify-between items-end mb-1">
                    <span className="text-xs text-zinc-500 truncate mr-2">VOCAB_BANK</span>
                    <span className="text-lg font-bold text-white">{metrics.vocabulary}/100</span>
                </div>
                {renderBar(metrics.vocabulary, "bg-white")}
            </Card>

            <Card className="border-zinc-800 bg-zinc-900/30 p-4 font-mono flex items-center justify-between w-full">
                <div className="overflow-hidden">
                    <span className="text-xs text-zinc-500 block truncate">TOTAL_DRILLS</span>
                    <span className="text-2xl font-bold text-white">{metrics.drillsCompleted}</span>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                    <span className="text-xs text-zinc-500 block">STREAK</span>
                    <div className="flex gap-1 mt-1">
                        {[1, 2, 3, 4].map(d => (
                            <div key={d} className="w-1.5 h-4 bg-[#ff0033]" />
                        ))}
                    </div>
                </div>
            </Card>
        </div>
    );
}
