// ============================================
// STATS CARD COMPONENT
// User profile and weekly stats
// ============================================

'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Shield, Activity, Flame } from 'lucide-react';
import type { User, UserStats } from "@/types";

interface StatsCardProps {
    appUser: User | null;
    stats: UserStats | null;
    inputHours: { listening: number; reading: number; total: number };
}

export function StatsCard({ appUser, stats, inputHours }: StatsCardProps) {
    return (
        <>
            {/* Profile Card */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader className="pb-2">
                    <CardTitle className="text-white text-lg flex items-center gap-2">
                        <Shield className="w-4 h-4 text-[#00f3ff]" />
                        OPERATOR PROFILE
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                            <span className="text-zinc-500 text-sm">RANK</span>
                            <span className="text-[#00f3ff] font-bold">{appUser?.role || 'RECRUIT'}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                            <span className="text-zinc-500 text-sm">LEVEL</span>
                            <span className="text-white font-bold">{appUser?.cefrLevel || 'A1'}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                            <span className="text-zinc-500 text-sm">XP</span>
                            <span className="text-[#00ff41] font-bold">{stats?.totalPoints || 0}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Weekly Stats */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader className="pb-2">
                    <CardTitle className="text-white text-lg flex items-center gap-2">
                        <Activity className="w-4 h-4 text-[#00f3ff]" />
                        WEEKLY STATS
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">

                    {/* Input Hours */}
                    <div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-zinc-400">Input Time</span>
                            <span className="text-white">{inputHours.total}h</span>
                        </div>
                        <Progress value={Math.min((inputHours.total / 10) * 100, 100)} className="h-1" />
                        <p className="text-xs text-zinc-600 mt-1">Goal: 10h / week</p>
                    </div>

                    {/* Streak */}
                    <div className="flex items-center gap-4 p-4 bg-black/40 border border-zinc-800">
                        <Flame className={`w-8 h-8 ${stats?.currentStreak ? 'text-[#ff0033]' : 'text-zinc-700'}`} />
                        <div>
                            <p className="text-2xl font-bold text-white">{stats?.currentStreak || 0}</p>
                            <p className="text-xs text-zinc-500">DAY STREAK</p>
                        </div>
                    </div>

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-2 gap-2">
                        <div className="p-3 bg-black/40 border border-zinc-800 text-center">
                            <p className="text-lg font-bold text-white">{stats?.totalChunks || 0}</p>
                            <p className="text-[10px] text-zinc-500 uppercase">Chunks</p>
                        </div>
                        <div className="p-3 bg-black/40 border border-zinc-800 text-center">
                            <p className="text-lg font-bold text-white">{stats?.weeklyPoints || 0}</p>
                            <p className="text-[10px] text-zinc-500 uppercase">Wk Pts</p>
                        </div>
                    </div>

                </CardContent>
            </Card>
        </>
    );
}
