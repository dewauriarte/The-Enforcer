"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface SystemTypewriterProps {
    text: string;
    speed?: number;
    delay?: number;
    className?: string;
    onComplete?: () => void;
    showCursor?: boolean;
}

export function SystemTypewriter({
    text,
    speed = 30,
    delay = 0,
    className,
    onComplete,
    showCursor = true,
}: SystemTypewriterProps) {
    const [displayedText, setDisplayedText] = useState("");
    const [isComplete, setIsComplete] = useState(false);
    const hasStarted = useRef(false);
    const hasCalledComplete = useRef(false);

    useEffect(() => {
        // Reset when text changes
        setDisplayedText("");
        setIsComplete(false);
        hasStarted.current = false;
        hasCalledComplete.current = false;

        const delayTimer = setTimeout(() => {
            hasStarted.current = true;
            let currentIndex = 0;

            const typeInterval = setInterval(() => {
                if (currentIndex < text.length) {
                    setDisplayedText(text.slice(0, currentIndex + 1));
                    currentIndex++;
                } else {
                    clearInterval(typeInterval);
                    setIsComplete(true);
                }
            }, speed);

            return () => clearInterval(typeInterval);
        }, delay);

        return () => clearTimeout(delayTimer);
    }, [text, speed, delay]);

    // Call onComplete separately to avoid issues
    useEffect(() => {
        if (isComplete && onComplete && !hasCalledComplete.current) {
            hasCalledComplete.current = true;
            onComplete();
        }
    }, [isComplete, onComplete]);

    return (
        <span className={cn("font-mono", className)}>
            {displayedText}
            {showCursor && (
                <span
                    className={cn(
                        "inline-block w-2 h-4 ml-0.5 align-text-bottom",
                        isComplete ? "animate-pulse bg-[#00f3ff]" : "bg-[#00f3ff]"
                    )}
                />
            )}
        </span>
    );
}
