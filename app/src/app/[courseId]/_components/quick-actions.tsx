// ============================================
// QUICK ACTIONS COMPONENT
// Shortcut cards for quick navigation
// ============================================

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from "@/components/ui/card";
import { Zap, Target, Shuffle, Trophy, Search, BookOpen } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getAllPublishedDrills } from '@/lib/firebase/content';
import type { Drill } from '@/types';

interface QuickActionsProps {
    courseId: string;
}

export function QuickActions({ courseId }: QuickActionsProps) {
    const router = useRouter();
    const [randomDrill, setRandomDrill] = useState<Drill | null>(null);

    // Load a random drill for quick start
    useEffect(() => {
        async function loadRandomDrill() {
            try {
                const scopedDrills = await getAllPublishedDrills(20, courseId);
                if (scopedDrills.length > 0) {
                    const randomIndex = Math.floor(Math.random() * scopedDrills.length);
                    setRandomDrill(scopedDrills[randomIndex]);
                }
            } catch (e) {
                console.warn('Could not load random drill', e);
            }
        }
        loadRandomDrill();
    }, [courseId]);

    const handleQuickDrill = () => {
        if (randomDrill) {
            router.push(`/${courseId}/forge?drillId=${randomDrill.id}`);
        } else {
            router.push(`/${courseId}/drills`);
        }
    };

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Browse Drills */}
            <Link href={`/${courseId}/drills`} className="block">
                <Card className="border-zinc-800 bg-zinc-900/30 hover:border-[#ffa500]/50 transition-colors cursor-pointer h-full group">
                    <CardContent className="p-4 flex flex-col items-center text-center gap-3">
                        <div className="p-3 bg-[#ffa500]/10 rounded-lg border border-[#ffa500]/30 group-hover:bg-[#ffa500]/20 transition-colors">
                            <Search className="w-6 h-6 text-[#ffa500]" />
                        </div>
                        <div>
                            <h4 className="text-white font-bold text-sm">BROWSE DRILLS</h4>
                            <p className="text-xs text-zinc-500 mt-1">Explore all drills</p>
                        </div>
                    </CardContent>
                </Card>
            </Link>

            {/* Browse Quizzes */}
            <Link href={`/${courseId}/quizzes`} className="block">
                <Card className="border-zinc-800 bg-zinc-900/30 hover:border-[#ff0033]/50 transition-colors cursor-pointer h-full group">
                    <CardContent className="p-4 flex flex-col items-center text-center gap-3">
                        <div className="p-3 bg-[#ff0033]/10 rounded-lg border border-[#ff0033]/30 group-hover:bg-[#ff0033]/20 transition-colors">
                            <Target className="w-6 h-6 text-[#ff0033]" />
                        </div>
                        <div>
                            <h4 className="text-white font-bold text-sm">BROWSE QUIZZES</h4>
                            <p className="text-xs text-zinc-500 mt-1">Explore all quizzes</p>
                        </div>
                    </CardContent>
                </Card>
            </Link>

            {/* Quick Drill (Random) */}
            <button onClick={handleQuickDrill} className="block w-full text-left">
                <Card className="border-zinc-800 bg-zinc-900/30 hover:border-[#ffa500]/50 transition-colors cursor-pointer h-full group">
                    <CardContent className="p-4 flex flex-col items-center text-center gap-3">
                        <div className="p-3 bg-zinc-800 rounded-lg border border-zinc-700 group-hover:border-[#ffa500]/50 transition-colors">
                            <Shuffle className="w-6 h-6 text-[#ffa500]" />
                        </div>
                        <div>
                            <h4 className="text-white font-bold text-sm">QUICK DRILL</h4>
                            <p className="text-xs text-zinc-500 mt-1">Random practice</p>
                        </div>
                    </CardContent>
                </Card>
            </button>

            {/* Daily Challenge */}
            <Link href={`/${courseId}/perform`} className="block">
                <Card className="border-zinc-800 bg-zinc-900/30 hover:border-[#00f3ff]/50 transition-colors cursor-pointer h-full group">
                    <CardContent className="p-4 flex flex-col items-center text-center gap-3">
                        <div className="p-3 bg-[#00f3ff]/10 rounded-lg border border-[#00f3ff]/30 group-hover:bg-[#00f3ff]/20 transition-colors">
                            <Trophy className="w-6 h-6 text-[#00f3ff]" />
                        </div>
                        <div>
                            <h4 className="text-white font-bold text-sm">DAILY CHALLENGE</h4>
                            <p className="text-xs text-zinc-500 mt-1">Test your skills</p>
                        </div>
                    </CardContent>
                </Card>
            </Link>
        </div>
    );
}
