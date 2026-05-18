"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface RecruitAvatarProps {
    seed: string;
    className?: string;
    integrity?: number; // 0-100
}

export function RecruitAvatar({ seed, className, integrity = 100 }: RecruitAvatarProps) {
    // Simple PCG: Generate colors/shapes from seed string
    const shapes = useMemo(() => {
        let hash = 0;
        for (let i = 0; i < seed.length; i++) {
            hash = seed.charCodeAt(i) + ((hash << 5) - hash);
        }

        // Generate 3 shapes
        return [0, 1, 2].map((i) => {
            const val = Math.abs(hash >> (i * 8)) % 255;
            return {
                rotation: val % 360,
                scale: 0.5 + (val % 50) / 100,
                color: val > 128 ? "#00f3ff" : "#0099aa" // Base cyan variations
            };
        });
    }, [seed]);

    const isCritical = integrity < 40;
    const isDamaged = integrity < 70;

    return (
        <div className={cn("relative overflow-hidden w-12 h-12 bg-black border border-zinc-800 flex items-center justify-center", className)}>
            <svg viewBox="0 0 100 100" className={cn("w-full h-full", isCritical ? "animate-pulse" : "")}>
                <defs>
                    <filter id="glitch">
                        <feTurbulence type="fractalNoise" baseFrequency={isCritical ? "0.15" : "0.01"} numOctaves="1" result="warp" />
                        <feDisplacementMap xChannelSelector="R" yChannelSelector="G" scale={isCritical ? "10" : "0"} in="SourceGraphic" in2="warp" />
                    </filter>
                </defs>

                <g filter={isDamaged ? "url(#glitch)" : ""}>
                    {/* Base Tech Circle */}
                    <circle cx="50" cy="50" r="45" stroke={isCritical ? "#ff0033" : "#00f3ff"} strokeWidth="1" fill="none" opacity="0.5" />

                    {/* Center Hex/Shape */}
                    {shapes.map((s, i) => (
                        <rect
                            key={i}
                            x="35"
                            y="35"
                            width="30"
                            height="30"
                            stroke={isCritical ? "#ff0033" : s.color}
                            strokeWidth="2"
                            fill="none"
                            transform={`rotate(${s.rotation} 50 50) scale(${s.scale})`}
                            className="origin-center"
                        />
                    ))}

                    {/* Crosshairs */}
                    <line x1="50" y1="10" x2="50" y2="20" stroke={isCritical ? "#ff0033" : "white"} strokeWidth="1" />
                    <line x1="50" y1="80" x2="50" y2="90" stroke={isCritical ? "#ff0033" : "white"} strokeWidth="1" />
                    <line x1="10" y1="50" x2="20" y2="50" stroke={isCritical ? "#ff0033" : "white"} strokeWidth="1" />
                    <line x1="80" y1="50" x2="90" y2="50" stroke={isCritical ? "#ff0033" : "white"} strokeWidth="1" />
                </g>
            </svg>

            {/* Glitch Overlay */}
            {isCritical && (
                <div className="absolute inset-0 bg-red-500/10 mix-blend-overlay animate-pulse pointer-events-none" />
            )}
        </div>
    );
}
