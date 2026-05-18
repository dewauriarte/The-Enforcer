'use client';

import { useState, useCallback, useMemo, memo, useRef, useEffect } from 'react';
import { nanoid } from 'nanoid';
import {
    DndContext,
    closestCenter,
    DragEndEvent,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    horizontalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
    Plus,
    Trash2,
    GripVertical,
    FileText,
    Clock,
    ChevronLeft,
    ChevronRight,
    Eye,
    Edit3,
    Copy,
    Loader2,
    LinkIcon,
    HelpCircle,
    Zap,
    Globe,
    Image as ImageIcon,
    Mic,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
import { MarkdownEditor } from '@/components/ui/markdown-editor';
import { HtmlContentRenderer } from '@/components/ui/html-content-renderer';
import { cn } from '@/lib/utils';
import type { ContentPage } from '@/types';
import type { ContentAssignment } from '@/types';
import { toast } from 'sonner';

// ============================================
// SORTABLE TAB COMPONENT (Memoized)
// ============================================

interface SortableTabProps {
    page: ContentPage;
    isActive: boolean;
    isPreview: boolean;
    assignmentCount: number;
    onSelect: () => void;
    onTogglePreview: () => void;
}

const SortableTab = memo(function SortableTab({ 
    page, 
    isActive, 
    isPreview,
    assignmentCount,
    onSelect,
    onTogglePreview,
}: SortableTabProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: page.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={cn(
                'flex items-center gap-1 px-3 py-2 rounded-t-lg border-b-2 transition-colors',
                isActive
                    ? 'bg-zinc-800 border-[#00f3ff] text-[#00f3ff]'
                    : 'bg-zinc-900 border-transparent text-zinc-400 hover:text-zinc-300 hover:bg-zinc-800/50 cursor-pointer'
            )}
            onClick={!isActive ? onSelect : undefined}
        >
            <button
                className="cursor-grab hover:text-[#00f3ff] p-0.5"
                {...attributes}
                {...listeners}
            >
                <GripVertical className="h-3 w-3" />
            </button>
            <span className="text-xs font-mono truncate max-w-[80px]">
                {page.label}
            </span>
            {assignmentCount > 0 && (
                <span className="flex items-center gap-0.5 text-[10px] text-yellow-400" title={`${assignmentCount} asignación(es) después de esta página`}>
                    <LinkIcon className="h-2.5 w-2.5" />
                    {assignmentCount}
                </span>
            )}
            {/* Per-page preview toggle - only show on active tab */}
            {isActive && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onTogglePreview();
                    }}
                    className={cn(
                        "ml-1 p-0.5 rounded hover:bg-zinc-700 transition-colors",
                        isPreview ? "text-[#00ff41]" : "text-zinc-500"
                    )}
                    title={isPreview ? "Switch to Edit" : "Switch to Preview"}
                >
                    {isPreview ? <Eye className="h-3 w-3" /> : <Edit3 className="h-3 w-3" />}
                </button>
            )}
        </div>
    );
});

// ============================================
// LAZY EDITOR WRAPPER (Only renders when active)
// ============================================

interface LazyEditorProps {
    content: string;
    onChange: (content: string) => void;
    isPreview: boolean;
}

const LazyEditor = memo(function LazyEditor({ content, onChange, isPreview }: LazyEditorProps) {
    const [isLoading, setIsLoading] = useState(true);

    // Simulate brief loading for smooth transition
    useState(() => {
        const timer = setTimeout(() => setIsLoading(false), 50);
        return () => clearTimeout(timer);
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-6 w-6 text-[#00f3ff] animate-spin" />
            </div>
        );
    }

    if (isPreview) {
        return (
            <div className="min-h-[400px] bg-zinc-950/50 rounded-lg p-4 border border-zinc-800">
                {content ? (
                    <HtmlContentRenderer content={content} />
                ) : (
                    <p className="text-zinc-500 text-sm italic">No content yet. Switch to edit mode to add content.</p>
                )}
            </div>
        );
    }

    return (
        <MarkdownEditor
            value={content}
            onChange={onChange}
            placeholder="Write the content for this page..."
            minHeight="400px"
        />
    );
});

// ============================================
// MAIN PAGE EDITOR COMPONENT
// ============================================

// ============================================
// CONTENT TYPE ICONS FOR INLINE ASSIGNMENTS
// ============================================

const CONTENT_ICON_MAP: Record<string, { icon: typeof HelpCircle; color: string }> = {
    quiz: { icon: HelpCircle, color: 'text-purple-400' },
    drill: { icon: Zap, color: 'text-orange-400' },
    resource: { icon: Globe, color: 'text-blue-400' },
    media: { icon: ImageIcon, color: 'text-pink-400' },
    perform_task: { icon: Mic, color: 'text-cyan-400' },
};

const PHASE_STYLE: Record<string, { label: string; dotColor: string; borderColor: string; bgColor: string }> = {
    before: { label: 'Antes del contenido', dotColor: 'bg-emerald-500', borderColor: 'border-zinc-700', bgColor: 'bg-zinc-900/60' },
    during: { label: 'Después de esta página', dotColor: 'bg-amber-500', borderColor: 'border-zinc-700', bgColor: 'bg-zinc-900/60' },
    after: { label: 'Después de todo el contenido', dotColor: 'bg-rose-500', borderColor: 'border-zinc-700', bgColor: 'bg-zinc-900/60' },
};

// ============================================
// INLINE ASSIGNMENT STRIP
// ============================================

interface InlineAssignmentStripProps {
    phase: string;
    assignments: ContentAssignment[];
    onAdd: () => void;
    pageLabel?: string;
}

function InlineAssignmentStrip({ phase, assignments, onAdd, pageLabel }: InlineAssignmentStripProps) {
    const style = PHASE_STYLE[phase] || PHASE_STYLE.during;
    const label = phase === 'during' && pageLabel
        ? `Después de ${pageLabel}`
        : style.label;

    return (
        <div className={cn(
            'flex flex-wrap items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-2 rounded-md border font-mono text-xs transition-all',
            style.borderColor, style.bgColor,
            'hover:brightness-110'
        )}>
            <div className={cn('w-2 h-2 rounded-full flex-shrink-0', style.dotColor)} />
            <span className="text-zinc-400 text-[11px] sm:text-xs">{label}</span>

            {/* Assigned items */}
            {assignments.length > 0 && (
                <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto w-full sm:w-auto sm:flex-1">
                    {assignments.map((a) => {
                        const cfg = CONTENT_ICON_MAP[a.contentType] || CONTENT_ICON_MAP.quiz;
                        const Icon = cfg.icon;
                        return (
                            <span
                                key={a.id}
                                className={cn(
                                    'inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-black/30 flex-shrink-0',
                                    'border-white/10 text-zinc-300'
                                )}
                                title={`${a.contentTitle} (${a.contentSubtype})`}
                            >
                                <Icon className={cn('h-3 w-3', cfg.color)} />
                                <span className="truncate max-w-[80px] sm:max-w-[120px]">{a.contentTitle}</span>
                                {a.isRequired && (
                                    <span className="text-red-400 text-[9px]">*</span>
                                )}
                            </span>
                        );
                    })}
                </div>
            )}

            {assignments.length === 0 && (
                <span className="text-zinc-600 italic flex-1 text-[11px] sm:text-xs">Sin asignaciones</span>
            )}

            <button
                onClick={onAdd}
                className={cn(
                    'flex items-center gap-1 px-2 py-0.5 rounded border flex-shrink-0 transition-colors ml-auto',
                    'border-[#00ff41]/30 text-[#00ff41] hover:bg-[#00ff41]/10'
                )}
            >
                <Plus className="h-3 w-3" />
                Asignar
            </button>
        </div>
    );
}

// ============================================
// PROPS
// ============================================

interface PageEditorProps {
    pages: ContentPage[];
    onChange: (pages: ContentPage[]) => void;
    assignments?: ContentAssignment[];
    onAssignContent?: (phase: 'before' | 'during' | 'after', afterPageOrder?: number) => void;
    className?: string;
}

/**
 * PageEditor - Admin component for creating/editing paginated content
 * 
 * OPTIMIZATIONS:
 * - Preview mode is per-page, not global
 * - Only active page renders the TipTap editor
 * - Memoized components to prevent unnecessary re-renders
 * - Lazy loading for editor transitions
 */
export function PageEditor({
    pages,
    onChange,
    assignments = [],
    onAssignContent,
    className,
}: PageEditorProps) {
    const [activePageId, setActivePageId] = useState<string>(pages[0]?.id || '');
    // Per-page preview state: Map<pageId, isPreview>
    const [previewStates, setPreviewStates] = useState<Record<string, boolean>>({});
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [pageToDelete, setPageToDelete] = useState<string | null>(null);
    const [editLabelDialogOpen, setEditLabelDialogOpen] = useState(false);
    const [editingPage, setEditingPage] = useState<ContentPage | null>(null);
    const [editLabel, setEditLabel] = useState('');
    const [editMinutes, setEditMinutes] = useState<number | undefined>();

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

    // PERF: Track pages in a ref so handleContentChange doesn't need `pages` as dependency
    const pagesRef = useRef(pages);

    // PERF: Debounce ref for content change propagation to parent
    const contentDebounceRef = useRef<NodeJS.Timeout | null>(null);
    const onChangeRef = useRef(onChange);

    // Cleanup debounce on unmount
    useEffect(() => {
        return () => {
            if (contentDebounceRef.current) clearTimeout(contentDebounceRef.current);
        };
    }, []);

    useEffect(() => {
        pagesRef.current = pages;
    }, [pages]);

    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    const activePage = useMemo(() => 
        pages.find(p => p.id === activePageId), 
        [pages, activePageId]
    );
    
    const activePageIndex = useMemo(() => 
        pages.findIndex(p => p.id === activePageId), 
        [pages, activePageId]
    );

    // Get preview state for active page (default to true = preview mode to save resources)
    const isActivePagePreview = previewStates[activePageId] ?? true;

    // Toggle preview for a specific page
    const togglePreview = useCallback((pageId: string) => {
        setPreviewStates(prev => ({
            ...prev,
            [pageId]: !prev[pageId]
        }));
    }, []);

    // Add a new page
    const handleAddPage = useCallback(() => {
        const newPage: ContentPage = {
            id: nanoid(),
            label: `Page ${pages.length + 1}`,
            content: '',
            order: pages.length,
        };
        
        const updatedPages = [...pages, newPage];
        onChange(updatedPages);
        setActivePageId(newPage.id);
        // New pages start in edit mode
        setPreviewStates(prev => ({ ...prev, [newPage.id]: false }));
        
        toast.success('Page added');
    }, [pages, onChange]);

    // Remove a page
    const handleRemovePage = useCallback((pageId: string) => {
        if (pages.length <= 1) {
            toast.error('Cannot delete the last page');
            return;
        }

        const pageIndex = pages.findIndex(p => p.id === pageId);
        const updatedPages = pages
            .filter(p => p.id !== pageId)
            .map((p, idx) => ({ ...p, order: idx }));
        
        onChange(updatedPages);

        // Clean up preview state
        setPreviewStates(prev => {
            const next = { ...prev };
            delete next[pageId];
            return next;
        });

        // Select adjacent page
        if (activePageId === pageId) {
            const newIndex = Math.min(pageIndex, updatedPages.length - 1);
            setActivePageId(updatedPages[newIndex].id);
        }

        setDeleteDialogOpen(false);
        setPageToDelete(null);
        toast.success('Page deleted');
    }, [pages, activePageId, onChange]);

    // Duplicate a page
    const handleDuplicatePage = useCallback((pageId: string) => {
        const sourcePage = pages.find(p => p.id === pageId);
        if (!sourcePage) return;

        const newPage: ContentPage = {
            id: nanoid(),
            label: `${sourcePage.label} (Copy)`,
            content: sourcePage.content,
            order: pages.length,
            estimatedMinutes: sourcePage.estimatedMinutes,
        };

        const updatedPages = [...pages, newPage];
        onChange(updatedPages);
        setActivePageId(newPage.id);
        // Duplicated pages start in edit mode
        setPreviewStates(prev => ({ ...prev, [newPage.id]: false }));
        
        toast.success('Page duplicated');
    }, [pages, onChange]);

    // PERF: Content change handler uses refs to avoid recreating on every pages/onChange change
    // This prevents the TipTap editor from losing focus due to callback identity changes
    const handleContentChange = useCallback((content: string) => {
        // Update the ref immediately for local state consistency
        const currentPages = pagesRef.current;
        const updatedPages = currentPages.map(p =>
            p.id === activePageId ? { ...p, content } : p
        );
        pagesRef.current = updatedPages;

        // Debounce the propagation to parent to prevent cascading re-renders
        if (contentDebounceRef.current) {
            clearTimeout(contentDebounceRef.current);
        }
        contentDebounceRef.current = setTimeout(() => {
            onChangeRef.current(pagesRef.current);
        }, 500); // 500ms debounce before parent re-render
    }, [activePageId]); // Only depends on activePageId, not pages or onChange

    // Update page label and estimated minutes
    const handleUpdatePageMeta = useCallback(() => {
        if (!editingPage) return;

        const updatedPages = pages.map(p =>
            p.id === editingPage.id
                ? { ...p, label: editLabel || `Page ${pages.indexOf(p) + 1}`, estimatedMinutes: editMinutes }
                : p
        );
        onChange(updatedPages);
        setEditLabelDialogOpen(false);
        setEditingPage(null);
        toast.success('Page updated');
    }, [pages, editingPage, editLabel, editMinutes, onChange]);

    // Handle drag end for reordering
    const handleDragEnd = useCallback((event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = pages.findIndex(p => p.id === active.id);
        const newIndex = pages.findIndex(p => p.id === over.id);

        if (oldIndex !== -1 && newIndex !== -1) {
            const reorderedPages = arrayMove(pages, oldIndex, newIndex)
                .map((p, idx) => ({ ...p, order: idx }));
            onChange(reorderedPages);
        }
    }, [pages, onChange]);

    // Navigate to previous page
    const handlePrevPage = useCallback(() => {
        if (activePageIndex > 0) {
            setActivePageId(pages[activePageIndex - 1].id);
        }
    }, [activePageIndex, pages]);

    // Navigate to next page
    const handleNextPage = useCallback(() => {
        if (activePageIndex < pages.length - 1) {
            setActivePageId(pages[activePageIndex + 1].id);
        }
    }, [activePageIndex, pages]);

    // Open edit dialog
    const openEditDialog = useCallback((page: ContentPage) => {
        setEditingPage(page);
        setEditLabel(page.label);
        setEditMinutes(page.estimatedMinutes);
        setEditLabelDialogOpen(true);
    }, []);

    // Calculate total estimated time
    const totalEstimatedMinutes = useMemo(() => 
        pages.reduce((sum, p) => sum + (p.estimatedMinutes || 0), 0),
        [pages]
    );

    // Group assignments by phase and page
    const assignmentGroups = useMemo(() => {
        const before: ContentAssignment[] = [];
        const after: ContentAssignment[] = [];
        const perPage: Record<string, ContentAssignment[]> = {};
        const counts: Record<string, number> = {};

        for (const a of assignments) {
            if (a.displayPhase === 'before') {
                before.push(a);
            } else if (a.displayPhase === 'after') {
                after.push(a);
            } else if (a.displayPhase === 'during' && a.displayAfterPage != null) {
                const page = pages.find(p => p.order === a.displayAfterPage);
                if (page) {
                    if (!perPage[page.id]) perPage[page.id] = [];
                    perPage[page.id].push(a);
                    counts[page.id] = (counts[page.id] || 0) + 1;
                }
            }
        }
        return { before, after, perPage, counts, beforeCount: before.length, afterCount: after.length };
    }, [assignments, pages]);

    // Alias for backward compat
    const assignmentCounts = assignmentGroups;

    return (
        <div className={cn('space-y-4', className)}>
            {/* Header with page count and actions */}
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-[#00f3ff]" />
                        <span className="text-sm font-mono text-zinc-400">
                            {pages.length} {pages.length === 1 ? 'page' : 'pages'}
                        </span>
                    </div>
                    {totalEstimatedMinutes > 0 && (
                        <div className="flex items-center gap-1 text-xs text-zinc-500">
                            <Clock className="h-3 w-3" />
                            <span>~{totalEstimatedMinutes} min total</span>
                        </div>
                    )}
                </div>
                <Button
                    onClick={handleAddPage}
                    size="sm"
                    className="bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41]/30 hover:bg-[#00ff41]/30"
                >
                    <Plus className="h-3 w-3 mr-1" />
                    Add Page
                </Button>
            </div>

            {/* Tabs for pages (with drag & drop) */}
            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <div className="flex items-center gap-1 border-b border-zinc-800 overflow-x-auto pb-0">
                    <SortableContext
                        items={pages.map(p => p.id)}
                        strategy={horizontalListSortingStrategy}
                    >
                        {pages.map((page) => (
                            <SortableTab
                                key={page.id}
                                page={page}
                                isActive={page.id === activePageId}
                                isPreview={previewStates[page.id] ?? false}
                                assignmentCount={assignmentCounts.counts[page.id] || 0}
                                onSelect={() => setActivePageId(page.id)}
                                onTogglePreview={() => togglePreview(page.id)}
                            />
                        ))}
                    </SortableContext>
                </div>
            </DndContext>



            {/* Active page content */}
            {activePage && (
                <Card className="bg-zinc-900/50 border-zinc-800">
                    <CardHeader className="py-3 px-3 sm:px-4 border-b border-zinc-800">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            {/* Top row: Navigation + Page label */}
                            <div className="flex items-center gap-2 min-w-0">
                                <div className="flex items-center gap-0.5 shrink-0">
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        onClick={handlePrevPage}
                                        disabled={activePageIndex === 0}
                                        className="h-7 w-7"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <span className="text-xs font-mono text-zinc-500 tabular-nums">
                                        {activePageIndex + 1}/{pages.length}
                                    </span>
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        onClick={handleNextPage}
                                        disabled={activePageIndex === pages.length - 1}
                                        className="h-7 w-7"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>

                                <Badge variant="outline" className="font-mono text-xs truncate max-w-[100px] sm:max-w-[150px]">
                                    {activePage.label}
                                </Badge>
                                <Badge 
                                    variant={isActivePagePreview ? "default" : "outline"} 
                                    className={cn(
                                        "font-mono text-xs shrink-0",
                                        isActivePagePreview 
                                            ? "bg-[#00ff41]/20 text-[#00ff41] border-[#00ff41]/30" 
                                            : "text-zinc-400"
                                    )}
                                >
                                    {isActivePagePreview ? "Preview" : "Editing"}
                                </Badge>
                            </div>

                            {/* Bottom row: Action buttons */}
                            <div className="flex items-center gap-1 shrink-0">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => togglePreview(activePageId)}
                                    className="h-7 px-2 font-mono text-xs"
                                >
                                    {isActivePagePreview ? (
                                        <>
                                            <Edit3 className="h-3 w-3 sm:mr-1" />
                                            <span className="hidden sm:inline">Edit</span>
                                        </>
                                    ) : (
                                        <>
                                            <Eye className="h-3 w-3 sm:mr-1" />
                                            <span className="hidden sm:inline">Preview</span>
                                        </>
                                    )}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    onClick={() => openEditDialog(activePage)}
                                    title="Edit page settings"
                                    className="h-7 w-7"
                                >
                                    <Edit3 className="h-3 w-3" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    onClick={() => handleDuplicatePage(activePage.id)}
                                    title="Duplicate page"
                                    className="h-7 w-7"
                                >
                                    <Copy className="h-3 w-3" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    onClick={() => {
                                        setPageToDelete(activePage.id);
                                        setDeleteDialogOpen(true);
                                    }}
                                    disabled={pages.length <= 1}
                                    title="Delete page"
                                    className="h-7 w-7 text-red-500 hover:text-red-400 hover:bg-red-500/10"
                                >
                                    <Trash2 className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="p-2 sm:p-4">
                        {/* PERF: No key= prop — avoids destroying/recreating TipTap's 27 extensions.
                             Content is swapped via the content prop and RichTextEditor's internal sync effect */}
                        <LazyEditor
                            content={activePage.content}
                            onChange={handleContentChange}
                            isPreview={isActivePagePreview}
                        />
                    </CardContent>
                </Card>
            )}

            {/* DURING strip - shown after current page */}
            {activePage && onAssignContent && (
                <InlineAssignmentStrip
                    phase="during"
                    assignments={assignmentGroups.perPage[activePageId] || []}
                    onAdd={() => onAssignContent('during', activePage.order)}
                    pageLabel={activePage.label}
                />
            )}



            {/* Empty state */}
            {pages.length === 0 && (
                <Card className="bg-zinc-900/50 border-zinc-800 border-dashed">
                    <CardContent className="py-12 text-center">
                        <FileText className="h-10 w-10 text-zinc-700 mx-auto mb-4" />
                        <p className="text-zinc-500 text-sm mb-4">
                            No pages yet. Add your first page to get started.
                        </p>
                        <Button
                            onClick={handleAddPage}
                            className="bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41]/30 hover:bg-[#00ff41]/30"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Add First Page
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Delete confirmation dialog */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent className="bg-zinc-900 border-zinc-800">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Page?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete this page and its content.
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="font-mono text-xs">
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => pageToDelete && handleRemovePage(pageToDelete)}
                            className="bg-red-500 hover:bg-red-600 font-mono text-xs"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Edit page dialog */}
            <Dialog open={editLabelDialogOpen} onOpenChange={setEditLabelDialogOpen}>
                <DialogContent className="bg-zinc-900 border-zinc-800 max-w-md">
                    <DialogHeader>
                        <DialogTitle className="font-mono">Edit Page Settings</DialogTitle>
                        <DialogDescription>
                            Update the page label and estimated reading time.
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="page-label" className="font-mono text-xs">
                                Page Label
                            </Label>
                            <Input
                                id="page-label"
                                value={editLabel}
                                onChange={(e) => setEditLabel(e.target.value)}
                                placeholder="e.g., Introduction, Vocabulary, Practice"
                                className="font-mono text-sm"
                            />
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="page-minutes" className="font-mono text-xs">
                                Estimated Reading Time (minutes)
                            </Label>
                            <Input
                                id="page-minutes"
                                type="number"
                                min={1}
                                max={60}
                                value={editMinutes || ''}
                                onChange={(e) => setEditMinutes(e.target.value ? parseInt(e.target.value) : undefined)}
                                placeholder="e.g., 5"
                                className="font-mono text-sm w-32"
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setEditLabelDialogOpen(false)}
                            className="font-mono text-xs"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdatePageMeta}
                            className="bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff]/30 hover:bg-[#00f3ff]/30 font-mono text-xs"
                        >
                            Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
