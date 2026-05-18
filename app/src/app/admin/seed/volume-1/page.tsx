// ============================================
// ADMIN SEED PAGE - Volume 1 (MERGED)
// Combines API endpoint + admin page content
// A0→A1 BOOTCAMP: Encendido del Sistema
// ============================================

'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/firebase/auth';
import { Loader2, CheckCircle, XCircle, Database } from 'lucide-react';
import Link from 'next/link';

// Import merged data
import { CHAPTERS, LESSONS } from './data';
import { SRS_CARDS, DRILLS, QUIZZES, RESOURCES } from './supplementary';

export default function SeedVolume1Page() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string; counts?: Record<string, number> } | null>(null);
    const [logs, setLogs] = useState<string[]>([]);

    const addLog = (msg: string) => {
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    const runSeed = async () => {
        if (!user) {
            setResult({ success: false, message: 'User not authenticated' });
            return;
        }

        setLoading(true);
        setResult(null);
        setLogs([]);

        try {
            addLog('📡 Calling server seed endpoint...');
            const token = await user.getIdToken();
            const res = await fetch('/api/seed-volumen1', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data?.details || data?.error || 'Failed to seed');
            }
            addLog('✅ Seed completed!');
            setResult({
                success: !!data?.success,
                message: data?.message || 'Seed completed',
                counts: data?.counts,
            });
        } catch (error) {
            console.error('Seed error:', error);
            addLog(`❌ Error: ${error}`);
            setResult({ success: false, message: String(error) });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto font-mono">
            <div className="mb-8">
                <Link href="/admin" className="text-zinc-400 hover:text-white text-sm">
                    ← Back to Admin
                </Link>
                <h1 className="text-2xl font-bold text-white mt-4 flex items-center gap-2">
                    <Database className="w-6 h-6 text-[#ff0033]" />
                    Seed VOLUMEN I (MERGED)
                </h1>
                <p className="text-zinc-400 text-sm mt-2">
                    Insert VOLUMEN I — BOOTCAMP A0→A1 with ALL content (combined from API + admin)
                </p>
            </div>

            <Card className="bg-zinc-900 border-zinc-800 mb-6">
                <CardHeader>
                    <CardTitle className="text-white">Content Preview (MERGED)</CardTitle>
                </CardHeader>
                <CardContent className="text-zinc-400 text-sm space-y-2">
                    <p><strong className="text-white">Volume:</strong> VOLUMEN I — BOOTCAMP A0→A1</p>
                    <p><strong className="text-white">CEFR:</strong> A0 → A1</p>
                    <p><strong className="text-white">Chapters:</strong> {CHAPTERS.length} (Setup → Toolkit)</p>
                    <p><strong className="text-white">Lessons:</strong> {LESSONS.length} lecciones con markdown</p>
                    <p><strong className="text-white">SRS Cards:</strong> {SRS_CARDS.length} tarjetas (chunks + IPA)</p>
                    <p><strong className="text-white">Drills:</strong> {DRILLS.length} drills (minimal pairs, grammar, speaking)</p>
                    <p><strong className="text-white">Quizzes:</strong> {QUIZZES.length} quizzes</p>
                    <p><strong className="text-white">Resources:</strong> {RESOURCES.length} recursos externos</p>
                    <div className="mt-4 p-3 bg-green-900/30 border border-green-700 rounded">
                        <p className="text-green-400 text-xs">
                            ✓ Este seed incluye TODO el contenido combinado de API + Admin
                        </p>
                    </div>
                </CardContent>
            </Card>

            <Button
                onClick={runSeed}
                disabled={loading || !user}
                className="w-full bg-[#ff0033] hover:bg-[#cc0029] text-white py-6 text-lg"
            >
                {loading ? (
                    <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Seeding...
                    </>
                ) : (
                    <>
                        <Database className="w-5 h-5 mr-2" />
                        Run MERGED Seed
                    </>
                )}
            </Button>

            {result && (
                <Card className={`mt-6 ${result.success ? 'border-green-500' : 'border-red-500'} bg-zinc-900`}>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                            {result.success ? (
                                <CheckCircle className="w-6 h-6 text-green-500" />
                            ) : (
                                <XCircle className="w-6 h-6 text-red-500" />
                            )}
                            <p className="text-white font-medium">{result.message}</p>
                        </div>
                        {result.counts && (
                            <div className="grid grid-cols-4 gap-2 text-sm">
                                <div className="bg-zinc-800 p-2 rounded text-center">
                                    <div className="text-xl font-bold text-white">{result.counts.volumes}</div>
                                    <div className="text-zinc-500">Volume</div>
                                </div>
                                <div className="bg-zinc-800 p-2 rounded text-center">
                                    <div className="text-xl font-bold text-white">{result.counts.chapters}</div>
                                    <div className="text-zinc-500">Chapters</div>
                                </div>
                                <div className="bg-zinc-800 p-2 rounded text-center">
                                    <div className="text-xl font-bold text-white">{result.counts.lessons}</div>
                                    <div className="text-zinc-500">Lessons</div>
                                </div>
                                <div className="bg-zinc-800 p-2 rounded text-center">
                                    <div className="text-xl font-bold text-blue-400">{result.counts.srsCards}</div>
                                    <div className="text-zinc-500">SRS</div>
                                </div>
                                <div className="bg-zinc-800 p-2 rounded text-center">
                                    <div className="text-xl font-bold text-orange-400">{result.counts.drills}</div>
                                    <div className="text-zinc-500">Drills</div>
                                </div>
                                <div className="bg-zinc-800 p-2 rounded text-center">
                                    <div className="text-xl font-bold text-purple-400">{result.counts.quizzes}</div>
                                    <div className="text-zinc-500">Quizzes</div>
                                </div>
                                <div className="bg-zinc-800 p-2 rounded text-center col-span-2">
                                    <div className="text-xl font-bold text-yellow-400">{result.counts.resources}</div>
                                    <div className="text-zinc-500">Resources</div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {logs.length > 0 && (
                <Card className="mt-6 bg-black border-zinc-800">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-zinc-400 text-sm">Console Output</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <pre className="text-xs text-green-400 max-h-96 overflow-y-auto">
                            {logs.join('\n')}
                        </pre>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
