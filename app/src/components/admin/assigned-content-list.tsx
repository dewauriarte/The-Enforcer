'use client';

import { useState, useCallback, useMemo } from 'react';
import {
    GripVertical,
    HelpCircle,
    Zap,
    Globe,
    Image as ImageIcon,
    Mic,
    Trash2,
    Edit3,
    ChevronDown,
    ChevronRight,
    AlertTriangle,
    Loader2,
    FileText,
    MoreHorizontal,
    Gamepad2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
    DndContext,
    closestCenter,
    DragEndEvent,
    PointerSensor,
    KeyboardSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    verticalListSortingStrategy,
    sortableKeyboardCoordinates,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
    updateContentAssignment,
    deleteContentAssignment,
    reorderContentAssignments,
    moveAssignmentToPhase,
} from '@/lib/firebase/assignments';
import {
    groupAssignmentsByPhase,
} from '@/types/content-assignment';
import type {
    ContentAssignment,
    DisplayPhase,
    AssignableContentType,
    ContentPage,
} from '@/types';

// ============================================
// CONFIG
// ============================================

const CONTENT_TYPE_CONFIG: Record<AssignableContentType, {
    label: string;
    icon: typeof HelpCircle;
    color: string;
}> = {
    quiz: { label: 'Quiz', icon: HelpCircle, color: 'text-purple-400' },
    drill: { label: 'Drill', icon: Zap, color: 'text-orange-400' },
    resource: { label: 'Recurso', icon: Globe, color: 'text-blue-400' },
    media: { label: 'Media', icon: ImageIcon, color: 'text-pink-400' },
    perform_task: { label: 'Perform', icon: Mic, color: 'text-cyan-400' },
    minigame: { label: 'Minigame', icon: Gamepad2, color: 'text-emerald-400' },
};

const PHASE_CONFIG: Record<DisplayPhase, {
    label: string;
    color: string;
    borderColor: string;
    bgColor: string;
    description: string;
}> = {
    before: {
        label: 'Antes del contenido',
        color: 'text-green-400',
        borderColor: 'border-green-500/30',
        bgColor: 'bg-green-500/10',
        description: 'Se muestra antes de las páginas de contenido',
    },
    during: {
        label: 'Durante el contenido',
        color: 'text-yellow-400',
        borderColor: 'border-yellow-500/30',
        bgColor: 'bg-yellow-500/10',
        description: 'Se intercala entre las páginas de contenido',
    },
    after: {
        label: 'Después del contenido',
        color: 'text-red-400',
        borderColor: 'border-red-500/30',
        bgColor: 'bg-red-500/10',
        description: 'Se muestra después de las páginas de contenido',
    },
};

// ============================================
// TYPES
// ============================================

interface AssignedContentListProps {
    assignments: ContentAssignment[];
    contentPages?: ContentPage[];
    onAssignmentsChange: () => void;
    userId: string;
    loading?: boolean;
}

interface EditAssignmentState {
    assignment: ContentAssignment;
    phase: DisplayPhase;
    displayAfterPage: number | null;
    isRequired: boolean;
}

// ============================================
// SORTABLE ASSIGNMENT ITEM
// ============================================

interface SortableAssignmentItemProps {
    assignment: ContentAssignment;
    onEdit: (assignment: ContentAssignment) => void;
    onDelete: (assignment: ContentAssignment) => void;
    contentPages?: ContentPage[];
}

function SortableAssignmentItem({
    assignment,
    onEdit,
    onDelete,
    contentPages,
}: SortableAssignmentItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: assignment.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        position: 'relative' as const,
        opacity: isDragging ? 0.5 : 1,
    };

    const config = CONTENT_TYPE_CONFIG[assignment.contentType];
    const Icon = config.icon;

    const pageLabel = useMemo(() => {
        if (assignment.displayPhase !== 'during' || assignment.displayAfterPage == null) return null;
        const page = contentPages?.find(p => p.order === assignment.displayAfterPage);
        return page?.label || `Página ${(assignment.displayAfterPage ?? 0) + 1}`;
    }, [assignment.displayPhase, assignment.displayAfterPage, contentPages]);

    return (
        <div ref={setNodeRef} style={style}>
            <div className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-md border font-mono transition-colors',
                'bg-black/30 border-white/10',
                isDragging
                    ? 'border-[#00f3ff] shadow-lg shadow-[#00f3ff]/10'
                    : 'hover:border-white/20',
            )}>
                {/* Drag Handle */}
                <div
                    {...attributes}
                    {...listeners}
                    className="text-muted-foreground/50 hover:text-foreground cursor-grab active:cursor-grabbing flex-shrink-0 touch-none"
                    onClick={(e) => e.stopPropagation()}
                >
                    <GripVertical className="h-4 w-4" />
                </div>

                {/* Icon */}
                <Icon className={cn('h-4 w-4 flex-shrink-0', config.color)} />

                {/* Title & metadata */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-foreground truncate">
                            {assignment.contentTitle}
                        </span>
                        {assignment.contentSubtype && (
                            <Badge variant="outline" className="text-[10px] px-1 flex-shrink-0">
                                {assignment.contentSubtype}
                            </Badge>
                        )}
                    </div>
                    {pageLabel && (
                        <span className="text-[10px] text-yellow-400/70 block mt-0.5">
                            Después de: {pageLabel}
                        </span>
                    )}
                </div>

                {/* Required badge */}
                {assignment.isRequired && (
                    <Badge
                        variant="outline"
                        className="text-[10px] px-1 bg-red-500/10 text-red-400 border-red-500/30 flex-shrink-0"
                    >
                        Requerido
                    </Badge>
                )}

                {/* Actions */}
                <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
                                <MoreHorizontal className="h-3.5 w-3.5" />
                                <span className="sr-only">Actions</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-zinc-950 border-zinc-800">
                            <DropdownMenuItem onClick={() => onEdit(assignment)} className="font-mono text-xs">
                                <Edit3 className="mr-2 h-3.5 w-3.5" />
                                Editar asignación
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-zinc-800" />
                            <DropdownMenuItem
                                onClick={() => onDelete(assignment)}
                                className="font-mono text-xs text-red-400 focus:text-red-400"
                            >
                                <Trash2 className="mr-2 h-3.5 w-3.5" />
                                Eliminar
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    );
}

// ============================================
// PHASE SECTION
// ============================================

interface PhaseSectionProps {
    phase: DisplayPhase;
    assignments: ContentAssignment[];
    contentPages?: ContentPage[];
    onEdit: (assignment: ContentAssignment) => void;
    onDelete: (assignment: ContentAssignment) => void;
    onDragEnd: (event: DragEndEvent, phase: DisplayPhase) => void;
}

function PhaseSection({
    phase,
    assignments,
    contentPages,
    onEdit,
    onDelete,
    onDragEnd,
}: PhaseSectionProps) {
    const [collapsed, setCollapsed] = useState(false);
    const config = PHASE_CONFIG[phase];

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 8 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    const handleDragEnd = useCallback((event: DragEndEvent) => {
        onDragEnd(event, phase);
    }, [onDragEnd, phase]);

    return (
        <div className={cn('rounded-lg border', config.borderColor, config.bgColor)}>
            {/* Phase Header */}
            <button
                className="w-full flex items-center gap-2 px-3 py-2 text-left"
                onClick={() => setCollapsed(!collapsed)}
            >
                {collapsed ? (
                    <ChevronRight className={cn('h-4 w-4', config.color)} />
                ) : (
                    <ChevronDown className={cn('h-4 w-4', config.color)} />
                )}
                <span className={cn('text-xs font-mono font-bold uppercase tracking-wider', config.color)}>
                    {config.label}
                </span>
                <Badge
                    variant="outline"
                    className={cn('text-[10px] px-1 ml-auto', config.borderColor, config.color)}
                >
                    {assignments.length}
                </Badge>
            </button>

            {/* Items */}
            {!collapsed && (
                <div className="px-2 pb-2 space-y-1">
                    {assignments.length === 0 ? (
                        <p className="text-xs text-muted-foreground font-mono px-3 py-2 text-center italic">
                            Sin asignaciones
                        </p>
                    ) : (
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={assignments.map(a => a.id)}
                                strategy={verticalListSortingStrategy}
                            >
                                {assignments.map((assignment) => (
                                    <SortableAssignmentItem
                                        key={assignment.id}
                                        assignment={assignment}
                                        onEdit={onEdit}
                                        onDelete={onDelete}
                                        contentPages={contentPages}
                                    />
                                ))}
                            </SortableContext>
                        </DndContext>
                    )}
                </div>
            )}
        </div>
    );
}

// ============================================
// MAIN COMPONENT
// ============================================

export function AssignedContentList({
    assignments,
    contentPages,
    onAssignmentsChange,
    userId,
    loading = false,
}: AssignedContentListProps) {
    const [editState, setEditState] = useState<EditAssignmentState | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<ContentAssignment | null>(null);
    const [saving, setSaving] = useState(false);

    // Group assignments by phase
    const grouped = useMemo(() => groupAssignmentsByPhase(assignments), [assignments]);

    // ---- Drag & Drop ----

    const handleDragEnd = useCallback(async (event: DragEndEvent, phase: DisplayPhase) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const phaseAssignments = grouped[phase];
        const oldIndex = phaseAssignments.findIndex(a => a.id === active.id);
        const newIndex = phaseAssignments.findIndex(a => a.id === over.id);

        if (oldIndex === -1 || newIndex === -1) return;

        const reordered = arrayMove(phaseAssignments, oldIndex, newIndex);
        const updates = reordered.map((a, idx) => ({
            id: a.id,
            order: idx,
        }));

        try {
            await reorderContentAssignments(updates);
            onAssignmentsChange();
        } catch (error) {
            console.error('Error reordering assignments:', error);
            toast.error('Error al reordenar las asignaciones');
        }
    }, [grouped, onAssignmentsChange]);

    // ---- Edit ----

    const handleEditOpen = useCallback((assignment: ContentAssignment) => {
        setEditState({
            assignment,
            phase: assignment.displayPhase,
            displayAfterPage: assignment.displayAfterPage ?? null,
            isRequired: assignment.isRequired,
        });
    }, []);

    const handleEditSave = useCallback(async () => {
        if (!editState) return;
        setSaving(true);

        try {
            const { assignment, phase, displayAfterPage, isRequired } = editState;

            // If phase changed, use moveAssignmentToPhase
            if (phase !== assignment.displayPhase) {
                await moveAssignmentToPhase(
                    assignment.id,
                    phase,
                    phase === 'during' ? (displayAfterPage ?? undefined) : undefined,
                );
            }

            // Update other fields
            await updateContentAssignment(assignment.id, {
                isRequired,
                displayAfterPage: phase === 'during' ? (displayAfterPage ?? undefined) : undefined,
            });

            toast.success('Asignación actualizada');
            setEditState(null);
            onAssignmentsChange();
        } catch (error) {
            console.error('Error updating assignment:', error);
            toast.error('Error al actualizar la asignación');
        } finally {
            setSaving(false);
        }
    }, [editState, onAssignmentsChange]);

    // ---- Delete ----

    const handleDeleteConfirm = useCallback(async () => {
        if (!deleteTarget) return;
        setSaving(true);

        try {
            await deleteContentAssignment(deleteTarget.id, userId);
            toast.success('Asignación eliminada');
            setDeleteTarget(null);
            onAssignmentsChange();
        } catch (error) {
            console.error('Error deleting assignment:', error);
            toast.error('Error al eliminar la asignación');
        } finally {
            setSaving(false);
        }
    }, [deleteTarget, userId, onAssignmentsChange]);

    // ---- Render ----

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                <span className="ml-2 text-sm text-muted-foreground font-mono">Cargando asignaciones...</span>
            </div>
        );
    }

    const totalCount = assignments.length;

    return (
        <>
            <div className="space-y-2">
                {totalCount === 0 ? (
                    <div className="text-center py-8 border border-dashed border-zinc-800 rounded-lg bg-zinc-900/20">
                        <div className="w-10 h-10 rounded-lg border border-zinc-800 bg-zinc-900 flex items-center justify-center mx-auto mb-3">
                            <FileText className="h-4 w-4 text-zinc-600" />
                        </div>
                        <p className="text-sm text-zinc-500 font-mono">
                            No hay contenido asignado
                        </p>
                        <p className="text-xs text-zinc-600 font-mono mt-1">
                            Usa &quot;Asignar Contenido&quot; para agregar quizzes, drills, recursos y más
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {(['before', 'during', 'after'] as DisplayPhase[]).map((phase) => (
                            <PhaseSection
                                key={phase}
                                phase={phase}
                                assignments={grouped[phase]}
                                contentPages={contentPages}
                                onEdit={handleEditOpen}
                                onDelete={setDeleteTarget}
                                onDragEnd={handleDragEnd}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Edit Dialog */}
            <Dialog open={!!editState} onOpenChange={(open) => !open && setEditState(null)}>
                <DialogContent className="bg-zinc-950 border-zinc-800 font-mono sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-[#00f3ff] font-mono text-sm">
                            Editar Asignación
                        </DialogTitle>
                        <DialogDescription className="text-zinc-500 font-mono text-xs">
                            {editState?.assignment.contentTitle}
                        </DialogDescription>
                    </DialogHeader>

                    {editState && (
                        <div className="space-y-4 py-2">
                            {/* Phase */}
                            <div className="space-y-2">
                                <Label className="text-xs text-zinc-400 font-mono">
                                    Fase de visualización
                                </Label>
                                <Select
                                    value={editState.phase}
                                    onValueChange={(value: DisplayPhase) =>
                                        setEditState(prev => prev ? {
                                            ...prev,
                                            phase: value,
                                            displayAfterPage: value === 'during' ? prev.displayAfterPage : null,
                                        } : null)
                                    }
                                >
                                    <SelectTrigger className="bg-zinc-900 border-zinc-800 font-mono text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-zinc-900 border-zinc-800">
                                        {Object.entries(PHASE_CONFIG).map(([key, cfg]) => (
                                            <SelectItem key={key} value={key} className="font-mono text-xs">
                                                <span className={cfg.color}>{cfg.label}</span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Page selection (during phase only) */}
                            {editState.phase === 'during' && contentPages && contentPages.length > 0 && (
                                <div className="space-y-2">
                                    <Label className="text-xs text-zinc-400 font-mono">
                                        Mostrar después de página
                                    </Label>
                                    <Select
                                        value={editState.displayAfterPage?.toString() ?? ''}
                                        onValueChange={(value) =>
                                            setEditState(prev => prev ? {
                                                ...prev,
                                                displayAfterPage: value ? parseInt(value) : null,
                                            } : null)
                                        }
                                    >
                                        <SelectTrigger className="bg-zinc-900 border-zinc-800 font-mono text-xs">
                                            <SelectValue placeholder="Seleccionar página..." />
                                        </SelectTrigger>
                                        <SelectContent className="bg-zinc-900 border-zinc-800">
                                            {contentPages
                                                .sort((a, b) => a.order - b.order)
                                                .map((page) => (
                                                    <SelectItem
                                                        key={page.id}
                                                        value={page.order.toString()}
                                                        className="font-mono text-xs"
                                                    >
                                                        Pág. {page.order + 1}: {page.label || 'Sin título'}
                                                    </SelectItem>
                                                ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}

                            {/* Required */}
                            <div className="flex items-center gap-2.5 px-1">
                                <Checkbox
                                    id="edit-required"
                                    checked={editState.isRequired}
                                    onCheckedChange={(checked) =>
                                        setEditState(prev => prev ? {
                                            ...prev,
                                            isRequired: checked === true,
                                        } : null)
                                    }
                                />
                                <Label htmlFor="edit-required" className="text-xs font-mono text-zinc-300 cursor-pointer">
                                    Contenido requerido
                                </Label>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setEditState(null)}
                            className="font-mono text-xs"
                            disabled={saving}
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleEditSave}
                            className="bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41]/30 hover:bg-[#00ff41]/30 font-mono text-xs"
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                                    Guardando...
                                </>
                            ) : (
                                'Guardar Cambios'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <AlertDialogContent className="bg-zinc-950 border-zinc-800 font-mono">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-foreground font-mono">
                            Eliminar Asignación
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-muted-foreground font-mono text-sm">
                            ¿Estás seguro de que deseas eliminar la asignación de{' '}
                            <span className="text-foreground font-bold">{deleteTarget?.contentTitle}</span>?
                            <br />
                            El contenido original no será eliminado, solo su asignación a esta ubicación.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="font-mono text-sm" disabled={saving}>
                            Cancelar
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteConfirm}
                            className="bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 font-mono text-sm"
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                                    Eliminando...
                                </>
                            ) : (
                                'Eliminar'
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
