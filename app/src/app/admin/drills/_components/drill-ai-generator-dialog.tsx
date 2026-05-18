'use client';

import { useState } from 'react';
import { Wand2, X, FileText, Link, Upload, Loader2 } from 'lucide-react';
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
import { useAuth } from '@/lib/firebase/auth';
import type { Volume, Chapter, Lesson, ErrorCategory } from '@/types';

interface DrillAIGeneratorDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    volumes: Volume[];
    allChapters: Chapter[];
    allLessons: Lesson[];
    onGenerate: (params: {
        prompt: string;
        sourceType: 'prompt' | 'text' | 'document' | 'url';
        textContent: string;
        documentFile: File | null;
        url: string;
        volumeId: string;
        chapterId: string;
        lessonId: string;
        selectedTypes: string[];
        targetCategory: ErrorCategory;
        itemCount: number;
        difficulty: 1 | 2 | 3 | 4 | 5;
    }) => Promise<void>;
}

const drillTypeOptions = [
    { value: 'fill_gap', label: 'Fill Gap' },
    { value: 'pattern_drill', label: 'Pattern Drill' },
    { value: 'translation', label: 'Translation' },
    { value: 'error_correction', label: 'Error Correction' },
    { value: 'substitution_drill', label: 'Substitution' },
    { value: 'transformation_drill', label: 'Transformation' },
    { value: 'expansion_drill', label: 'Expansion' },
    { value: 'multiple_choice', label: 'Multiple Choice' },
];

export function DrillAIGeneratorDialog({
    open,
    onOpenChange,
    volumes,
    allChapters,
    allLessons,
    onGenerate,
}: DrillAIGeneratorDialogProps) {
    const { user } = useAuth();
    const [prompt, setPrompt] = useState('');
    const [sourceType, setSourceType] = useState<'prompt' | 'text' | 'document' | 'url'>('prompt');
    const [textContent, setTextContent] = useState('');
    const [url, setUrl] = useState('');
    const [documentFile, setDocumentFile] = useState<File | null>(null);
    const [extractingContent, setExtractingContent] = useState(false);

    const [volumeId, setVolumeId] = useState('');
    const [chapterId, setChapterId] = useState('');
    const [lessonId, setLessonId] = useState('');

    const [selectedTypes, setSelectedTypes] = useState<string[]>([
        'fill_gap', 'pattern_drill', 'translation', 'error_correction', 'substitution_drill'
    ]);
    const [targetCategory, setTargetCategory] = useState<ErrorCategory>('other');
    const [itemCount, setItemCount] = useState(10);
    const [difficulty, setDifficulty] = useState<1 | 2 | 3 | 4 | 5>(2);

    const [generating, setGenerating] = useState(false);

    const aiChapters = volumeId ? allChapters.filter(c => c.volumeId === volumeId) : [];
    const aiLessons = chapterId ? allLessons.filter(l => l.chapterId === chapterId) : [];

    const handleExtractUrl = async () => {
        if (!url) return;
        setExtractingContent(true);
        try {
            const idToken = await user?.getIdToken();
            if (!idToken) throw new Error('Not authenticated');
            const res = await fetch('/api/admin/extract-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
                body: JSON.stringify({ url }),
            });
            const data = await res.json();
            if (data.content) {
                setTextContent(data.content);
                setSourceType('text');
            }
        } catch (error) {
            console.error('Error extracting URL:', error);
        } finally {
            setExtractingContent(false);
        }
    };

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            await onGenerate({
                prompt,
                sourceType,
                textContent,
                documentFile,
                url,
                volumeId,
                chapterId,
                lessonId,
                selectedTypes,
                targetCategory,
                itemCount,
                difficulty,
            });
            // Reset form
            setPrompt('');
            setTextContent('');
            setUrl('');
            setDocumentFile(null);
            setVolumeId('');
            setChapterId('');
            setLessonId('');
        } catch (error) {
            console.error('Error generating drill:', error);
        } finally {
            setGenerating(false);
        }
    };

    const isDisabled = generating || extractingContent || !volumeId ||
        (sourceType === 'prompt' && !prompt.trim()) ||
        (sourceType === 'text' && !textContent.trim()) ||
        (sourceType === 'document' && !documentFile) ||
        (sourceType === 'url' && !textContent.trim());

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
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label className="font-mono text-xs text-terminal-cyan">
                                CURRICULUM LOCATION <span className="text-terminal-red">*</span>
                            </Label>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="font-mono text-xs h-6 px-2 text-muted-foreground hover:text-terminal-red"
                                onClick={() => {
                                    setVolumeId('');
                                    setChapterId('');
                                    setLessonId('');
                                }}
                                disabled={!volumeId && !chapterId && !lessonId}
                            >
                                <X className="h-3 w-3 mr-1" />
                                Clear
                            </Button>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-3">
                            <Select value={volumeId || 'none'} onValueChange={(v) => {
                                setVolumeId(v === 'none' ? '' : v);
                                setChapterId('');
                                setLessonId('');
                            }}>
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
                            <Select value={chapterId || 'none'} onValueChange={(v) => {
                                setChapterId(v === 'none' ? '' : v);
                                setLessonId('');
                            }} disabled={!volumeId}>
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
                            <Select value={lessonId || 'none'} onValueChange={(v) => setLessonId(v === 'none' ? '' : v)} disabled={!chapterId}>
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
                        </div>
                    </div>

                    {/* Drill Types */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label className="font-mono text-xs text-terminal-cyan">DRILL TYPES</Label>
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" size="sm" className="font-mono text-xs h-6 px-2" onClick={() => setSelectedTypes(drillTypeOptions.map(t => t.value))}>
                                    All
                                </Button>
                                <Button type="button" variant="outline" size="sm" className="font-mono text-xs h-6 px-2" onClick={() => setSelectedTypes([])}>
                                    None
                                </Button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            {drillTypeOptions.map((type) => (
                                <div key={type.value} className="flex items-center gap-2">
                                    <Checkbox
                                        id={`ai-drill-type-${type.value}`}
                                        checked={selectedTypes.includes(type.value)}
                                        onCheckedChange={(checked) => {
                                            if (checked) {
                                                setSelectedTypes([...selectedTypes, type.value]);
                                            } else {
                                                setSelectedTypes(selectedTypes.filter(t => t !== type.value));
                                            }
                                        }}
                                    />
                                    <label htmlFor={`ai-drill-type-${type.value}`} className="font-mono text-xs cursor-pointer">
                                        {type.label}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Source Type Tabs */}
                    <div className="space-y-3">
                        <Label className="font-mono text-xs text-terminal-cyan">CONTENT SOURCE</Label>
                        <Tabs value={sourceType} onValueChange={(v) => setSourceType(v as typeof sourceType)}>
                            <TabsList className="grid w-full grid-cols-4 h-8">
                                <TabsTrigger value="prompt" className="font-mono text-xs gap-1">
                                    <Wand2 className="h-3 w-3" />Prompt
                                </TabsTrigger>
                                <TabsTrigger value="text" className="font-mono text-xs gap-1">
                                    <FileText className="h-3 w-3" />Text
                                </TabsTrigger>
                                <TabsTrigger value="document" className="font-mono text-xs gap-1">
                                    <Upload className="h-3 w-3" />File
                                </TabsTrigger>
                                <TabsTrigger value="url" className="font-mono text-xs gap-1">
                                    <Link className="h-3 w-3" />URL
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="prompt" className="mt-3 space-y-2">
                                <Textarea
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    placeholder="e.g., Create fill-the-gap exercises focusing on present perfect tense..."
                                    className="min-h-[100px] resize-none font-mono text-sm"
                                />
                            </TabsContent>

                            <TabsContent value="text" className="mt-3 space-y-2">
                                <Textarea
                                    value={textContent}
                                    onChange={(e) => setTextContent(e.target.value)}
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
                                            if (file) setDocumentFile(file);
                                        }}
                                    />
                                    <label htmlFor="ai-drill-document-upload" className="cursor-pointer">
                                        <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                                        <p className="font-mono text-sm text-muted-foreground">
                                            {documentFile ? documentFile.name : 'Click to upload PDF, DOCX, or TXT'}
                                        </p>
                                    </label>
                                    {documentFile && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="mt-2 font-mono text-xs text-terminal-red"
                                            onClick={() => setDocumentFile(null)}
                                        >
                                            <X className="h-3 w-3 mr-1" />Remove
                                        </Button>
                                    )}
                                </div>
                            </TabsContent>

                            <TabsContent value="url" className="mt-3 space-y-2">
                                <div className="flex gap-2">
                                    <Input
                                        value={url}
                                        onChange={(e) => setUrl(e.target.value)}
                                        placeholder="https://example.com/article"
                                        className="font-mono text-sm"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="font-mono text-xs shrink-0"
                                        disabled={!url || extractingContent}
                                        onClick={handleExtractUrl}
                                    >
                                        {extractingContent ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Extract'}
                                    </Button>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Settings Row */}
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Target Category</Label>
                            <Select value={targetCategory} onValueChange={(v) => setTargetCategory(v as ErrorCategory)}>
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
                            <Select value={String(itemCount)} onValueChange={(v) => setItemCount(parseInt(v))}>
                                <SelectTrigger className="font-mono text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 15, 20, 25].map((n) => (
                                        <SelectItem key={n} value={String(n)}>{n} exercises</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Difficulty</Label>
                            <Select value={String(difficulty)} onValueChange={(v) => setDifficulty(parseInt(v) as 1 | 2 | 3 | 4 | 5)}>
                                <SelectTrigger className="font-mono text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[1, 2, 3, 4, 5].map((d) => (
                                        <SelectItem key={d} value={String(d)}>Level {d}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={generating || extractingContent} className="font-mono text-xs">
                        Cancel
                    </Button>
                    <Button onClick={handleGenerate} disabled={isDisabled} className="font-mono text-xs">
                        {generating || extractingContent ? (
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
