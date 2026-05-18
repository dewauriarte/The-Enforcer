'use client';

import { Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import type { ContentStatus } from '@/types';

interface ChapterSettingsTabProps {
    chapterNumber: number;
    setChapterNumber: (value: number) => void;
    status: ContentStatus;
    setStatus: (value: ContentStatus) => void;
    estimatedMinutes: number;
    setEstimatedMinutes: (value: number) => void;
}

export function ChapterSettingsTab({
    chapterNumber,
    setChapterNumber,
    status,
    setStatus,
    estimatedMinutes,
    setEstimatedMinutes,
}: ChapterSettingsTabProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-mono text-sm flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Chapter Settings
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Chapter Number</Label>
                        <Input
                            type="number"
                            min={1}
                            value={chapterNumber}
                            onChange={(e) => {
                                const val = parseInt(e.target.value);
                                setChapterNumber(isNaN(val) ? 1 : val);
                            }}
                            className="font-mono"
                        />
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
                </div>

                <Separator />

                <div className="space-y-2">
                    <Label className="font-mono text-xs">Estimated Duration (minutes)</Label>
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
            </CardContent>
        </Card>
    );
}
