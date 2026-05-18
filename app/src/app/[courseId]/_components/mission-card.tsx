// ============================================
// MISSION CARD COMPONENT
// Shows current mission/lesson for the course
// ============================================

'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Zap, Target, Shield } from 'lucide-react';
import type { Volume, Chapter, Lesson } from "@/types";

interface MissionCardProps {
    mission: {
        volume: Volume | null;
        chapter: Chapter | null;
        lesson: Lesson | null;
    };
    loading: boolean;
    onNavigate: (mode: 'acquire' | 'forge' | 'perform') => void;
    courseId: string;
}

export function MissionCard({ mission, loading, onNavigate, courseId }: MissionCardProps) {
    return (
        <Card className="border-zinc-800 bg-zinc-900/30 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#00f3ff] via-[#00f3ff]/50 to-transparent" />
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-[#00f3ff] text-xl tracking-wider flex items-center gap-2">
                            <Target className="w-5 h-5" />
                            CURRENT MISSION
                        </CardTitle>
                        <p className="text-zinc-500 text-sm mt-1">
                            {mission.volume ? (
                                `VOLUME ${mission.volume.volumeNumber} > CH.${mission.chapter?.chapterNumber || '?'} > LESSON ${mission.lesson?.lessonNumber || '?'}`
                            ) : (
                                "NO MISSION DATA"
                            )}
                        </p>
                    </div>
                    <Link href={`/${courseId}/curriculum`}>
                        <Button variant="outline" size="sm" className="border-zinc-700 text-zinc-400 hover:text-white hover:border-white rounded-none">
                            MAPA COMPLETO
                        </Button>
                    </Link>
                </div>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="h-32 flex items-center justify-center text-zinc-500 animate-pulse">
                        {">"} CALCULANDO TRAYECTORIA...
                    </div>
                ) : mission.lesson ? (
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-2xl text-white font-bold mb-2">
                                {mission.lesson.title}
                            </h3>
                            <p className="text-zinc-400">
                                {mission.lesson.description}
                            </p>
                        </div>

                        {/* Mission Action Buttons */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Button
                                onClick={() => onNavigate('acquire')}
                                className="h-auto py-6 bg-[#00f3ff]/10 border border-[#00f3ff]/50 hover:bg-[#00f3ff]/20 text-[#00f3ff] rounded-none flex flex-col gap-2 group"
                            >
                                <BookOpen className="w-6 h-6 group-hover:scale-110 transition-transform" />
                                <span className="font-bold">ACQUIRE</span>
                                <span className="text-xs opacity-70">LEARN</span>
                            </Button>

                            <Button
                                onClick={() => onNavigate('forge')}
                                className="h-auto py-6 bg-[#ffa500]/10 border border-[#ffa500]/50 hover:bg-[#ffa500]/20 text-[#ffa500] rounded-none flex flex-col gap-2 group"
                            >
                                <Zap className="w-6 h-6 group-hover:scale-110 transition-transform" />
                                <span className="font-bold">FORGE</span>
                                <span className="text-xs opacity-70">PRACTICE</span>
                            </Button>

                            <Button
                                onClick={() => onNavigate('perform')}
                                className="h-auto py-6 bg-[#ff0033]/10 border border-[#ff0033]/50 hover:bg-[#ff0033]/20 text-[#ff0033] rounded-none flex flex-col gap-2 group"
                            >
                                <Target className="w-6 h-6 group-hover:scale-110 transition-transform" />
                                <span className="font-bold">PERFORM</span>
                                <span className="text-xs opacity-70">TEST</span>
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <Shield className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                        <p className="text-zinc-400 mb-4">No hay misiones activas disponibles.</p>
                        <Link href={`/${courseId}/curriculum`}>
                            <Button className="bg-[#00f3ff] text-black hover:bg-[#00f3ff]/80 rounded-none">
                                IR AL CURRICULUM
                            </Button>
                        </Link>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
