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
import type { CEFRLevel, ContentStatus } from '@/types';
import { cefrLevels } from './constants';

interface VolumeSettingsTabProps {
    volumeNumber: number;
    setVolumeNumber: (value: number) => void;
    status: ContentStatus;
    setStatus: (value: ContentStatus) => void;
    cefrLevelStart: CEFRLevel;
    setCefrLevelStart: (value: CEFRLevel) => void;
    cefrLevelEnd: CEFRLevel;
    setCefrLevelEnd: (value: CEFRLevel) => void;
    estimatedWeeks: number;
    setEstimatedWeeks: (value: number) => void;
    estimatedHoursPerDay: number;
    setEstimatedHoursPerDay: (value: number) => void;
}

export function VolumeSettingsTab({
    volumeNumber,
    setVolumeNumber,
    status,
    setStatus,
    cefrLevelStart,
    setCefrLevelStart,
    cefrLevelEnd,
    setCefrLevelEnd,
    estimatedWeeks,
    setEstimatedWeeks,
    estimatedHoursPerDay,
    setEstimatedHoursPerDay,
}: VolumeSettingsTabProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-mono text-sm flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Volume Settings
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <h3 className="font-mono text-xs font-bold mb-3 text-muted-foreground">GENERAL INFORMATION</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Volume Number</Label>
                            <Input
                                type="number"
                                min={0}
                                max={6}
                                value={volumeNumber}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    setVolumeNumber(isNaN(val) ? 0 : val);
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
                </div>

                <Separator />

                <div>
                    <h3 className="font-mono text-xs font-bold mb-3 text-muted-foreground">DIFFICULTY & LEVELS</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">CEFR Level Start</Label>
                            <Select value={cefrLevelStart} onValueChange={(v) => setCefrLevelStart(v as CEFRLevel)}>
                                <SelectTrigger className="font-mono">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {cefrLevels.map((level) => (
                                        <SelectItem key={level} value={level}>{level}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">CEFR Level End</Label>
                            <Select value={cefrLevelEnd} onValueChange={(v) => setCefrLevelEnd(v as CEFRLevel)}>
                                <SelectTrigger className="font-mono">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {cefrLevels.map((level) => (
                                        <SelectItem key={level} value={level}>{level}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                <Separator />

                <div>
                    <h3 className="font-mono text-xs font-bold mb-3 text-muted-foreground">DURATION & COMMITMENT</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Estimated Weeks</Label>
                            <Input
                                type="number"
                                min={1}
                                value={estimatedWeeks || ''}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    setEstimatedWeeks(isNaN(val) ? 0 : val);
                                }}
                                className="font-mono"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Hours Per Day</Label>
                            <Input
                                type="number"
                                min={0.5}
                                step={0.5}
                                value={estimatedHoursPerDay || ''}
                                onChange={(e) => {
                                    const val = parseFloat(e.target.value);
                                    setEstimatedHoursPerDay(isNaN(val) ? 0 : val);
                                }}
                                className="font-mono"
                            />
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
