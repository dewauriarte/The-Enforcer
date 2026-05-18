"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface AudioSpectrogramProps {
    isActive?: boolean;
    className?: string;
    barColor?: string;
}

export function AudioSpectrogram({ isActive = true, className, barColor = "#00f3ff" }: AudioSpectrogramProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const barColorRef = useRef(barColor);
    const animationRef = useRef<number>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        barColorRef.current = barColor;
    }, [barColor]);

    useEffect(() => {
        let cancelled = false;

        const cleanup = () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => track.stop());
                streamRef.current = null;
            }
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
            if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
                audioContextRef.current.close();
            }
        };
        const startVisualization = () => {
            if (!canvasRef.current || !analyserRef.current) return;

            const canvas = canvasRef.current;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            const bufferLength = analyserRef.current.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            const draw = () => {
                animationRef.current = requestAnimationFrame(draw);
                analyserRef.current!.getByteFrequencyData(dataArray);

                ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                const barWidth = (canvas.width / bufferLength) * 2.5;
                let x = 0;

                ctx.fillStyle = "rgba(0, 243, 255, 0.2)";
                ctx.fillRect(0, canvas.height / 2, canvas.width, 1);

                for (let i = 0; i < bufferLength; i++) {
                    const val = dataArray[i];
                    const barHeight = val < 10 ? 2 : val / 2;

                    if (barHeight > 2) {
                        ctx.fillStyle = val > 200 ? "#ff0033" : barColorRef.current;
                        ctx.fillRect(x, (canvas.height - barHeight) / 2, barWidth, barHeight);
                    }

                    x += barWidth + 1;
                }
            };

            draw();
        };

        if (isActive && !streamRef.current) {
            navigator.mediaDevices
                .getUserMedia({ audio: true })
                .then((audioStream) => {
                    if (cancelled) {
                        audioStream.getTracks().forEach((track) => track.stop());
                        return;
                    }

                    streamRef.current = audioStream;
                    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                    audioContextRef.current = audioCtx;

                    const analyser = audioCtx.createAnalyser();
                    analyser.fftSize = 256;
                    analyserRef.current = analyser;

                    const source = audioCtx.createMediaStreamSource(audioStream);
                    source.connect(analyser);

                    startVisualization();
                })
                .catch((err) => {
                    console.error("Microphone access denied:", err);
                    setError("MIC_ACCESS_DENIED");
                });
        }

        if (!isActive) {
            cleanup();
        }

        return () => {
            cancelled = true;
            cleanup();
        };
    }, [isActive]);

    return (
        <div className={cn("relative w-full h-24 bg-black/50 border-t border-zinc-800", className)}>
            {error ? (
                <div className="absolute inset-0 flex items-center justify-center text-terminal-red font-mono text-xs">
                    [!] {error}
                </div>
            ) : (
                <canvas
                    ref={canvasRef}
                    width={600}
                    height={100}
                    className="w-full h-full opacity-80"
                />
            )}
            <div className="absolute top-2 right-2 text-[10px] text-zinc-500 font-mono">
                {isActive ? "MIC_ACTIVE" : "MIC_STANDBY"}
            </div>
        </div>
    );
}
