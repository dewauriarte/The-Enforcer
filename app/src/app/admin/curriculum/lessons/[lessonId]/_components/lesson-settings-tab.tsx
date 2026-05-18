'use client';

import { Settings } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { ContentStatus, SessionMode } from '@/types';
import { cn } from '@/lib/utils';

interface LessonSettingsTabProps {
    lessonNumber: number;
    setLessonNumber: (value: number) => void;
    mode: SessionMode;
    setMode: (value: SessionMode) => void;
    status: ContentStatus;
    setStatus: (value: ContentStatus) => void;
    estimatedMinutes: number;
    setEstimatedMinutes: (value: number) => void;
}

const sessionModes: {
    value: SessionMode;
    label: string;
    color: string;
    description: string;
}[] = [
        { value: 'ACQUIRE', label: 'ACQUIRE', color: 'text-blue-400', description: 'Learn new content and concepts' },
        { value: 'FORGE', label: 'FORGE', color: 'text-yellow-400', description: 'Practice and reinforce skills' },
        { value: 'PERFORM', label: 'PERFORM', color: 'text-terminal-red', description: 'Test and demonstrate mastery' },
    ];

export function LessonSettingsTab({
    lessonNumber,
    setLessonNumber,
    mode,
    setMode,
    status,
    setStatus,
    estimatedMinutes,
    setEstimatedMinutes,
}: LessonSettingsTabProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-mono text-sm flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Lesson Settings
                </CardTitle>
                <CardDescription className="font-mono text-xs">Configure lesson parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Lesson Number</Label>
                        <Input
                            type="number"
                            min={1}
                            value={lessonNumber}
                            onChange={(e) => {
                                const val = parseInt(e.target.value);
                                setLessonNumber(isNaN(val) ? 1 : val);
                            }}
                            className="font-mono"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Session Mode</Label>
                        <Select value={mode} onValueChange={(v) => setMode(v as SessionMode)}>
                            <SelectTrigger className="font-mono">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {sessionModes.map((m) => (
                                    <SelectItem key={m.value} value={m.value} className="font-mono">
                                        <span className={cn('font-bold mr-2', m.color)}>{m.label}</span>
                                        <span className="text-muted-foreground">{m.description}</span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Status</Label>
                        <Select value={status} onValueChange={(v) => setStatus(v as ContentStatus)}>
                            <SelectTrigger className="font-mono">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="draft">Draft</SelectItem>
                                <SelectItem value="published">Published</SelectItem>
                                <SelectItem value="archived">Archived</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Duration (minutes)</Label>
                        <Input
                            type="number"
                            min={1}
                            value={estimatedMinutes || ''}
                            onChange={(e) => {
                                const val = parseInt(e.target.value);
                                setEstimatedMinutes(isNaN(val) ? 0 : val);
                            }}
                            className="font-mono"
                        />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
