'use client';

import { useCallback, useEffect, useState, useRef } from 'react';
import {
    Database,
    RefreshCw,
    Play,
    Check,
    AlertTriangle,
    Loader2,
    BookOpen,
    Users,
    ArrowRight,
    Terminal,
    FileText,
    Zap,
    HelpCircle,
    Image,
    Link as LinkIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Alert,
    AlertDescription,
    AlertTitle,
} from '@/components/ui/alert';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/lib/firebase/auth';
import { getCourses, seedEnglishCourse, ENGLISH_COURSE } from '@/lib/firebase/courses';
import {
    getMigrationStats,
    runFullMigration,
    type MigrationStats,
    type MigrationProgress,
    type MigrationResult,
} from '@/lib/firebase/migration';
import type { Course } from '@/types';
import { toast } from 'sonner';

interface LogEntry {
    timestamp: Date;
    message: string;
    type: 'info' | 'success' | 'error' | 'warning';
}

// Stats card config
const STATS_CONFIG = [
    { key: 'volumes', label: 'Volumes', icon: BookOpen },
    { key: 'chapters', label: 'Chapters', icon: FileText },
    { key: 'lessons', label: 'Lessons', icon: FileText },
    { key: 'drills', label: 'Drills', icon: Zap },
    { key: 'quizzes', label: 'Quizzes', icon: HelpCircle },
    { key: 'media', label: 'Media', icon: Image },
    { key: 'resources', label: 'Resources', icon: LinkIcon },
    { key: 'users', label: 'Users', icon: Users },
] as const;

export default function MigrationPage() {
    const { appUser } = useAuth();
    const [loading, setLoading] = useState(true);
    const [running, setRunning] = useState(false);
    const [seeding, setSeeding] = useState(false);
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [stats, setStats] = useState<MigrationStats | null>(null);
    const [courses, setCourses] = useState<Course[]>([]);
    const [coursesFromDb, setCoursesFromDb] = useState(false);
    const [selectedCourseId, setSelectedCourseId] = useState<string>('en');
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [result, setResult] = useState<MigrationResult | null>(null);
    const logsEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll logs
    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
        setLogs((prev) => [...prev, { timestamp: new Date(), message, type }]);
    }, []);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [statsData, coursesData] = await Promise.all([
                getMigrationStats(),
                getCourses(),
            ]);
            setStats(statsData);
            if (coursesData.length > 0) {
                setCourses(coursesData);
                setCoursesFromDb(true);
            } else {
                setCourses([{
                    ...ENGLISH_COURSE,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                }]);
                setCoursesFromDb(false);
            }
        } catch (error) {
            console.error('Error loading migration data:', error);
            toast.error('Failed to load migration data');
            setCourses([{
                ...ENGLISH_COURSE,
                createdAt: new Date(),
                updatedAt: new Date(),
            }]);
            setCoursesFromDb(false);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleSeedCourse = async () => {
        console.log('handleSeedCourse called');
        setSeeding(true);
        try {
            console.log('Calling seedEnglishCourse...');
            await seedEnglishCourse();
            console.log('seedEnglishCourse completed');
            toast.success('English course created in database!');
            await loadData();
        } catch (error) {
            console.error('Error seeding course:', error);
            toast.error('Failed to seed English course');
        } finally {
            setSeeding(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleRunMigration = async () => {
        if (!appUser) {
            toast.error('You must be logged in to run migrations');
            return;
        }

        setConfirmDialogOpen(false);
        setRunning(true);
        setLogs([]);
        setResult(null);

        addLog(`Starting full migration to course: ${selectedCourseId}`, 'info');

        try {
            const migrationResult = await runFullMigration(
                selectedCourseId,
                appUser.id,
                (progress: MigrationProgress) => {
                    const type = progress.phase === 'complete' ? 'success' : 'info';
                    addLog(progress.message, type);
                }
            );

            setResult(migrationResult);

            if (migrationResult.success) {
                addLog(
                    `Migration complete: ${migrationResult.totalMigrated} documents migrated`,
                    'success'
                );
                toast.success('Migration completed successfully!');
            } else {
                addLog(`Migration completed with ${migrationResult.errors.length} errors`, 'warning');
                migrationResult.errors.forEach((err) => addLog(err, 'error'));
                toast.warning('Migration completed with some errors');
            }

            await loadData();
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            addLog(`Migration failed: ${errorMessage}`, 'error');
            toast.error('Migration failed');
        } finally {
            setRunning(false);
        }
    };

    const needsMigration = stats && stats.totalNeedsMigration > 0;
    const hasNoData = stats && stats.totalDocuments === 0;

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-terminal-cyan" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan flex items-center gap-2">
                        <Database className="h-6 w-6" />
                        DATA MIGRATION
                    </h1>
                    <p className="font-mono text-xs sm:text-sm text-muted-foreground">
                        Migrate ALL content for multi-language course support
                    </p>
                </div>
                <Button
                    variant="ghost"
                    onClick={loadData}
                    disabled={loading || running}
                    className="font-mono text-xs w-full sm:w-auto"
                >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Refresh Stats
                </Button>
            </div>

            {/* Status Alerts */}
            {hasNoData && (
                <Alert>
                    <AlertTriangle className="h-4 w-4 text-yellow-400" />
                    <AlertTitle className="font-mono">No Data Yet</AlertTitle>
                    <AlertDescription className="font-mono text-xs">
                        There is no content in the database. Create volumes, lessons, etc. first, then run the migration.
                    </AlertDescription>
                </Alert>
            )}

            {!needsMigration && stats && !hasNoData && (
                <Alert>
                    <Check className="h-4 w-4 text-terminal-green" />
                    <AlertTitle className="font-mono">All Data Migrated</AlertTitle>
                    <AlertDescription className="font-mono text-xs">
                        All {stats.totalDocuments} documents have courseId/enrollment data.
                    </AlertDescription>
                </Alert>
            )}

            {/* Course Not in DB Warning */}
            {!coursesFromDb && (
                <Card className="border-yellow-500/30 bg-yellow-500/5">
                    <CardHeader className="pb-2">
                        <CardTitle className="font-mono text-sm flex items-center gap-2 text-yellow-400">
                            <AlertTriangle className="h-4 w-4" />
                            Course Not in Database
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <p className="font-mono text-xs text-muted-foreground">
                            The English course doesn&apos;t exist in Firestore yet. Create it to enable course-based features.
                        </p>
                        <Button
                            size="sm"
                            onClick={handleSeedCourse}
                            disabled={seeding}
                            className="font-mono text-xs shrink-0"
                        >
                            {seeding ? (
                                <>
                                    <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <Play className="mr-2 h-3 w-3" />
                                    Create English Course
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>
            )}

            {needsMigration && (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle className="font-mono">Migration Required</AlertTitle>
                    <AlertDescription className="font-mono text-xs">
                        {stats?.totalNeedsMigration} documents are missing courseId or enrollment information.
                    </AlertDescription>
                </Alert>
            )}

            {/* Stats Cards Grid */}
            <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
                {STATS_CONFIG.map(({ key, label, icon: Icon }) => {
                    const statData = stats?.[key as keyof typeof stats] as { withoutCourseId: number; total: number } | undefined;
                    const needsMig = (statData?.withoutCourseId ?? 0) > 0;
                    
                    return (
                        <Card key={key} className={needsMig ? 'border-yellow-500/30' : ''}>
                            <CardHeader className="pb-1 pt-3 px-3">
                                <CardTitle className="font-mono text-[10px] text-muted-foreground flex items-center gap-1.5 uppercase">
                                    <Icon className="h-3 w-3" />
                                    {label}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="px-3 pb-3">
                                <div className="flex items-baseline gap-2">
                                    <span className={`font-mono text-2xl font-bold ${needsMig ? 'text-yellow-400' : 'text-terminal-cyan'}`}>
                                        {statData?.withoutCourseId ?? 0}
                                    </span>
                                    <span className="font-mono text-xs text-muted-foreground">
                                        / {statData?.total ?? 0}
                                    </span>
                                    {!needsMig && (statData?.total ?? 0) > 0 && (
                                        <Badge variant="outline" className="text-[10px] text-green-400 border-green-400/30 px-1 py-0">
                                            OK
                                        </Badge>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Summary Card */}
            <Card className="bg-zinc-900/50">
                <CardContent className="py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <p className="font-mono text-xs text-muted-foreground">TOTAL DOCUMENTS NEEDING MIGRATION</p>
                            <p className="font-mono text-3xl font-bold text-terminal-cyan">
                                {stats?.totalNeedsMigration ?? 0}
                                <span className="text-lg text-muted-foreground ml-2">
                                    / {stats?.totalDocuments ?? 0}
                                </span>
                            </p>
                        </div>
                        <div className="flex gap-2">
                            {needsMigration && (
                                <Badge variant="outline" className="text-yellow-400 border-yellow-400/30">
                                    Migration Required
                                </Badge>
                            )}
                            {!needsMigration && !hasNoData && (
                                <Badge variant="outline" className="text-green-400 border-green-400/30">
                                    All Migrated
                                </Badge>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Migration Controls */}
            <Card>
                <CardHeader>
                    <CardTitle className="font-mono text-sm flex items-center gap-2">
                        <Play className="h-4 w-4 text-terminal-cyan" />
                        RUN MIGRATION
                    </CardTitle>
                    <CardDescription className="font-mono text-xs">
                        Add courseId to all content and enroll all users in the selected course
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
                        <div className="w-full sm:w-64">
                            <label className="font-mono text-xs text-muted-foreground mb-2 block">
                                Target Course
                            </label>
                            <Select
                                value={selectedCourseId}
                                onValueChange={setSelectedCourseId}
                                disabled={running}
                            >
                                <SelectTrigger className="font-mono">
                                    <SelectValue placeholder="Select a course" />
                                </SelectTrigger>
                                <SelectContent>
                                    {courses.map((course) => (
                                        <SelectItem key={course.id} value={course.id}>
                                            <span className="flex items-center gap-2">
                                                <span>{course.flag}</span>
                                                <span>{course.name}</span>
                                                <span className="text-muted-foreground">({course.id})</span>
                                            </span>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <Button
                            onClick={() => setConfirmDialogOpen(true)}
                            disabled={running || !needsMigration}
                            className="font-mono text-xs"
                        >
                            {running ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Running...
                                </>
                            ) : (
                                <>
                                    <Play className="mr-2 h-4 w-4" />
                                    Run Migration
                                </>
                            )}
                        </Button>
                    </div>

                    {needsMigration && (
                        <div className="p-4 rounded-lg bg-zinc-900/50 border border-zinc-800">
                            <p className="font-mono text-xs text-muted-foreground mb-2">
                                Migration will add <code className="text-terminal-cyan">courseId: &apos;{selectedCourseId}&apos;</code> to:
                            </p>
                            <ul className="font-mono text-xs space-y-1">
                                {STATS_CONFIG.map(({ key, label }) => {
                                    const statData = stats?.[key as keyof typeof stats] as { withoutCourseId: number } | undefined;
                                    const count = statData?.withoutCourseId ?? 0;
                                    if (count === 0) return null;
                                    return (
                                        <li key={key} className="flex items-center gap-2">
                                            <ArrowRight className="h-3 w-3 text-terminal-cyan" />
                                            <span>
                                                <strong>{count}</strong> {label.toLowerCase()}
                                                {key === 'users' && ' (enrolledCourses + activeCourseId)'}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Migration Log */}
            {logs.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="font-mono text-sm flex items-center gap-2">
                            <Terminal className="h-4 w-4 text-terminal-cyan" />
                            MIGRATION LOG
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ScrollArea className="h-64 rounded-lg bg-black border border-zinc-800 p-4">
                            <div className="font-mono text-xs space-y-1">
                                {logs.map((log, i) => (
                                    <div
                                        key={i}
                                        className={`flex gap-2 ${
                                            log.type === 'error'
                                                ? 'text-red-400'
                                                : log.type === 'success'
                                                ? 'text-green-400'
                                                : log.type === 'warning'
                                                ? 'text-yellow-400'
                                                : 'text-zinc-400'
                                        }`}
                                    >
                                        <span className="text-zinc-600 shrink-0">
                                            [{log.timestamp.toLocaleTimeString()}]
                                        </span>
                                        <span>{log.message}</span>
                                    </div>
                                ))}
                                <div ref={logsEndRef} />
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>
            )}

            {/* Result Summary */}
            {result && (
                <Card>
                    <CardHeader>
                        <CardTitle className="font-mono text-sm flex items-center gap-2">
                            {result.success ? (
                                <Check className="h-4 w-4 text-green-400" />
                            ) : (
                                <AlertTriangle className="h-4 w-4 text-yellow-400" />
                            )}
                            MIGRATION RESULT
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
                            <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
                                <p className="font-mono text-[10px] text-muted-foreground">Volumes</p>
                                <p className="font-mono text-xl font-bold text-terminal-cyan">{result.volumesMigrated}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
                                <p className="font-mono text-[10px] text-muted-foreground">Chapters</p>
                                <p className="font-mono text-xl font-bold text-terminal-cyan">{result.chaptersMigrated}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
                                <p className="font-mono text-[10px] text-muted-foreground">Lessons</p>
                                <p className="font-mono text-xl font-bold text-terminal-cyan">{result.lessonsMigrated}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
                                <p className="font-mono text-[10px] text-muted-foreground">Drills</p>
                                <p className="font-mono text-xl font-bold text-terminal-cyan">{result.drillsMigrated}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
                                <p className="font-mono text-[10px] text-muted-foreground">Quizzes</p>
                                <p className="font-mono text-xl font-bold text-terminal-cyan">{result.quizzesMigrated}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
                                <p className="font-mono text-[10px] text-muted-foreground">Media</p>
                                <p className="font-mono text-xl font-bold text-terminal-cyan">{result.mediaMigrated}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
                                <p className="font-mono text-[10px] text-muted-foreground">Resources</p>
                                <p className="font-mono text-xl font-bold text-terminal-cyan">{result.resourcesMigrated}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
                                <p className="font-mono text-[10px] text-muted-foreground">Users</p>
                                <p className="font-mono text-xl font-bold text-terminal-cyan">{result.usersMigrated}</p>
                            </div>
                        </div>
                        <div className="mt-4 p-3 rounded-lg bg-zinc-900/50 border border-zinc-800 flex items-center justify-between">
                            <div>
                                <p className="font-mono text-xs text-muted-foreground">Total Migrated</p>
                                <p className="font-mono text-2xl font-bold text-terminal-cyan">{result.totalMigrated}</p>
                            </div>
                            <div>
                                <p className="font-mono text-xs text-muted-foreground">Errors</p>
                                <p className={`font-mono text-2xl font-bold ${result.errors.length > 0 ? 'text-red-400' : 'text-green-400'}`}>
                                    {result.errors.length}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Confirmation Dialog */}
            <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="font-mono">Confirm Full Migration</DialogTitle>
                        <DialogDescription className="font-mono text-xs">
                            This will add courseId to ALL content in the database:
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <ul className="font-mono text-sm space-y-1">
                            {STATS_CONFIG.map(({ key, label }) => {
                                const statData = stats?.[key as keyof typeof stats] as { withoutCourseId: number } | undefined;
                                const count = statData?.withoutCourseId ?? 0;
                                if (count === 0) return null;
                                return (
                                    <li key={key}>
                                        • <strong>{count}</strong> {label.toLowerCase()}
                                    </li>
                                );
                            })}
                        </ul>
                        <p className="font-mono text-sm mt-3">
                            Target course: <code className="bg-zinc-800 px-1 rounded">&apos;{selectedCourseId}&apos;</code>
                        </p>
                        <Alert className="mt-4">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription className="font-mono text-xs">
                                This action will overwrite any existing courseId values.
                            </AlertDescription>
                        </Alert>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="ghost"
                            onClick={() => setConfirmDialogOpen(false)}
                            className="font-mono text-xs"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleRunMigration}
                            className="font-mono text-xs"
                        >
                            <Play className="mr-2 h-4 w-4" />
                            Run Migration
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
