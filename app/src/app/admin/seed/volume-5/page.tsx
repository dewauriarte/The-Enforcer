// ADMIN SEED PAGE - Volume 5 (MERGED)
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/firebase/config';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { useAuth } from '@/lib/firebase/auth';
import { Loader2, CheckCircle, XCircle, Database } from 'lucide-react';
import Link from 'next/link';

import { COURSE_ID, ADMIN_USER_ID, getVolumeData, CHAPTERS, LESSONS } from './data';
import { SRS_CARDS, DRILLS, QUIZZES, RESOURCES } from './supplementary';

export default function SeedVolume5Page() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string; counts?: Record<string, number> } | null>(null);
    const [logs, setLogs] = useState<string[]>([]);

    const addLog = (msg: string) => setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

    const runSeed = async () => {
        if (!user) { setResult({ success: false, message: 'Not authenticated' }); return; }
        setLoading(true); setResult(null); setLogs([]);

        try {
            const now = Timestamp.now();
            const counts = { volumes: 0, chapters: 0, lessons: 0, srsCards: 0, drills: 0, quizzes: 0, resources: 0 };

            addLog('📚 Inserting Volume 5...');
            await setDoc(doc(db, 'volumes', getVolumeData(now).id), getVolumeData(now));
            counts.volumes = 1;

            addLog('📖 Inserting Chapters...');
            for (const ch of CHAPTERS) {
                await setDoc(doc(db, 'chapters', ch.id), { ...ch, volumeId: 'vol-5', courseId: COURSE_ID, content: '', contentMode: 'markdown', status: 'published', createdAt: now, updatedAt: now, createdBy: ADMIN_USER_ID });
                counts.chapters++;
            }

            addLog('📝 Inserting Lessons...');
            for (const les of LESSONS) {
                await setDoc(doc(db, 'lessons', les.id), { ...les, volumeId: 'vol-5', courseId: COURSE_ID, contentMode: 'markdown', objectives: [les.description], status: 'published', resources: [], drills: [], quizzes: [], createdAt: now, updatedAt: now, createdBy: ADMIN_USER_ID });
                counts.lessons++;
            }
            addLog('🃏 Inserting SRS Cards...');
            for (let i = 0; i < SRS_CARDS.length; i++) {
                const card = SRS_CARDS[i];
                const cardId = `srs-5-${i + 1}`;
                await setDoc(doc(db, 'srs_cards_global', cardId), { ...card, volumeId: 'vol-5', courseId: COURSE_ID, published: true, status: 'published', state: 'new', nextReview: now, interval: 0, easeFactor: 2.5, repetitions: 0, lapses: 0, difficulty: 1, tags: [], createdAt: now, updatedAt: now, createdBy: ADMIN_USER_ID });
                counts.srsCards++;
            }
            addLog(`  ✓ ${SRS_CARDS.length} SRS cards`);

            addLog('🎯 Inserting Drills...');
            for (const drill of DRILLS) {
                await setDoc(doc(db, 'drills', drill.id), { ...drill, volumeId: 'vol-5', courseId: COURSE_ID, published: true, status: 'published', createdAt: now, updatedAt: now, createdBy: ADMIN_USER_ID });
                counts.drills++;
            }

            addLog('📋 Inserting Quizzes...');
            for (const quiz of QUIZZES) {
                await setDoc(doc(db, 'quizzes', quiz.id), { ...quiz, volumeId: 'vol-5', courseId: COURSE_ID, shuffleQuestions: true, shuffleOptions: true, showFeedback: true, published: true, status: 'published', isAIGenerated: false, createdAt: now, updatedAt: now, createdBy: ADMIN_USER_ID });
                counts.quizzes++;
            }

            addLog('🔗 Inserting Resources...');
            for (const res of RESOURCES) {
                await setDoc(doc(db, 'resources', res.id), { ...res, volumeId: 'vol-5', courseId: COURSE_ID, status: 'published', published: true, createdAt: now, updatedAt: now, createdBy: ADMIN_USER_ID });
                counts.resources++;
            }

            addLog('✅ VOLUMEN V seed completed!');
            setResult({ success: true, message: 'VOLUMEN V (B2→C1) seeded successfully!', counts });
        } catch (error) {
            addLog(`❌ Error: ${error}`);
            setResult({ success: false, message: String(error) });
        } finally { setLoading(false); }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto font-mono">
            <div className="mb-8">
                <Link href="/admin" className="text-zinc-400 hover:text-white text-sm">← Back to Admin</Link>
                <h1 className="text-2xl font-bold text-white mt-4 flex items-center gap-2">
                    <Database className="w-6 h-6 text-[#ff0033]" />Seed VOLUMEN V
                </h1>
                <p className="text-zinc-400 text-sm mt-2">B2→C1: Inglés Universitario Británico</p>
            </div>

            <Card className="bg-zinc-900 border-zinc-800 mb-6">
                <CardHeader><CardTitle className="text-white">Content Preview</CardTitle></CardHeader>
                <CardContent className="text-zinc-400 text-sm space-y-2">
                    <p><strong className="text-white">Chapters:</strong> {CHAPTERS.length} | <strong className="text-white">Lessons:</strong> {LESSONS.length} | <strong className="text-white">SRS Cards:</strong> {SRS_CARDS.length}</p>
                    <p><strong className="text-white">Drills:</strong> {DRILLS.length} | <strong className="text-white">Quizzes:</strong> {QUIZZES.length} | <strong className="text-white">Resources:</strong> {RESOURCES.length}</p>
                </CardContent>
            </Card>

            <Button onClick={runSeed} disabled={loading || !user} className="w-full bg-[#ff0033] hover:bg-[#cc0029] text-white py-6 text-lg">
                {loading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" />Seeding...</> : <><Database className="w-5 h-5 mr-2" />Run Seed</>}
            </Button>

            {result && (
                <Card className={`mt-6 ${result.success ? 'border-green-500' : 'border-red-500'} bg-zinc-900`}>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            {result.success ? <CheckCircle className="w-6 h-6 text-green-500" /> : <XCircle className="w-6 h-6 text-red-500" />}
                            <p className="text-white font-medium">{result.message}</p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {logs.length > 0 && (
                <Card className="mt-6 bg-black border-zinc-800">
                    <CardContent className="p-4"><pre className="text-xs text-green-400 max-h-96 overflow-y-auto">{logs.join('\n')}</pre></CardContent>
                </Card>
            )}
        </div>
    );
}
