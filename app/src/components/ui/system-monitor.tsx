"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface SystemMonitorProps {
    className?: string;
}

export function SystemMonitor({ className }: SystemMonitorProps) {
    const [idleTime, setIdleTime] = useState(0);
    const lastActivityRef = useRef<number>(Date.now());
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        // Actualizar el tiempo inactivo cada segundo
        intervalRef.current = setInterval(() => {
            const elapsed = Math.floor((Date.now() - lastActivityRef.current) / 1000);
            setIdleTime(elapsed);
        }, 1000);

        // Resetear en cualquier actividad del usuario
        const resetIdle = () => {
            lastActivityRef.current = Date.now();
            setIdleTime(0);
        };

        // Eventos que detectan actividad
        const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
        events.forEach(event => {
            window.addEventListener(event, resetIdle, { passive: true });
        });

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
            events.forEach(event => {
                window.removeEventListener(event, resetIdle);
            });
        };
    }, []);

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    };

    const getStatusColor = () => {
        if (idleTime < 30) return "bg-[#00ff41]"; // Verde - Activo
        if (idleTime < 120) return "bg-[#00f3ff]"; // Cyan - Inactivo
        return "bg-[#ff3333]"; // Rojo - Abandonado
    };

    return (
        <div className={cn("font-mono text-xs flex items-center gap-2", className)}>
            <span className={cn("w-2 h-2 rounded-full animate-pulse", getStatusColor())} />
            <span className="text-zinc-400">IDLE_TIME:</span>
            <span className="text-[#00f3ff]">{formatTime(idleTime)}</span>
        </div>
    );
}
