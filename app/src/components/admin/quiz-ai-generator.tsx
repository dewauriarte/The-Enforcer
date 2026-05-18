'use client';

import { useEffect, useState } from 'react';
import {
    Wand2,
    FileText,
    Upload,
    Link,
    X,
    Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { getVolumes, getChapters, getLessons, createQuiz } from '@/lib/firebase/admin';
import { useAuth } from '@/lib/firebase/auth';
import { buildClientAIContext } from '@/lib/ai/client-context';
import type { Volume, Chapter, Lesson, QuizQuestion, QuizType, QuestionType } from '@/types';
import { AI_GENERATABLE_QUESTION_TYPES, QUESTION_TYPE_OPTIONS, QUIZ_TYPE_OPTIONS, normalizeQuizType, suggestTimePerQuestionBucket } from '@/components/admin/shared';

interface QuizAIGeneratorProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
    courseId?: string;
    // Pre-select curriculum location (auto-filled from context)
    volumeId?: string;
    chapterId?: string;
    lessonId?: string;
    lockCurriculumLocation?: boolean;
    // Optional: pre-loaded curriculum data to avoid extra fetches
    volumes?: Volume[];
    chapters?: Chapter[];
    lessons?: Lesson[];
}

export function QuizAIGenerator({
    open,
    onOpenChange,
    onSuccess,
    courseId,
    volumeId,
    chapterId,
    lessonId,
    lockCurriculumLocation,
    volumes: providedVolumes,
    chapters: providedChapters,
    lessons: providedLessons,
}: QuizAIGeneratorProps) {
    const { appUser, user } = useAuth();

    // AI Generator state
    const [aiPrompt, setAiPrompt] = useState('');
    const [aiTopics, setAiTopics] = useState('');
    const [aiQuestionCount, setAiQuestionCount] = useState(10);
    const [aiDifficulty, setAiDifficulty] = useState<1 | 2 | 3 | 4 | 5>(2);
    const [aiTimePerQuestion, setAiTimePerQuestion] = useState<number>(30);
    const [aiTimeTouched, setAiTimeTouched] = useState(false);
    const [aiPointsPerQuestion] = useState<number>(10);
    const [aiShuffleQuestions, setAiShuffleQuestions] = useState(true);
    const [aiShuffleOptions, setAiShuffleOptions] = useState(true);
    const [aiSpeedBonus, setAiSpeedBonus] = useState(true);
    const [aiStreakBonus, setAiStreakBonus] = useState(false);
    const [aiPassingScore, setAiPassingScore] = useState<number>(70);
    const [aiMaxAttempts, setAiMaxAttempts] = useState<number | undefined>(undefined);
    const [aiShowFeedback, setAiShowFeedback] = useState(true);
    const [aiShowLeaderboard, setAiShowLeaderboard] = useState(true);
    const [aiLiveMode, setAiLiveMode] = useState(false);
    const [aiSelectedTypes, setAiSelectedTypes] = useState<string[]>(AI_GENERATABLE_QUESTION_TYPES);
    const [aiQuizType, setAiQuizType] = useState<QuizType>('fixed');
    const [generatingAi, setGeneratingAi] = useState(false);

    // Source type and content
    const [aiSourceType, setAiSourceType] = useState<'prompt' | 'document' | 'text' | 'url'>('prompt');
    const [aiTextContent, setAiTextContent] = useState('');
    const [aiUrl, setAiUrl] = useState('');
    const [aiDocumentFile, setAiDocumentFile] = useState<File | null>(null);
    const [extractingContent, setExtractingContent] = useState(false);

    // Curriculum location
    const [volumes, setVolumes] = useState<Volume[]>(providedVolumes || []);
    const [allChapters, setAllChapters] = useState<Chapter[]>(providedChapters || []);
    const [allLessons, setAllLessons] = useState<Lesson[]>(providedLessons || []);

    const [selectedVolumeId, setSelectedVolumeId] = useState<string>(volumeId || '');
    const [selectedChapterId, setSelectedChapterId] = useState<string>(chapterId || '');
    const [selectedLessonId, setSelectedLessonId] = useState<string>(lessonId || '');

    // Derived state
    const aiChapters = selectedVolumeId ? allChapters.filter(c => c.volumeId === selectedVolumeId) : [];
    const aiLessons = selectedChapterId ? allLessons.filter(l => l.chapterId === selectedChapterId) : [];

    // Check if curriculum location is pre-locked
    const isVolumeLocked = !!volumeId;
    const isChapterLocked = !!chapterId;
    const isLessonLocked = !!lessonId;

    const effectiveCourseId =
        courseId || volumes.find((v) => v.id === selectedVolumeId)?.courseId;

    const lockToContext = !!lockCurriculumLocation && !!(volumeId || chapterId || lessonId);

    useEffect(() => {
        if (providedVolumes && providedVolumes.length > 0) setVolumes(providedVolumes);
    }, [providedVolumes]);

    useEffect(() => {
        if (providedChapters && providedChapters.length > 0) setAllChapters(providedChapters);
    }, [providedChapters]);

    useEffect(() => {
        if (providedLessons && providedLessons.length > 0) setAllLessons(providedLessons);
    }, [providedLessons]);

    // Load curriculum data if missing
    useEffect(() => {
        const loadData = async () => {
            if (!open) return;
            if (volumes.length > 0 && allChapters.length > 0 && allLessons.length > 0) return;
            if (providedVolumes && providedVolumes.length > 0) return;
                try {
                    const [vols, chaps, less] = await Promise.all([
                        courseId ? getVolumes(undefined, courseId) : getVolumes(),
                        courseId ? getChapters(undefined, undefined, courseId) : getChapters(),
                        courseId ? getLessons(undefined, undefined, undefined, courseId) : getLessons()
                    ]);
                    setVolumes(vols);
                    setAllChapters(chaps);
                    setAllLessons(less);
                } catch (error) {
                    console.error('Error loading curriculum data:', error);
                }
        };
        loadData();
    }, [open, courseId, providedVolumes, volumes.length, allChapters.length, allLessons.length]);

    // Initialize selected values when dialog opens
    useEffect(() => {
        if (open) {
            if (lockToContext) {
                if (lessonId) {
                    setSelectedVolumeId(volumeId || '');
                    setSelectedChapterId(chapterId || '');
                    setSelectedLessonId(lessonId || '');
                } else if (chapterId) {
                    setSelectedVolumeId(volumeId || '');
                    setSelectedChapterId(chapterId || '');
                    setSelectedLessonId('');
                } else if (volumeId) {
                    setSelectedVolumeId(volumeId || '');
                    setSelectedChapterId('');
                    setSelectedLessonId('');
                } else {
                    setSelectedVolumeId(volumeId || '');
                    setSelectedChapterId(chapterId || '');
                    setSelectedLessonId(lessonId || '');
                }
            } else {
                setSelectedVolumeId(volumeId || '');
                setSelectedChapterId(chapterId || '');
                setSelectedLessonId(lessonId || '');
            }
            setAiPassingScore(70);
            setAiMaxAttempts(undefined);
            setAiShowFeedback(true);
            setAiShowLeaderboard(true);
            setAiLiveMode(false);
            setAiTimeTouched(false);
        }
    }, [open, volumeId, chapterId, lessonId, lockToContext]);

    useEffect(() => {
        if (!open) return;
        if (aiTimeTouched) return;
        const suggested = suggestTimePerQuestionBucket(aiSelectedTypes as QuestionType[]);
        setAiTimePerQuestion(suggested);
    }, [open, aiSelectedTypes, aiTimeTouched]);

    const handleGenerateWithAI = async () => {
        if (!appUser) return;
        if (!selectedVolumeId) {
            alert('Select a volume.');
            return;
        }

        // Determine the content based on source type
        let contentToUse = '';
        let promptToUse = aiPrompt;

        switch (aiSourceType) {
            case 'prompt':
                if (!aiPrompt.trim()) return;
                contentToUse = aiPrompt;
                break;
            case 'text':
                if (!aiTextContent.trim()) return;
                contentToUse = aiTextContent;
                promptToUse = `Generate a quiz based on the following content:\n\n${aiTextContent}`;
                break;
            case 'document':
                if (!aiDocumentFile) return;
                setExtractingContent(true);
                try {
                    const idToken = await user?.getIdToken();
                    if (!idToken) throw new Error('Not authenticated');
                    const formData = new FormData();
                    formData.append('file', aiDocumentFile);
                    const extractRes = await fetch('/api/admin/extract-document', {
                        method: 'POST',
                        headers: { Authorization: `Bearer ${idToken}` },
                        body: formData,
                    });
                    const extractData = await extractRes.json();
                    if (!extractData.content) {
                        throw new Error('Failed to extract document content');
                    }
                    contentToUse = extractData.content;
                    promptToUse = `Generate a quiz based on the following document content:\n\n${extractData.content}`;
                } catch (error) {
                    console.error('Error extracting document:', error);
                    alert('Failed to extract document content. Please try again.');
                    setExtractingContent(false);
                    return;
                } finally {
                    setExtractingContent(false);
                }
                break;
            case 'url':
                if (!aiTextContent.trim()) {
                    alert('Please extract the URL content first.');
                    return;
                }
                contentToUse = aiTextContent;
                promptToUse = `Generate a quiz based on the following content from ${aiUrl}:\n\n${aiTextContent}`;
                break;
        }

        setGeneratingAi(true);
        try {
            const idToken = await user?.getIdToken();
            if (!idToken) throw new Error('Not authenticated');

            const response = await fetch('/api/admin/generate-quiz', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({
                    prompt: promptToUse,
                    topics: aiTopics.split(',').map((t) => t.trim()).filter(Boolean),
                    questionCount: aiQuestionCount,
                    difficulty: aiDifficulty,
                    questionTypes: aiSelectedTypes,
                    timePerQuestion: aiTimePerQuestion,
                    pointsPerQuestion: aiPointsPerQuestion,
                    speedBonusEnabled: aiSpeedBonus,
                    aiContext: buildClientAIContext({
                        appUser,
                        courseId: effectiveCourseId,
                        screenType: 'quiz',
                    }),
                }),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({} as any));
                const reason = error?.reason ? ` (${error.reason})` : '';
                const debugMsg = error?.debug?.message ? ` - ${error.debug.message}` : '';
                throw new Error(`${error?.error || 'Failed to generate quiz'}${reason}${debugMsg}`);
            }

            const { questions, title } = await response.json();

            await createQuiz(
                {
                    title: title || `AI Generated: ${contentToUse.slice(0, 50)}`,
                    description: `Generated from ${aiSourceType}: ${contentToUse.slice(0, 100)}...`,
                    type: aiQuizType,
                    questions: questions as QuizQuestion[],
                    passingScore: aiPassingScore,
                    maxAttempts: aiMaxAttempts,
                    shuffleQuestions: aiShuffleQuestions,
                    shuffleOptions: aiShuffleOptions,
                    showFeedback: aiShowFeedback,
                    status: 'draft',
                    isAIGenerated: true,
                    aiPrompt: promptToUse,
                    defaultQuestionTime: aiTimePerQuestion,
                    speedBonusEnabled: aiSpeedBonus,
                    streakBonusEnabled: aiStreakBonus,
                    showLeaderboard: aiShowLeaderboard,
                    liveMode: aiLiveMode,
                    order: 0,
                    courseId: effectiveCourseId,
                    volumeId: selectedVolumeId,
                    chapterId: selectedChapterId || undefined,
                    lessonId: selectedLessonId || undefined,
                },
                appUser.id
            );

            // Reset form
            setAiPrompt('');
            setAiTextContent('');
            setAiUrl('');
            setAiDocumentFile(null);
            setAiTopics('');
            setAiPassingScore(70);
            setAiMaxAttempts(undefined);
            setAiShowFeedback(true);
            setAiShowLeaderboard(true);
            setAiLiveMode(false);
            onOpenChange(false);
            onSuccess?.();
        } catch (error) {
            console.error('Error generating quiz:', error);
            alert('Failed to generate quiz. Please try again.');
        } finally {
            setGeneratingAi(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 font-mono text-terminal-cyan">
                        <Wand2 className="h-5 w-5" />
                        GENERATE QUIZ WITH AI
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Describe the quiz and AI will generate questions
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Curriculum Location */}
                    {lockToContext && (isVolumeLocked || isChapterLocked || isLessonLocked) && (
                        <div className="space-y-2">
                            <Label className="font-mono text-xs text-terminal-cyan">
                                CURRICULUM LOCATION
                            </Label>
                            <div className="text-xs font-mono text-muted-foreground bg-accent/50 rounded-md px-3 py-2">
                                📍 {isLessonLocked ? 'Creating for current lesson' : isChapterLocked ? 'Creating for current chapter' : 'Creating for current volume'}
                            </div>
                        </div>
                    )}

                    {!lockToContext && (!isVolumeLocked || !isChapterLocked || !isLessonLocked) && (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="font-mono text-xs text-terminal-cyan">
                                    CURRICULUM LOCATION {!isVolumeLocked && <span className="text-terminal-red">*</span>}
                                </Label>
                                {!isVolumeLocked && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="font-mono text-xs h-6 px-2 text-muted-foreground hover:text-terminal-red"
                                        onClick={() => {
                                            if (!isVolumeLocked) setSelectedVolumeId('');
                                            if (!isChapterLocked) setSelectedChapterId('');
                                            if (!isLessonLocked) setSelectedLessonId('');
                                        }}
                                        disabled={!selectedVolumeId && !selectedChapterId && !selectedLessonId}
                                    >
                                        <X className="h-3 w-3 mr-1" />
                                        Clear
                                    </Button>
                                )}
                            </div>

                            {(isVolumeLocked || isChapterLocked) && (
                                <div className="text-xs font-mono text-muted-foreground bg-accent/50 rounded-md px-3 py-2 mb-2">
                                    📍 {isLessonLocked ? 'Creating for current lesson' : isChapterLocked ? 'Creating for current chapter' : 'Creating for current volume'}
                                </div>
                            )}

                            <div className="grid gap-2 sm:grid-cols-3">
                                {!isVolumeLocked && (
                                    <Select
                                        value={selectedVolumeId || 'none'}
                                        onValueChange={(v) => {
                                            setSelectedVolumeId(v === 'none' ? '' : v);
                                            setSelectedChapterId('');
                                            setSelectedLessonId('');
                                        }}
                                    >
                                        <SelectTrigger className="font-mono text-xs">
                                            <SelectValue placeholder="Select Volume" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">Select Volume...</SelectItem>
                                            {volumes.map((vol) => (
                                                <SelectItem key={vol.id} value={vol.id}>
                                                    Vol {vol.volumeNumber}: {vol.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}

                                {!isChapterLocked && selectedVolumeId && (
                                    <Select
                                        value={selectedChapterId || 'none'}
                                        onValueChange={(v) => {
                                            setSelectedChapterId(v === 'none' ? '' : v);
                                            setSelectedLessonId('');
                                        }}
                                    >
                                        <SelectTrigger className="font-mono text-xs">
                                            <SelectValue placeholder="Select Chapter" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">No Chapter</SelectItem>
                                            {aiChapters.map((ch) => (
                                                <SelectItem key={ch.id} value={ch.id}>
                                                    Ch {ch.chapterNumber}: {ch.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}

                                {!isLessonLocked && selectedChapterId && (
                                    <Select
                                        value={selectedLessonId || 'none'}
                                        onValueChange={(v) => setSelectedLessonId(v === 'none' ? '' : v)}
                                    >
                                        <SelectTrigger className="font-mono text-xs">
                                            <SelectValue placeholder="Select Lesson" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">No Lesson</SelectItem>
                                            {aiLessons.map((l) => (
                                                <SelectItem key={l.id} value={l.id}>
                                                    L{l.lessonNumber}: {l.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Show locked location indicator when everything is locked */}
                    {isVolumeLocked && isChapterLocked && isLessonLocked && (
                        <div className="text-xs font-mono text-muted-foreground bg-accent/50 rounded-md px-3 py-2">
                            📍 Creating quiz for current lesson
                        </div>
                    )}

                    {/* Quiz Type Selection */}
                    <div className="space-y-2">
                        <Label className="font-mono text-xs text-terminal-cyan">QUIZ TYPE</Label>
                        <Select value={aiQuizType} onValueChange={(v) => setAiQuizType(normalizeQuizType(v, 'fixed'))}>
                            <SelectTrigger className="font-mono text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {QUIZ_TYPE_OPTIONS.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-3">
                        <Label className="font-mono text-xs text-terminal-cyan">QUIZ SETTINGS</Label>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <Label className="font-mono text-[10px] text-muted-foreground">Passing Score (%)</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={aiPassingScore}
                                    onChange={(e) => setAiPassingScore(parseInt(e.target.value) || 70)}
                                    className="font-mono text-xs h-8"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="font-mono text-[10px] text-muted-foreground">Max Attempts</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    value={aiMaxAttempts || ''}
                                    onChange={(e) =>
                                        setAiMaxAttempts(
                                            e.target.value ? parseInt(e.target.value) : undefined
                                        )
                                    }
                                    placeholder="Unlimited"
                                    className="font-mono text-xs h-8"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="ai-show-feedback"
                                    checked={aiShowFeedback}
                                    onCheckedChange={(c) => setAiShowFeedback(!!c)}
                                />
                                <label htmlFor="ai-show-feedback" className="font-mono text-xs cursor-pointer">
                                    Show Feedback After
                                </label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="ai-show-leaderboard"
                                    checked={aiShowLeaderboard}
                                    onCheckedChange={(c) => setAiShowLeaderboard(!!c)}
                                />
                                <label htmlFor="ai-show-leaderboard" className="font-mono text-xs cursor-pointer">
                                    Show Leaderboard
                                </label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="ai-live-mode"
                                    checked={aiLiveMode}
                                    onCheckedChange={(c) => setAiLiveMode(!!c)}
                                />
                                <label htmlFor="ai-live-mode" className="font-mono text-xs cursor-pointer">
                                    Live Mode
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Question Types Selection */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label className="font-mono text-xs text-terminal-cyan">QUESTION TYPES (AI Generatable)</Label>
                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="font-mono text-xs h-6 px-2"
                                    onClick={() => setAiSelectedTypes(AI_GENERATABLE_QUESTION_TYPES)}
                                >
                                    All
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="font-mono text-xs h-6 px-2"
                                    onClick={() => setAiSelectedTypes([])}
                                >
                                    None
                                </Button>
                            </div>
                        </div>
                        <p className="text-[10px] font-mono text-muted-foreground">
                            ⚠️ Audio Response y Hotspot requieren subir media manualmente.
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            {QUESTION_TYPE_OPTIONS.map((type) => (
                                <div key={type.value} className="flex items-center gap-2">
                                    <Checkbox
                                        id={`ai-quiz-type-${type.value}`}
                                        checked={aiSelectedTypes.includes(type.value)}
                                        disabled={!type.aiGeneratable}
                                        onCheckedChange={(checked) => {
                                            if (!type.aiGeneratable) return;
                                            if (checked) {
                                                setAiSelectedTypes([...aiSelectedTypes, type.value]);
                                            } else {
                                                setAiSelectedTypes(aiSelectedTypes.filter(t => t !== type.value));
                                            }
                                        }}
                                    />
                                    <label
                                        htmlFor={`ai-quiz-type-${type.value}`}
                                        className={`font-mono text-xs ${type.aiGeneratable ? 'cursor-pointer' : 'text-muted-foreground'}`}
                                    >
                                        {type.label}
                                        {!type.aiGeneratable && <span className="ml-1 text-[10px]">(no AI)</span>}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Source Type Tabs */}
                    <div className="space-y-3">
                        <Label className="font-mono text-xs text-terminal-cyan">CONTENT SOURCE</Label>
                        <Tabs value={aiSourceType} onValueChange={(v) => setAiSourceType(v as typeof aiSourceType)}>
                            <TabsList className="grid w-full grid-cols-4 h-8">
                                <TabsTrigger value="prompt" className="font-mono text-xs gap-1">
                                    <Wand2 className="h-3 w-3" />
                                    Prompt
                                </TabsTrigger>
                                <TabsTrigger value="text" className="font-mono text-xs gap-1">
                                    <FileText className="h-3 w-3" />
                                    Text
                                </TabsTrigger>
                                <TabsTrigger value="document" className="font-mono text-xs gap-1">
                                    <Upload className="h-3 w-3" />
                                    File
                                </TabsTrigger>
                                <TabsTrigger value="url" className="font-mono text-xs gap-1">
                                    <Link className="h-3 w-3" />
                                    URL
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="prompt" className="mt-3 space-y-2">
                                <Textarea
                                    value={aiPrompt}
                                    onChange={(e) => setAiPrompt(e.target.value)}
                                    placeholder="e.g., Create a quiz about present perfect tense with examples of 'already', 'yet', and 'just'"
                                    className="min-h-[100px] resize-none font-mono text-sm"
                                />
                            </TabsContent>

                            <TabsContent value="text" className="mt-3 space-y-2">
                                <Textarea
                                    value={aiTextContent}
                                    onChange={(e) => setAiTextContent(e.target.value)}
                                    placeholder="Paste your text content here..."
                                    className="min-h-[150px] resize-none font-mono text-sm"
                                />
                            </TabsContent>

                            <TabsContent value="document" className="mt-3 space-y-2">
                                <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 text-center hover:border-terminal-cyan/50 transition-colors">
                                    <input
                                        type="file"
                                        accept=".pdf,.docx,.doc,.txt"
                                        className="hidden"
                                        id="ai-quiz-document-upload"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) setAiDocumentFile(file);
                                        }}
                                    />
                                    <label htmlFor="ai-quiz-document-upload" className="cursor-pointer">
                                        <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                                        <p className="font-mono text-sm text-muted-foreground">
                                            {aiDocumentFile ? aiDocumentFile.name : 'Click to upload PDF, DOCX, or TXT'}
                                        </p>
                                    </label>
                                    {aiDocumentFile && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="mt-2 font-mono text-xs text-terminal-red"
                                            onClick={() => setAiDocumentFile(null)}
                                        >
                                            <X className="h-3 w-3 mr-1" />
                                            Remove
                                        </Button>
                                    )}
                                </div>
                            </TabsContent>

                            <TabsContent value="url" className="mt-3 space-y-2">
                                <div className="flex gap-2">
                                    <Input
                                        value={aiUrl}
                                        onChange={(e) => setAiUrl(e.target.value)}
                                        placeholder="https://example.com/article"
                                        className="font-mono text-sm"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="font-mono text-xs shrink-0"
                                        disabled={!aiUrl || extractingContent}
                                        onClick={async () => {
                                            if (!aiUrl) return;
                                            setExtractingContent(true);
                                            try {
                                                const idToken = await user?.getIdToken();
                                                if (!idToken) throw new Error('Not authenticated');
                                                const res = await fetch('/api/admin/extract-url', {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
                                                    body: JSON.stringify({ url: aiUrl }),
                                                });
                                                const data = await res.json();
                                                if (data.content) {
                                                    setAiTextContent(data.content);
                                                    setAiSourceType('text');
                                                }
                                            } catch (error) {
                                                console.error('Error extracting URL:', error);
                                            } finally {
                                                setExtractingContent(false);
                                            }
                                        }}
                                    >
                                        {extractingContent ? (
                                            <Loader2 className="h-3 w-3 animate-spin" />
                                        ) : (
                                            'Extract'
                                        )}
                                    </Button>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Topics */}
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Topics (comma-separated)</Label>
                        <Input
                            value={aiTopics}
                            onChange={(e) => setAiTopics(e.target.value)}
                            placeholder="e.g., grammar, vocabulary, pronunciation"
                            className="font-mono text-sm"
                        />
                    </div>

                    {/* Settings Row */}
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Questions</Label>
                            <Select
                                value={String(aiQuestionCount)}
                                onValueChange={(v) => setAiQuestionCount(parseInt(v))}
                            >
                                <SelectTrigger className="font-mono text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 15, 20, 25, 30].map((n) => (
                                        <SelectItem key={n} value={String(n)}>
                                            {n} questions
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Difficulty</Label>
                            <Select
                                value={String(aiDifficulty)}
                                onValueChange={(v) => setAiDifficulty(parseInt(v) as 1 | 2 | 3 | 4 | 5)}
                            >
                                <SelectTrigger className="font-mono text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[1, 2, 3, 4, 5].map((d) => (
                                        <SelectItem key={d} value={String(d)}>
                                            Level {d}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Time/Question</Label>
                            <Select
                                value={String(aiTimePerQuestion)}
                                onValueChange={(v) => {
                                    setAiTimeTouched(true);
                                    setAiTimePerQuestion(parseInt(v));
                                }}
                            >
                                <SelectTrigger className="font-mono text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[15, 20, 30, 45, 60, 90].map((t) => (
                                        <SelectItem key={t} value={String(t)}>
                                            {t}s
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="font-mono text-[10px] text-muted-foreground">
                                Estimated total: {Math.round((aiQuestionCount * aiTimePerQuestion) / 60)} min
                            </p>
                        </div>
                    </div>

                    {/* Gamification Options */}
                    <div className="grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="ai-shuffle-questions"
                                checked={aiShuffleQuestions}
                                onCheckedChange={(c) => setAiShuffleQuestions(!!c)}
                            />
                            <label htmlFor="ai-shuffle-questions" className="font-mono text-xs cursor-pointer">
                                Shuffle Questions
                            </label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="ai-shuffle-options"
                                checked={aiShuffleOptions}
                                onCheckedChange={(c) => setAiShuffleOptions(!!c)}
                            />
                            <label htmlFor="ai-shuffle-options" className="font-mono text-xs cursor-pointer">
                                Shuffle Options
                            </label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="ai-speed-bonus"
                                checked={aiSpeedBonus}
                                onCheckedChange={(c) => setAiSpeedBonus(!!c)}
                            />
                            <label htmlFor="ai-speed-bonus" className="font-mono text-xs cursor-pointer">
                                Speed Bonus
                            </label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="ai-streak-bonus"
                                checked={aiStreakBonus}
                                onCheckedChange={(c) => setAiStreakBonus(!!c)}
                            />
                            <label htmlFor="ai-streak-bonus" className="font-mono text-xs cursor-pointer">
                                Streak Bonus
                            </label>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={generatingAi || extractingContent}
                        className="font-mono text-xs"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleGenerateWithAI}
                        disabled={
                            generatingAi ||
                            extractingContent ||
                            !selectedVolumeId ||
                            (aiSourceType === 'prompt' && !aiPrompt.trim()) ||
                            (aiSourceType === 'text' && !aiTextContent.trim()) ||
                            (aiSourceType === 'document' && !aiDocumentFile) ||
                            (aiSourceType === 'url' && !aiTextContent.trim())
                        }
                        className="font-mono text-xs"
                    >
                        {generatingAi || extractingContent ? (
                            <>
                                <Wand2 className="mr-2 h-4 w-4 animate-spin" />
                                {extractingContent ? 'Extracting...' : 'Generating...'}
                            </>
                        ) : (
                            <>
                                <Wand2 className="mr-2 h-4 w-4" />
                                Generate Quiz
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
