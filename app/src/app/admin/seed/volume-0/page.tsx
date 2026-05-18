// ============================================
// ADMIN SEED PAGE - Volume 0 (MERGED)
// Combines API endpoint + admin page content
// ============================================

'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/firebase/config';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { useAuth } from '@/lib/firebase/auth';
import { Loader2, CheckCircle, XCircle, Database } from 'lucide-react';
import Link from 'next/link';

// Import merged data
import { COURSE_ID, ADMIN_USER_ID, getVolumeData, CHAPTERS, LESSONS } from './data';
import { SRS_CARDS, QUIZZES, RESOURCES } from './supplementary';

export default function SeedVolume0Page() {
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
            const now = Timestamp.now();
            const counts = { volumes: 0, chapters: 0, lessons: 0, srsCards: 0, quizzes: 0, resources: 0 };

            // ========== 1. INSERT VOLUME ==========
            addLog('📚 Inserting Volume 0...');
            const volumeData = getVolumeData(now);
            await setDoc(doc(db, 'volumes', volumeData.id), volumeData);
            counts.volumes = 1;
            addLog('✓ Volume inserted');

            // ========== 2. INSERT CHAPTERS ==========
            addLog('📖 Inserting Chapters...');
            for (const ch of CHAPTERS) {
                await setDoc(doc(db, 'chapters', ch.id), {
                    ...ch,
                    volumeId: 'vol-0',
                    courseId: COURSE_ID,
                    content: '',
                    contentMode: 'markdown',
                    status: 'published',
                    createdAt: now,
                    updatedAt: now,
                    createdBy: ADMIN_USER_ID,
                });
                counts.chapters++;
                addLog(`  ✓ ${ch.title}`);
            }

            // ========== 3. INSERT LESSONS ==========
            addLog('📝 Inserting Lessons...');
            for (const les of LESSONS) {
                await setDoc(doc(db, 'lessons', les.id), {
                    ...les,
                    volumeId: 'vol-0',
                    courseId: COURSE_ID,
                    contentMode: 'markdown',
                    objectives: [les.description],
                    status: 'published',
                    resources: [],
                    drills: [],
                    quizzes: [],
                    createdAt: now,
                    updatedAt: now,
                    createdBy: ADMIN_USER_ID,
                });
                counts.lessons++;
                addLog(`  ✓ ${les.title}`);
            }

            // ========== 4. INSERT SRS CARDS ==========
            addLog('🃏 Inserting SRS Cards...');
            for (const card of SRS_CARDS) {
                await setDoc(doc(db, 'srs_cards_global', card.id), {
                    ...card,
                    volumeId: 'vol-0',
                    courseId: COURSE_ID,
                    published: true,
                    status: 'published',
                    state: 'new',
                    nextReview: now,
                    interval: 0,
                    easeFactor: 2.5,
                    repetitions: 0,
                    lapses: 0,
                    difficulty: 1,
                    tags: [],
                    createdAt: now,
                    updatedAt: now,
                    createdBy: ADMIN_USER_ID,
                });
                counts.srsCards++;
                addLog(`  ✓ ${card.front}`);
            }

            // ========== 5. INSERT QUIZZES ==========
            addLog('📋 Inserting Quizzes...');
            for (const quiz of QUIZZES) {
                await setDoc(doc(db, 'quizzes', quiz.id), {
                    ...quiz,
                    volumeId: 'vol-0',
                    published: true,
                    createdAt: now,
                    updatedAt: now,
                    createdBy: ADMIN_USER_ID,
                });
                counts.quizzes++;
                addLog(`  ✓ ${quiz.title}`);
            }

            // ========== 6. INSERT RESOURCES ==========
            addLog('🔗 Inserting Resources...');
            for (const res of RESOURCES) {
                await setDoc(doc(db, 'resources', res.id), {
                    ...res,
                    volumeId: 'vol-0',
                    courseId: COURSE_ID,
                    status: 'published',
                    published: true,
                    createdAt: now,
                    updatedAt: now,
                    createdBy: ADMIN_USER_ID,
                });
                counts.resources++;
                addLog(`  ✓ ${res.title}`);
            }

            addLog('');
            addLog('✅ VOLUMEN 0 seed completed!');
            setResult({
                success: true,
                message: 'VOLUMEN 0 seeded successfully!',
                counts,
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
                    Seed VOLUMEN 0 (MERGED)
                </h1>
                <p className="text-zinc-400 text-sm mt-2">
                    Insert VOLUMEN 0 — FUNDAMENTOS with ALL content (combined from API + admin)
                </p>
            </div>

            <Card className="bg-zinc-900 border-zinc-800 mb-6">
                <CardHeader>
                    <CardTitle className="text-white">Content Preview (MERGED)</CardTitle>
                </CardHeader>
                <CardContent className="text-zinc-400 text-sm space-y-2">
                    <p><strong className="text-white">Volume:</strong> VOLUMEN 0 — FUNDAMENTOS</p>
                    <p><strong className="text-white">Chapters:</strong> {CHAPTERS.length} (Onboarding → Mentalidad)</p>
                    <p><strong className="text-white">Lessons:</strong> {LESSONS.length} lecciones con markdown completo</p>
                    <p><strong className="text-white">SRS Cards:</strong> {SRS_CARDS.length} tarjetas de vocabulario</p>
                    <p><strong className="text-white">Quizzes:</strong> {QUIZZES.length} quiz ({QUIZZES[0]?.questions?.length || 0} preguntas)</p>
                    <p><strong className="text-white">Resources:</strong> {RESOURCES.length} recursos externos</p>
                    <p><strong className="text-white">Course:</strong> English (en)</p>
                    <div className="mt-4 p-3 bg-green-900/30 border border-green-700 rounded">
                        <p className="text-green-400 text-xs">
                            ✓ Este seed incluye TODO el contenido combinado de ambas fuentes (API + Admin)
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
                            <div className="grid grid-cols-3 gap-2 text-sm">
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
                                    <div className="text-zinc-500">SRS Cards</div>
                                </div>
                                <div className="bg-zinc-800 p-2 rounded text-center">
                                    <div className="text-xl font-bold text-purple-400">{result.counts.quizzes}</div>
                                    <div className="text-zinc-500">Quizzes</div>
                                </div>
                                <div className="bg-zinc-800 p-2 rounded text-center">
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
