'use client';

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { DrillCreator } from '@/components/admin/drill-creator';
import { QuizBuilder } from '@/components/admin/quiz-builder';
import { ResourceBuilder } from '@/components/admin/resource-builder';
import { MediaUploader } from '@/components/admin/media-uploader';
import { DrillAIGenerator } from '@/components/admin/drill-ai-generator';
import { QuizAIGenerator } from '@/components/admin/quiz-ai-generator';
import { QuizPreview } from '@/components/admin/quiz-preview';
import { DrillPreview } from '@/components/admin/drill-preview';
import { MediaPreview } from '@/components/admin/media-preview';
import type { Drill, Quiz, ResourceItem, MediaAsset, Lesson } from '@/types';

interface ChapterDialogsProps {
    courseId?: string;
    volumeId: string;
    chapterId: string;

    // Drill Creator
    drillCreatorOpen: boolean;
    setDrillCreatorOpen: (open: boolean) => void;
    editingDrill: Drill | null;
    setEditingDrill: (drill: Drill | null) => void;
    handleSaveDrill: (data: Omit<Drill, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Promise<void>;

    // Quiz Builder
    quizBuilderOpen: boolean;
    setQuizBuilderOpen: (open: boolean) => void;
    editingQuiz: Quiz | null;
    setEditingQuiz: (quiz: Quiz | null) => void;
    handleSaveQuiz: (data: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Promise<void>;

    // Resource Builder
    resourceBuilderOpen: boolean;
    setResourceBuilderOpen: (open: boolean) => void;
    editingResource: ResourceItem | null;
    setEditingResource: (resource: ResourceItem | null) => void;
    handleSaveResource: (data: Omit<ResourceItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Promise<void>;

    // Media Uploader
    mediaUploaderOpen: boolean;
    setMediaUploaderOpen: (open: boolean) => void;
    editingMedia: MediaAsset | null;
    setEditingMedia: (media: MediaAsset | null) => void;
    handleUploadMedia: (file: File | null, metadata: Partial<MediaAsset>) => Promise<void>;

    // AI Generators
    drillAIGeneratorOpen: boolean;
    setDrillAIGeneratorOpen: (open: boolean) => void;
    quizAIGeneratorOpen: boolean;
    setQuizAIGeneratorOpen: (open: boolean) => void;
    loadData: () => void;

    // Previews
    drillPreviewOpen: boolean;
    setDrillPreviewOpen: (open: boolean) => void;
    previewDrill: Drill | null;
    quizPreviewOpen: boolean;
    setQuizPreviewOpen: (open: boolean) => void;
    previewQuiz: Quiz | null;
    mediaPreviewOpen: boolean;
    setMediaPreviewOpen: (open: boolean) => void;
    previewMedia: MediaAsset | null;

    // Delete Dialogs
    deleteLessonDialog: Lesson | null;
    setDeleteLessonDialog: (lesson: Lesson | null) => void;
    handleDeleteLesson: () => void | Promise<void>;
    deleteDrillDialog: Drill | null;
    setDeleteDrillDialog: (drill: Drill | null) => void;
    handleDeleteDrill: () => void | Promise<void>;
    deleteQuizDialog: Quiz | null;
    setDeleteQuizDialog: (quiz: Quiz | null) => void;
    handleDeleteQuiz: () => void | Promise<void>;
    deleteResourceDialog: ResourceItem | null;
    setDeleteResourceDialog: (resource: ResourceItem | null) => void;
    handleDeleteResource: () => void | Promise<void>;
    deleteMediaDialog: MediaAsset | null;
    setDeleteMediaDialog: (media: MediaAsset | null) => void;
    handleDeleteMedia: () => void | Promise<void>;
}

export function ChapterDialogs({
    courseId,
    volumeId,
    chapterId,
    drillCreatorOpen,
    setDrillCreatorOpen,
    editingDrill,
    setEditingDrill,
    handleSaveDrill,
    quizBuilderOpen,
    setQuizBuilderOpen,
    editingQuiz,
    setEditingQuiz,
    handleSaveQuiz,
    resourceBuilderOpen,
    setResourceBuilderOpen,
    editingResource,
    setEditingResource,
    handleSaveResource,
    mediaUploaderOpen,
    setMediaUploaderOpen,
    editingMedia,
    setEditingMedia,
    handleUploadMedia,
    drillAIGeneratorOpen,
    setDrillAIGeneratorOpen,
    quizAIGeneratorOpen,
    setQuizAIGeneratorOpen,
    loadData,
    drillPreviewOpen,
    setDrillPreviewOpen,
    previewDrill,
    quizPreviewOpen,
    setQuizPreviewOpen,
    previewQuiz,
    mediaPreviewOpen,
    setMediaPreviewOpen,
    previewMedia,
    deleteLessonDialog,
    setDeleteLessonDialog,
    handleDeleteLesson,
    deleteDrillDialog,
    setDeleteDrillDialog,
    handleDeleteDrill,
    deleteQuizDialog,
    setDeleteQuizDialog,
    handleDeleteQuiz,
    deleteResourceDialog,
    setDeleteResourceDialog,
    handleDeleteResource,
    deleteMediaDialog,
    setDeleteMediaDialog,
    handleDeleteMedia,
}: ChapterDialogsProps) {
    return (
        <>
            {/* Delete Lesson Dialog */}
            <AlertDialog open={!!deleteLessonDialog} onOpenChange={() => setDeleteLessonDialog(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="font-mono text-terminal-red">
                            MOVE TO TRASH
                        </AlertDialogTitle>
                        <AlertDialogDescription className="font-mono text-sm">
                            Move "{deleteLessonDialog?.title}" to Trash?
                            Items are permanently deleted after 30 days.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="font-mono text-xs">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteLesson}
                            className="bg-terminal-red font-mono text-xs hover:bg-terminal-red/90"
                        >
                            Move to trash
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Drill Creator Modal */}
            <DrillCreator
                open={drillCreatorOpen}
                onOpenChange={(open) => {
                    setDrillCreatorOpen(open);
                    if (!open) setEditingDrill(null);
                }}
                onSave={handleSaveDrill}
                initialData={editingDrill || undefined}
                volumeId={volumeId}
                chapterId={chapterId}
                lockCurriculumLocation
            />

            {/* Quiz Builder Modal */}
            <QuizBuilder
                open={quizBuilderOpen}
                onOpenChange={(open) => {
                    setQuizBuilderOpen(open);
                    if (!open) setEditingQuiz(null);
                }}
                onSave={handleSaveQuiz}
                initialData={editingQuiz || undefined}
                volumeId={volumeId}
                chapterId={chapterId}
                lockCurriculumLocation
            />

            {/* Resource Builder Modal */}
            <ResourceBuilder
                open={resourceBuilderOpen}
                onOpenChange={(open) => {
                    setResourceBuilderOpen(open);
                    if (!open) setEditingResource(null);
                }}
                onSave={handleSaveResource}
                initialData={editingResource || undefined}
                courseId={courseId}
                volumeId={volumeId}
                chapterId={chapterId}
                lockCurriculumLocation
            />

            {/* Media Uploader Modal */}
            <MediaUploader
                open={mediaUploaderOpen}
                onOpenChange={(open) => {
                    setMediaUploaderOpen(open);
                    if (!open) setEditingMedia(null);
                }}
                onUpload={handleUploadMedia}
                volumeId={volumeId}
                chapterId={chapterId}
                initialData={editingMedia || undefined}
            />

            {/* Delete Drill Dialog */}
            <AlertDialog open={!!deleteDrillDialog} onOpenChange={() => setDeleteDrillDialog(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="font-mono text-terminal-red">
                            MOVE TO TRASH
                        </AlertDialogTitle>
                        <AlertDialogDescription className="font-mono text-sm">
                            Move "{deleteDrillDialog?.title || deleteDrillDialog?.type}" to Trash?
                            Items are permanently deleted after 30 days.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="font-mono text-xs">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteDrill}
                            className="bg-terminal-red font-mono text-xs hover:bg-terminal-red/90"
                        >
                            Move to trash
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Delete Quiz Dialog */}
            <AlertDialog open={!!deleteQuizDialog} onOpenChange={() => setDeleteQuizDialog(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="font-mono text-terminal-red">
                            MOVE TO TRASH
                        </AlertDialogTitle>
                        <AlertDialogDescription className="font-mono text-sm">
                            Move "{deleteQuizDialog?.title}" to Trash?
                            Items are permanently deleted after 30 days.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="font-mono text-xs">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteQuiz}
                            className="bg-terminal-red font-mono text-xs hover:bg-terminal-red/90"
                        >
                            Move to trash
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Drill Preview */}
            <DrillPreview
                open={drillPreviewOpen}
                onOpenChange={setDrillPreviewOpen}
                drill={previewDrill}
            />

            {/* Media Preview */}
            <MediaPreview
                open={mediaPreviewOpen}
                onOpenChange={setMediaPreviewOpen}
                media={previewMedia}
            />

            {/* Delete Resource Dialog */}
            <AlertDialog open={!!deleteResourceDialog} onOpenChange={() => setDeleteResourceDialog(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="font-mono text-terminal-red">
                            MOVE TO TRASH
                        </AlertDialogTitle>
                        <AlertDialogDescription className="font-mono text-sm">
                            Move "{deleteResourceDialog?.title}" to Trash?
                            Items are permanently deleted after 30 days.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="font-mono text-xs">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteResource}
                            className="bg-terminal-red font-mono text-xs hover:bg-terminal-red/90"
                        >
                            Move to trash
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Delete Media Dialog */}
            <AlertDialog open={!!deleteMediaDialog} onOpenChange={() => setDeleteMediaDialog(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="font-mono text-terminal-red">
                            MOVE TO TRASH
                        </AlertDialogTitle>
                        <AlertDialogDescription className="font-mono text-sm">
                            Move "{deleteMediaDialog?.name}" to Trash?
                            Items are permanently deleted after 30 days.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="font-mono text-xs">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteMedia}
                            className="bg-terminal-red font-mono text-xs hover:bg-terminal-red/90"
                        >
                            Move to trash
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* AI Generator Dialogs */}
            <DrillAIGenerator
                open={drillAIGeneratorOpen}
                onOpenChange={setDrillAIGeneratorOpen}
                onSuccess={loadData}
                volumeId={volumeId}
                chapterId={chapterId}
                lockCurriculumLocation
            />

            <QuizAIGenerator
                open={quizAIGeneratorOpen}
                onOpenChange={setQuizAIGeneratorOpen}
                onSuccess={loadData}
                volumeId={volumeId}
                chapterId={chapterId}
                lockCurriculumLocation
            />

            <QuizPreview
                open={quizPreviewOpen}
                onOpenChange={setQuizPreviewOpen}
                quiz={previewQuiz}
            />
        </>
    );
}
