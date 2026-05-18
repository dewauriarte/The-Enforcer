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
import { getVolumes, getChapters, getLessons, createDrill } from '@/lib/firebase/admin';
import { useAuth } from '@/lib/firebase/auth';
import { buildClientAIContext } from '@/lib/ai/client-context';
import type { Volume, Chapter, Lesson, ErrorCategory, DrillType, ForgeActivityType } from '@/types';

interface DrillAIGeneratorProps {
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

export function DrillAIGenerator({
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
}: DrillAIGeneratorProps) {
    const { appUser, user } = useAuth();

    // AI Generator state
    const [aiPrompt, setAiPrompt] = useState('');
    const [aiItemCount, setAiItemCount] = useState(10);
    const [aiDifficulty, setAiDifficulty] = useState<1 | 2 | 3 | 4 | 5>(2);
    const [aiSelectedTypes, setAiSelectedTypes] = useState<string[]>([
        'fill_gap', 'pattern_drill', 'translation', 'error_correction',
        'substitution_drill', 'transformation_drill', 'expansion_drill', 'multiple_choice'
    ]);
    const [aiTargetCategory, setAiTargetCategory] = useState<ErrorCategory>('other');
    const [aiTimeLimit, setAiTimeLimit] = useState<number>(30);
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

    const deriveForgeActivityType = (drillType: DrillType): ForgeActivityType | undefined => {
        const directMappings: Partial<Record<DrillType, ForgeActivityType>> = {
            speed_drill: 'speed_drill',
            pattern_drill: 'pattern_drill',
            substitution_drill: 'substitution_drill',
            transformation_drill: 'transformation_drill',
            backward_buildup: 'backward_buildup',
            expansion_drill: 'expansion_drill',
            chain_drill: 'chain_drill',
            minimal_pairs: 'minimal_pairs',
            fill_gap: 'fill_gap',
            translation: 'translation',
            error_correction: 'error_correction',
            ordering: 'ordering',
            multiple_choice: 'multiple_choice',
            free_response: 'free_response',
            dictation: undefined,
            shadowing: undefined,
            matching: undefined,
            true_false: undefined,
            speaking: undefined,
        };
        return directMappings[drillType];
    };

    const lockToContext = !!lockCurriculumLocation && !!(volumeId || chapterId || lessonId);

    // Sync state with props when they change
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
        }
    }, [open, volumeId, chapterId, lessonId, lockToContext]);


    // Mode mapping configuration
    const MODE_DRILL_TYPES: Record<string, string[]> = {
        'ACQUIRE': ['dictation', 'shadowing', 'matching', 'multiple_choice', 'true_false', 'minimal_pairs'],
        'FORGE': ['fill_gap', 'pattern_drill', 'substitution_drill', 'transformation_drill', 'expansion_drill', 'backward_buildup', 'ordering', 'speed_drill', 'chain_drill', 'error_correction', 'translation'],
        'PERFORM': ['speaking', 'free_response']
    };

    const [selectedMode, setSelectedMode] = useState<'ACQUIRE' | 'FORGE' | 'PERFORM' | null>(null);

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
                promptToUse = `Generate drill exercises based on the following content:\n\n${aiTextContent}`;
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
                    promptToUse = `Generate drill exercises based on the following document content:\n\n${extractData.content}`;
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
                promptToUse = `Generate drill exercises based on the following content from ${aiUrl}:\n\n${aiTextContent}`;
                break;
        }

        setGeneratingAi(true);
        try {
            const idToken = await user?.getIdToken();
            if (!idToken) throw new Error('Not authenticated');

            const response = await fetch('/api/admin/generate-drill', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({
                    prompt: promptToUse,
                    itemCount: aiItemCount,
                    difficulty: aiDifficulty,
                    drillTypes: aiSelectedTypes,
                    targetCategory: aiTargetCategory,
                    aiContext: buildClientAIContext({
                        appUser,
                        courseId: effectiveCourseId,
                        screenType: 'drill',
                    }),
                }),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({} as any));
                const reason = error?.reason ? ` (${error.reason})` : '';
                const debugMsg = error?.debug?.message ? ` - ${error.debug.message}` : '';
                throw new Error(`${error?.error || 'Failed to generate drill'}${reason}${debugMsg}`);
            }

            const { exercises, title, type, instructions } = await response.json();
            const drillType = (type || 'fill_gap') as DrillType;

            await createDrill(
                {
                    title: title || `AI Generated: ${contentToUse.slice(0, 50)}`,
                    instructions: instructions || 'Complete the following exercises.',
                    type: drillType,
                    difficulty: aiDifficulty,
                    targetCategory: aiTargetCategory,
                    items: exercises,
                    timeLimit: aiTimeLimit,
                    repetitionsRequired: 3,
                    status: 'draft',
                    order: 0,
                    courseId: effectiveCourseId,
                    volumeId: selectedVolumeId,
                    chapterId: selectedChapterId || undefined,
                    lessonId: selectedLessonId || undefined,
                    // Mode categorization - only for lesson drills
                    sessionMode: (lessonId || selectedLessonId) ? (selectedMode || undefined) : undefined,
                    activityType: (lessonId || selectedLessonId) && selectedMode === 'FORGE' ? deriveForgeActivityType(drillType) : undefined,
                },
                appUser.id
            );

            // Reset form
            setAiPrompt('');
            setAiTextContent('');
            setAiUrl('');
            setAiDocumentFile(null);
            onOpenChange(false);
            onSuccess?.();
        } catch (error) {
            console.error('Error generating drill:', error);
            alert('Failed to generate drill. Please try again.');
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
                        GENERATE DRILL WITH AI
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Describe the drill and AI will generate exercises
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
                            📍 Creating drill for current lesson
                        </div>
                    )}


                    {/* Session Mode Selector - Only for Lesson context */}
                    {(lessonId || selectedLessonId) ? (
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <Label className="font-mono text-xs text-terminal-cyan">
                                    SESSION MODE (Restricts Types) <span className="text-terminal-red">*</span>
                                </Label>
                                {selectedMode && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setSelectedMode(null)}
                                        className="h-5 px-2 text-xs font-mono text-muted-foreground hover:text-terminal-cyan"
                                    >
                                        Clear Mode
                                    </Button>
                                )}
                            </div>
                            <div className="flex gap-2">
                                {(['ACQUIRE', 'FORGE', 'PERFORM'] as const).map((mode) => (
                                    <Button
                                        key={mode}
                                        type="button"
                                        variant={selectedMode === mode ? "default" : "outline"}
                                        className={`flex-1 font-mono text-xs h-8 ${selectedMode === mode ? 'bg-terminal-cyan text-black hover:bg-terminal-cyan/90' : 'text-muted-foreground'}`}
                                        onClick={() => {
                                            setSelectedMode(mode);
                                            // Auto-select ALL valid types for this mode immediately
                                            setAiSelectedTypes(MODE_DRILL_TYPES[mode]);
                                        }}
                                    >
                                        {mode}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3 p-3 bg-accent/30 rounded-lg border border-dashed border-muted-foreground/30">
                            <span className="text-xl">📊</span>
                            <div>
                                <p className="font-mono text-xs font-bold text-muted-foreground">DIAGNOSTIC DRILL</p>
                                <p className="text-[10px] text-muted-foreground">
                                    No mode selection needed for Volume/Chapter drills.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Drill Types Selection */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label className="font-mono text-xs text-terminal-cyan">
                                DRILL TYPES {selectedMode && <span className="text-muted-foreground ml-1">({selectedMode} only)</span>}
                            </Label>
                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="font-mono text-xs h-6 px-2"
                                    onClick={() => {
                                        if (selectedMode) {
                                            setAiSelectedTypes(MODE_DRILL_TYPES[selectedMode]);
                                        } else {
                                            setAiSelectedTypes([
                                                'fill_gap', 'pattern_drill', 'translation', 'error_correction',
                                                'substitution_drill', 'transformation_drill', 'expansion_drill', 'backward_buildup',
                                                'multiple_choice', 'true_false', 'ordering', 'matching', 'free_response',
                                                'speaking', 'speed_drill', 'chain_drill', 'minimal_pairs', 'dictation', 'shadowing'
                                            ]);
                                        }
                                    }}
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
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {[
                                { value: 'fill_gap', label: 'Fill Gap' },
                                { value: 'pattern_drill', label: 'Pattern Drill' },
                                { value: 'substitution_drill', label: 'Substitution' },
                                { value: 'transformation_drill', label: 'Transformation' },
                                { value: 'expansion_drill', label: 'Expansion' },
                                { value: 'backward_buildup', label: 'Backward Buildup' },
                                { value: 'translation', label: 'Translation' },
                                { value: 'error_correction', label: 'Error Correction' },
                                { value: 'multiple_choice', label: 'Multiple Choice' },
                                { value: 'ordering', label: 'Ordering' },
                                { value: 'matching', label: 'Matching' },
                                { value: 'true_false', label: 'True/False' },
                                { value: 'speed_drill', label: 'Speed Drill' },
                                { value: 'chain_drill', label: 'Chain Drill' },
                                { value: 'minimal_pairs', label: 'Minimal Pairs' },
                                { value: 'dictation', label: 'Dictation' },
                                { value: 'shadowing', label: 'Shadowing' },
                                { value: 'free_response', label: 'Free Response' },
                                { value: 'speaking', label: 'Speaking' },
                            ].map((type) => {
                                const isDisabled = selectedMode ? !MODE_DRILL_TYPES[selectedMode].includes(type.value) : false;
                                return (
                                    <div key={type.value} className={`flex items-center gap-2 ${isDisabled ? 'opacity-30' : ''}`}>
                                        <Checkbox
                                            id={`ai-drill-type-${type.value}`}
                                            checked={aiSelectedTypes.includes(type.value)}
                                            disabled={isDisabled}
                                            onCheckedChange={(checked) => {
                                                if (isDisabled) return;
                                                if (checked) {
                                                    setAiSelectedTypes([...aiSelectedTypes, type.value]);
                                                } else {
                                                    setAiSelectedTypes(aiSelectedTypes.filter(t => t !== type.value));
                                                }
                                            }}
                                        />
                                        <label htmlFor={`ai-drill-type-${type.value}`} className="font-mono text-xs cursor-pointer">
                                            {type.label}
                                        </label>
                                    </div>
                                );
                            })}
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
                                    placeholder="e.g., Create fill-the-gap exercises focusing on present perfect tense with 'already', 'yet', and 'just'"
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
                                        id="ai-drill-document-upload"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) setAiDocumentFile(file);
                                        }}
                                    />
                                    <label htmlFor="ai-drill-document-upload" className="cursor-pointer">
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

                    {/* Settings Row */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Target Category</Label>
                            <Select
                                value={aiTargetCategory}
                                onValueChange={(v) => setAiTargetCategory(v as ErrorCategory)}
                            >
                                <SelectTrigger className="font-mono text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="articles">Articles</SelectItem>
                                    <SelectItem value="prepositions">Prepositions</SelectItem>
                                    <SelectItem value="tense">Verb Tenses</SelectItem>
                                    <SelectItem value="word_order">Word Order</SelectItem>
                                    <SelectItem value="collocation">Collocations</SelectItem>
                                    <SelectItem value="pronunciation">Pronunciation</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Number of Items</Label>
                            <Select
                                value={String(aiItemCount)}
                                onValueChange={(v) => setAiItemCount(parseInt(v))}
                            >
                                <SelectTrigger className="font-mono text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 15, 20, 25].map((n) => (
                                        <SelectItem key={n} value={String(n)}>
                                            {n} exercises
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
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
                            <Label className="font-mono text-xs">Time Limit per Exercise</Label>
                            <Select
                                value={String(aiTimeLimit)}
                                onValueChange={(v) => setAiTimeLimit(parseInt(v))}
                            >
                                <SelectTrigger className="font-mono text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[15, 30, 45, 60, 90, 120].map((t) => (
                                        <SelectItem key={t} value={String(t)}>
                                            {t} seconds
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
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
                                Generate Drill
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
