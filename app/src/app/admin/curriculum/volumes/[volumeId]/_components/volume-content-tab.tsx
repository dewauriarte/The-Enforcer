'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { PageEditor } from '@/components/admin/page-editor';
import { ContentAssigner } from '@/components/admin/content-assigner';
import { AssignedContentList } from '@/components/admin/assigned-content-list';
import { getVolumeLevelAssignments } from '@/lib/firebase/assignments';
import { useAuth } from '@/lib/firebase/auth';
import type { ContentPage, ContentAssignment, DisplayPhase } from '@/types';

interface VolumeContentTabProps {
    contentPages: ContentPage[];
    setContentPages: (pages: ContentPage[]) => void;
    volumeId: string;
    courseId?: string;
}

export function VolumeContentTab({
    contentPages,
    setContentPages,
    volumeId,
    courseId,
}: VolumeContentTabProps) {
    const { appUser } = useAuth();
    const [assignments, setAssignments] = useState<ContentAssignment[]>([]);
    const [assignmentsLoading, setAssignmentsLoading] = useState(true);
    const [assignerOpen, setAssignerOpen] = useState(false);
    const [initialPhase, setInitialPhase] = useState<DisplayPhase | undefined>();
    const [initialDisplayAfterPage, setInitialDisplayAfterPage] = useState<number | undefined>();

    const loadAssignments = useCallback(async () => {
        setAssignmentsLoading(true);
        try {
            const data = await getVolumeLevelAssignments(volumeId);
            setAssignments(data);
        } catch (error) {
            console.error('Error loading assignments:', error);
        } finally {
            setAssignmentsLoading(false);
        }
    }, [volumeId]);

    useEffect(() => {
        loadAssignments();
    }, [loadAssignments]);

    return (
        <>
            <Card>
                <CardHeader className="px-3 sm:px-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="font-mono text-sm">VOLUME CONTENT</CardTitle>
                            <CardDescription className="font-mono text-[11px] sm:text-xs">
                                Create sequential pages for the digital book
                            </CardDescription>
                        </div>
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
            <ContentAssigner
                assignedTo="volume"
                volumeId={volumeId}
                courseId={courseId}
                contentPages={contentPages}
                onAssignmentCreated={loadAssignments}
                open={assignerOpen}
                onOpenChange={setAssignerOpen}
                initialPhase={initialPhase}
                initialDisplayAfterPage={initialDisplayAfterPage}
            />
        </>
    );
}
