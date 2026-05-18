'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { PageEditor } from '@/components/admin/page-editor';
import { ContentAssigner } from '@/components/admin/content-assigner';
import { AssignedContentList } from '@/components/admin/assigned-content-list';
import { getChapterAssignments } from '@/lib/firebase/assignments';
import { useAuth } from '@/lib/firebase/auth';
import type { ContentPage, ContentStatus, ContentAssignment, DisplayPhase } from '@/types';

interface ChapterContentTabProps {
    status: ContentStatus;
    setStatus: (value: ContentStatus) => void;
    contentPages: ContentPage[];
    setContentPages: (pages: ContentPage[]) => void;
    chapterId: string;
    volumeId?: string;
    courseId?: string;
}

export function ChapterContentTab({
    status,
    setStatus,
    contentPages,
    setContentPages,
    chapterId,
    volumeId,
    courseId,
}: ChapterContentTabProps) {
    const { appUser } = useAuth();
    const [assignments, setAssignments] = useState<ContentAssignment[]>([]);
    const [assignmentsLoading, setAssignmentsLoading] = useState(true);
    const [assignerOpen, setAssignerOpen] = useState(false);
    const [initialPhase, setInitialPhase] = useState<DisplayPhase | undefined>();
    const [initialDisplayAfterPage, setInitialDisplayAfterPage] = useState<number | undefined>();

    const loadAssignments = useCallback(async () => {
        setAssignmentsLoading(true);
        try {
            const data = await getChapterAssignments(chapterId);
            setAssignments(data);
        } catch (error) {
            console.error('Error loading assignments:', error);
        } finally {
            setAssignmentsLoading(false);
        }
    }, [chapterId]);

    useEffect(() => {
        loadAssignments();
    }, [loadAssignments]);

    return (
        <>
            <Card>
                <CardHeader className="px-3 sm:px-6">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="font-mono text-sm">CHAPTER CONTENT</CardTitle>
                            <CardDescription className="font-mono text-[11px] sm:text-xs">
                                Create sequential pages for the digital book
                            </CardDescription>
                        </div>
                        <Select value={status} onValueChange={(v) => setStatus(v as ContentStatus)}>
                            <SelectTrigger className="w-full sm:w-[150px] font-mono text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="draft" className="font-mono text-xs">Draft</SelectItem>
                                <SelectItem value="published" className="font-mono text-xs">Published</SelectItem>
                                <SelectItem value="archived" className="font-mono text-xs">Archived</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-6 px-3 sm:px-6">
                    <PageEditor
                        pages={contentPages}
                        onChange={setContentPages}
                        assignments={assignments}
                        onAssignContent={(phase, afterPageOrder) => {
                            setInitialPhase(phase as DisplayPhase);
                            setInitialDisplayAfterPage(afterPageOrder);
                            setAssignerOpen(true);
                        }}
                    />

                    <Separator className="bg-white/10" />

                    {/* Content Assignments Section */}
                    <div className="space-y-3">
                        <div className="flex justify-end">
                            <Button
                                size="sm"
                                variant="outline"
                                className="font-mono text-[11px] sm:text-xs bg-[#00ff41]/10 text-[#00ff41] border-[#00ff41]/30 hover:bg-[#00ff41]/20"
                                onClick={() => setAssignerOpen(true)}
                            >
                                <Plus className="h-3.5 w-3.5 mr-1.5" />
                                Asignar Contenido
                            </Button>
                        </div>

                        <AssignedContentList
                            assignments={assignments}
                            contentPages={contentPages}
                            onAssignmentsChange={loadAssignments}
                            userId={appUser?.id || ''}
                            loading={assignmentsLoading}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Content Assigner Dialog */}
            {volumeId && (
                <ContentAssigner
                    assignedTo="chapter"
                    volumeId={volumeId}
                    chapterId={chapterId}
                    courseId={courseId}
                    contentPages={contentPages}
                    onAssignmentCreated={loadAssignments}
                    open={assignerOpen}
                    onOpenChange={setAssignerOpen}
                    initialPhase={initialPhase}
                    initialDisplayAfterPage={initialDisplayAfterPage}
                />
            )}
        </>
    );
}
