"use client";

import { cn } from "@/lib/utils";
import { RecruitAvatar } from "./recruit-avatar";

interface SubjectFileProps {
    name: string;
    rank?: string;
    volume?: number;
    integrity?: number; // 0-100
    className?: string;
}

export function SubjectFile({ name, rank = "RECRUIT", volume = 1, integrity = 100, className }: SubjectFileProps) {
    // Generate a pseudo-ID from name
    const id = "OPERATOR-" + (name ? name.substring(0, 3).toUpperCase() : "UNK") + "-" + Math.floor(Math.random() * 9000 + 1000);

    const getStatus = (int: number) => {
        if (int >= 90) return { text: "OPTIMAL", color: "text-terminal-green" };
        if (int >= 50) return { text: "STABLE", color: "text-terminal-cyan" };
        return { text: "CRITICAL", color: "text-terminal-red" };
    };

    const status = getStatus(integrity);

    return (
        <div className={cn("flex items-center gap-4 font-mono text-xs border border-zinc-800 bg-black/80 p-2 pr-4", className)}>
            <RecruitAvatar seed={name || "user"} integrity={integrity} />

            <div className="space-y-1">
                <div className="flex items-center gap-2">
                    <span className="text-zinc-500">Subject:</span>
                    <span className="text-white font-bold tracking-widest uppercase">{name}</span>
                    <span className="text-zinc-600">[{id}]</span>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex gap-2">
                        <span className="text-zinc-500">Rank:</span>
                        <span className="text-white uppercase">{rank} (VOL.{volume})</span>
                    </div>

                    <div className="flex gap-2">
                        <span className="text-zinc-500">Status:</span>
                        <span className={cn("font-bold animate-pulse", status.color)}>{status.text}</span>
                    </div>
                </div>

                {/* Integrity Bar */}
                <div className="flex items-center gap-2">
                    <span className="text-zinc-500">Integrity:</span>
                    <div className="w-24 h-2 bg-zinc-900 border border-zinc-700 relative">
                        <div
                            className={cn("h-full transition-all duration-500", status.color.replace('text-', 'bg-'))}
                            style={{ width: `${integrity}%` }}
                        />
                    </div>
                    <span className={status.color}>{integrity}%</span>
                </div>
            </div>
        </div>
    );
}
