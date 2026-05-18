"use client";

import { cn } from "@/lib/utils";

interface SystemFeedbackProps {
    title: string;
    details?: string[];
    status: "success" | "error" | "info";
    className?: string;
}

export function SystemFeedback({ title, details, status, className }: SystemFeedbackProps) {
    const colors = {
        success: {
            border: "border-[#00ff41]",
            text: "text-[#00ff41]",
            bg: "bg-[#00ff41]/5",
            icon: "[OK]"
        },
        error: {
            border: "border-[#ff0033]",
            text: "text-[#ff0033]",
            bg: "bg-[#ff0033]/5",
            icon: "[!]"
        },
        info: {
            border: "border-[#00f3ff]",
            text: "text-[#00f3ff]",
            bg: "bg-[#00f3ff]/5",
            icon: "[i]"
        }
    };

    const c = colors[status];

    return (
        <div className={cn("border p-4 font-mono my-4", c.border, c.text, c.bg, className)}>
            <div className="flex items-center gap-2 mb-2 font-bold uppercase">
                <span>{c.icon}</span>
                <span>{title}</span>
            </div>
            {details && details.length > 0 && (
                <div className="text-sm space-y-1 opacity-90 pl-4 border-l border-current">
                    {details.map((detail, index) => (
                        <div key={index}>{">"} {detail}</div>
                    ))}
                </div>
            )}
            <div className="mt-2 animate-pulse">█</div>
        </div>
    );
}
