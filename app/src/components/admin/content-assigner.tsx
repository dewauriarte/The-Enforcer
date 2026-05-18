'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Search,
    Filter,
    HelpCircle,
    Zap,
    Globe,
    Image as ImageIcon,
    Mic,
    Plus,
    Check,
    Loader2,
    X,
    ChevronRight,
    Settings2,
    Gamepad2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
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
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useAuth } from '@/lib/firebase/auth';
import {
    getQuizzes,
    getDrills,
    getResources,
    getMediaAssets,
    getPerformTasks,
    getMinigameItems,
} from '@/lib/firebase/admin';
import {
    createContentAssignment,
    isContentAssigned,
} from '@/lib/firebase/assignments';
import type {
    Quiz,
    Drill,
    ResourceItem,
    MediaAsset,
    PerformTask,
    AssignableContentType,
    DisplayPhase,
    AssignmentLevel,
    CreateContentAssignmentInput,
    ContentPage,
} from '@/types';

// ============================================
// TYPES
// ============================================

interface ContentAssignerProps {
    // Target location
    assignedTo: AssignmentLevel;
    volumeId: string;
    chapterId?: string;
    lessonId?: string;
    courseId?: string;
    
    // Content pages (for "during" phase page selection)
    contentPages?: ContentPage[];
    
    // Callback when assignment is created
    onAssignmentCreated?: () => void;
    
    // Control dialog visibility
    open: boolean;
    onOpenChange: (open: boolean) => void;
    
    // Pre-select phase/page when opening from inline strips
    initialPhase?: DisplayPhase;
    initialDisplayAfterPage?: number;
}

type ContentItem = {
    id: string;
    title: string;
    type: AssignableContentType;
    subtype: string;
    description?: string;
    difficulty?: number;
    tags?: string[];
};

type SelectedItemWithConfig = {
    item: ContentItem;
    displayPhase: DisplayPhase;
    displayAfterPage: number;
    isRequired: boolean;
};

// ============================================
// CONTENT TYPE CONFIG
// ============================================

const CONTENT_TYPE_CONFIG: Record<AssignableContentType, {
    label: string;
    icon: any;
    color: string;
    bgColor: string;
}> = {
    quiz: { label: 'Quizzes', icon: HelpCircle, color: 'text-purple-400', bgColor: 'bg-purple-600 border-purple-600 text-white' },
    drill: { label: 'Drills', icon: Zap, color: 'text-orange-400', bgColor: 'bg-orange-600 border-orange-600 text-white' },
    resource: { label: 'Recursos', icon: Globe, color: 'text-blue-400', bgColor: 'bg-blue-600 border-blue-600 text-white' },
    media: { label: 'Media', icon: ImageIcon, color: 'text-pink-400', bgColor: 'bg-pink-600 border-pink-600 text-white' },
    perform_task: { label: 'Perform Tasks', icon: Mic, color: 'text-cyan-400', bgColor: 'bg-cyan-500 border-cyan-500 text-black' },
    minigame: { label: 'Minigames', icon: Gamepad2, color: 'text-emerald-400', bgColor: 'bg-emerald-600 border-emerald-600 text-white' },
};

const DISPLAY_PHASE_CONFIG: Record<DisplayPhase, {
    label: string;
    shortLabel: string;
    description: string;
    color: string;
    dotColor: string;
}> = {
    before: {
        label: 'Antes del contenido',
        shortLabel: 'Antes',
        description: 'Se muestra antes de las páginas',
        color: 'bg-green-600 text-black border-green-600',
        dotColor: 'bg-green-400',
    },
    during: {
        label: 'Durante el contenido',
        shortLabel: 'Durante',
        description: 'Se intercala entre páginas',
        color: 'bg-yellow-500 text-black border-yellow-500',
        dotColor: 'bg-yellow-400',
    },
    after: {
        label: 'Después del contenido',
        shortLabel: 'Después',
        description: 'Se muestra al final',
        color: 'bg-red-600 text-black border-red-600',
        dotColor: 'bg-red-400',
    },
};

// ============================================
// MAIN COMPONENT
// ============================================

export function ContentAssigner({
    assignedTo,
    volumeId,
    chapterId,
    lessonId,
    courseId,
    contentPages = [],
    onAssignmentCreated,
    open,
    onOpenChange,
    initialPhase,
    initialDisplayAfterPage,
}: ContentAssignerProps) {
    const { appUser } = useAuth();
    
    // State
    const [loading, setLoading] = useState(false);
    const [assigning, setAssigning] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState<AssignableContentType>('quiz');
    
    // Content data
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [drills, setDrills] = useState<Drill[]>([]);
    const [resources, setResources] = useState<ResourceItem[]>([]);
    const [media, setMedia] = useState<MediaAsset[]>([]);
    const [performTasks, setPerformTasks] = useState<PerformTask[]>([]);
    const [minigames, setMinigames] = useState<any[]>([]);
    
    // Per-item configs
    const [selectedItems, setSelectedItems] = useState<SelectedItemWithConfig[]>([]);
    const [focusedItemId, setFocusedItemId] = useState<string | null>(null);
    
    // Already assigned IDs (to show checkmarks)
    const [assignedIds, setAssignedIds] = useState<Set<string>>(new Set());
    
    // Load content on mount
    useEffect(() => {
        if (open) {
            loadContent();
        }
    }, [open, volumeId]);
    
    const loadContent = useCallback(async () => {
        setLoading(true);
        try {
            // Build scope-aware filters based on assignedTo level
            const scopeFilter: { volumeId?: string; chapterId?: string; lessonId?: string } = {};
            if (assignedTo === 'lesson' && lessonId) {
                scopeFilter.lessonId = lessonId;
            } else if (assignedTo === 'chapter' && chapterId) {
                scopeFilter.chapterId = chapterId;
            } else {
                scopeFilter.volumeId = volumeId;
            }
            
            // Load all content types in parallel using scoped filters
            const [q, d, r, m, p, mg] = await Promise.all([
                getQuizzes(scopeFilter),
                getDrills(scopeFilter),
                getResources(scopeFilter),
                getMediaAssets(scopeFilter),
                getPerformTasks(scopeFilter),
                getMinigameItems({ courseId, status: 'published', includeDeleted: false }),
            ]);
            
            setQuizzes(q);
            setDrills(d);
            setResources(r);
            setMedia(m);
            setPerformTasks(p);
            setMinigames(mg);
        } catch (error) {
            console.error('Error loading content:', error);
            toast.error('Error al cargar contenido');
        } finally {
            setLoading(false);
        }
    }, [volumeId]);
    
    // Convert to unified content items
    const contentItems = useMemo((): ContentItem[] => {
        switch (selectedType) {
            case 'quiz':
                return quizzes.map(q => ({
                    id: q.id,
                    title: q.title,
                    type: 'quiz' as const,
                    subtype: q.type,
                    description: q.description,
                    difficulty: q.questions?.[0]?.difficulty,
                }));
            case 'drill':
                return drills.map(d => ({
                    id: d.id,
                    title: d.title,
                    type: 'drill' as const,
                    subtype: d.type,
                    description: d.instructions,
                    difficulty: d.difficulty,
                }));
            case 'resource':
                return resources.map(r => ({
                    id: r.id,
                    title: r.title,
                    type: 'resource' as const,
                    subtype: r.type,
                    description: r.description,
                    tags: r.tags,
                }));
            case 'media':
                return media.map(m => ({
                    id: m.id,
                    title: m.name,
                    type: 'media' as const,
                    subtype: m.type,
                    description: m.description || undefined,
                    tags: m.tags,
                }));
            case 'perform_task':
                return performTasks.map(p => ({
                    id: p.id,
                    title: p.title,
                    type: 'perform_task' as const,
                    subtype: p.type,
                    description: p.prompt,
                    difficulty: p.difficulty,
                }));
            case 'minigame':
                return minigames.map((mg: any) => {
                    let title = mg.id;
                    let desc = '';
                    if (mg.game === 'speed_pairs') {
                        title = `${mg.word1} / ${mg.word2}`;
                        desc = `(${mg.sound1} vs ${mg.sound2})`;
                    } else if (mg.game === 'fill_gap') {
                        title = mg.sentence;
                        desc = mg.correctAnswer;
                    } else if (mg.game === 'roleplay') {
                        title = mg.title;
                        desc = mg.description;
                    }
                    
                    return {
                        id: mg.id,
                        title,
                        type: 'minigame' as const,
                        subtype: mg.game || 'unknown',
                        description: desc,
                    };
                });
            default:
                return [];
        }
    }, [selectedType, quizzes, drills, resources, media, performTasks, minigames]);
    
    // Filter by search query
    const filteredItems = useMemo(() => {
        if (!searchQuery.trim()) return contentItems;
        
        const query = searchQuery.toLowerCase();
        return contentItems.filter(item =>
            item.title.toLowerCase().includes(query) ||
            item.subtype.toLowerCase().includes(query) ||
            item.description?.toLowerCase().includes(query) ||
            item.tags?.some(t => t.toLowerCase().includes(query))
        );
    }, [contentItems, searchQuery]);
    
    // Handle item selection toggle — each item gets its own config
    const handleToggleItem = useCallback((item: ContentItem) => {
        setSelectedItems(prev => {
            const exists = prev.some(s => s.item.id === item.id);
            if (exists) {
                // If removing the focused item, clear focus
                if (focusedItemId === item.id) setFocusedItemId(null);
                return prev.filter(s => s.item.id !== item.id);
            }
            // Auto-focus newly added
            setFocusedItemId(item.id);
            return [...prev, {
                item,
                displayPhase: initialPhase || 'after',
                displayAfterPage: initialDisplayAfterPage ?? 0,
                isRequired: false,
            }];
        });
    }, [initialPhase, initialDisplayAfterPage, focusedItemId]);
    
    // Update a specific selected item's config
    const updateItemConfig = useCallback((itemId: string, updates: Partial<Omit<SelectedItemWithConfig, 'item'>>) => {
        setSelectedItems(prev => prev.map(s =>
            s.item.id === itemId ? { ...s, ...updates } : s
        ));
    }, []);
    
    // Handle multi-assignment creation — each item uses its own config
    const handleAssign = useCallback(async () => {
        if (selectedItems.length === 0 || !appUser) return;
        
        setAssigning(true);
        let assignedCount = 0;
        
        try {
            await Promise.all(selectedItems.map(async ({ item, displayPhase, displayAfterPage, isRequired }) => {
                const alreadyAssigned = await isContentAssigned(
                    item.type,
                    item.id,
                    volumeId,
                    chapterId,
                    lessonId
                );
                
                if (alreadyAssigned) return;
                
                const input: CreateContentAssignmentInput = {
                    contentType: item.type,
                    contentId: item.id,
                    contentTitle: item.title,
                    contentSubtype: item.subtype,
                    
                    assignedTo,
                    volumeId,
                    chapterId,
                    lessonId,
                    courseId,
                    
                    displayPhase,
                    displayAfterPage: displayPhase === 'during' ? displayAfterPage : undefined,
                    
                    isRequired,
                };
                
                await createContentAssignment(input, appUser.id);
                
                setAssignedIds(prev => {
                    const next = new Set(prev);
                    next.add(item.id);
                    return next;
                });
                
                assignedCount++;
            }));
            
            if (assignedCount > 0) {
                toast.success(`${assignedCount} ${assignedCount === 1 ? 'elemento asignado' : 'elementos asignados'} correctamente`);
            } else {
                toast.info('Los elementos seleccionados ya estaban asignados');
            }
            
            setSelectedItems([]);
            onAssignmentCreated?.();
        } catch (error) {
            console.error('Error creating assignment:', error);
            toast.error('Error al asignar contenido');
        } finally {
            setAssigning(false);
        }
    }, [
        selectedItems,
        appUser,
        assignedTo,
        volumeId,
        chapterId,
        lessonId,
        courseId,
        onAssignmentCreated,
    ]);
    
    const config = CONTENT_TYPE_CONFIG[selectedType];
    const Icon = config.icon;
    
    // Content type counts
    const counts: Record<AssignableContentType, number> = {
        quiz: quizzes.length,
        drill: drills.length,
        resource: resources.length,
        media: media.length,
        perform_task: performTasks.length,
        minigame: minigames.length,
    };
    
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex flex-col max-w-[460px] h-[96vh] min-h-[85vh] w-[95vw] bg-zinc-950 border-zinc-800 overflow-hidden p-0 sm:p-0 gap-0">
                {/* Header */}
                <div className="px-3 sm:px-5 pt-3 sm:pt-4 pb-2 sm:pb-3 border-b border-zinc-800 flex-shrink-0">
                    <DialogHeader>
                        <DialogTitle className="font-mono text-sm sm:text-base flex items-center gap-2 text-[#00f3ff]">
                            <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                            Asignar Contenido
                        </DialogTitle>
                    </DialogHeader>
                </div>
                
                {/* Content Type Tabs */}
                <div className="px-2 sm:px-4 py-1.5 sm:py-2 border-b border-zinc-800 flex-shrink-0">
                    <div className="flex gap-0.5 sm:gap-1 overflow-x-auto scrollbar-none -mx-0.5 px-0.5">
                        {(Object.keys(CONTENT_TYPE_CONFIG) as AssignableContentType[]).map((type) => {
                            const typeConfig = CONTENT_TYPE_CONFIG[type];
                            const TypeIcon = typeConfig.icon;
                            const count = counts[type];
                            const isActive = selectedType === type;
                            
                            return (
                                <button
                                    key={type}
                                    onClick={() => {
                                        setSelectedType(type);
                                        setSelectedItems([]);
                                        setSearchQuery('');
                                    }}
                                    className={cn(
                                        'flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-md border font-mono text-[10px] sm:text-[11px] font-bold transition-all whitespace-nowrap flex-shrink-0',
                                        isActive
                                            ? typeConfig.bgColor
                                            : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
                                    )}
                                >
                                    <TypeIcon className={cn('h-3 w-3 sm:h-3.5 sm:w-3.5', isActive ? (type === 'perform_task' ? 'text-black' : 'text-white font-bold opacity-100') : typeConfig.color)} />
                                    <span>{typeConfig.label}</span>
                                    <Badge variant="outline" className={cn(
                                        'ml-0.5 text-[9px] px-1 py-0 h-3.5',
                                        isActive ? 'border-current opacity-80' : 'border-zinc-700 text-zinc-600'
                                    )}>
                                        {count}
                                    </Badge>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Flexible Body Content */}
                <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
                    {/* Search and Selection Counter */}
                    <div className="px-2 sm:px-4 py-1.5 sm:py-2 flex-shrink-0 border-b border-zinc-800/50 flex items-center gap-2 sm:gap-3 bg-zinc-950 z-10 relative">
                        <div className="relative flex-1 min-w-0">
                            <Search className="absolute left-2 sm:left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 text-zinc-600" />
                            <Input
                                placeholder={`Buscar ${config.label.toLowerCase()}...`}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-7 sm:pl-8 pr-7 sm:pr-8 text-xs bg-zinc-900 border-zinc-700 h-8 w-full focus-visible:ring-1 focus-visible:ring-cyan-500 text-zinc-100"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-2 sm:right-2.5 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-300 transition-colors"
                                >
                                    <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                </button>
                            )}
                        </div>
                        
                        {selectedItems.length > 0 && (
                            <div className="flex-shrink-0 flex items-center gap-1.5">
                                <Badge className="bg-cyan-500 text-black border-cyan-500 font-mono text-[10px] sm:text-[11px] font-bold whitespace-nowrap px-1.5 sm:px-2.5 h-6 sm:h-7">
                                    {selectedItems.length}
                                </Badge>
                                <button
                                    onClick={() => setSelectedItems([])}
                                    className="h-6 sm:h-7 px-2 sm:px-3 rounded-md border border-zinc-700 text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 font-mono text-[10px] transition-all whitespace-nowrap bg-zinc-800"
                                >
                                    Limpiar
                                </button>
                            </div>
                        )}
                    </div>
                    
                    {/* Items List — flexible height, scrolls internally */}
                    <div className="flex-1 min-h-[50px] bg-zinc-950 border-b border-zinc-800/50 flex flex-col overflow-hidden relative">
                        <div className="absolute inset-0">
                            <ScrollArea className="h-full w-full">
                                <div className="p-1.5 sm:p-2.5 space-y-1 sm:space-y-1.5 pb-4">
                                {loading ? (
                                    <div className="flex items-center justify-center py-12">
                                        <Loader2 className="h-5 w-5 text-[#00f3ff] animate-spin" />
                                        <span className="ml-2 font-mono text-xs text-zinc-500">Cargando...</span>
                                    </div>
                                ) : filteredItems.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 text-zinc-600">
                                        <Icon className="h-8 w-8 mb-3 opacity-30" />
                                        <p className="font-mono text-xs">
                                            {searchQuery ? 'Sin resultados' : `No hay ${config.label.toLowerCase()}`}
                                        </p>
                                    </div>
                                ) : (
                                    filteredItems.map((item) => {
                                        const isAssigned = assignedIds.has(item.id);
                                        const isSelected = selectedItems.some(s => s.item.id === item.id);
                                        const isFocused = focusedItemId === item.id;
                                        
                                        return (
                                            <div
                                                key={item.id}
                                                onClick={() => {
                                                    if (!isAssigned) handleToggleItem(item);
                                                }}
                                                className={cn(
                                                    'w-full flex items-center gap-2 sm:gap-3 rounded-lg border px-2 sm:px-3 py-2 sm:py-2.5 transition-all font-mono cursor-pointer select-none',
                                                    isFocused
                                                        ? 'border-cyan-400 bg-zinc-800 ring-1 ring-cyan-400'
                                                        : isSelected
                                                            ? 'border-zinc-500 bg-zinc-800 hover:bg-zinc-700'
                                                            : 'border-zinc-700 bg-zinc-900 hover:border-zinc-500 hover:bg-zinc-800',
                                                    isAssigned && 'opacity-40 cursor-not-allowed'
                                                )}
                                            >
                                                {/* Checkbox */}
                                                <Checkbox
                                                    checked={isSelected}
                                                    disabled={isAssigned}
                                                    className="h-4 w-4 flex-shrink-0 pointer-events-none data-[state=checked]:bg-cyan-500 data-[state=checked]:border-cyan-500 data-[state=checked]:text-black"
                                                />
                                                {/* Row content */}
                                                <div className="flex-1 min-w-0 flex flex-col items-start text-left pointer-events-none">
                                                    <span className={cn("text-xs sm:text-[13px] block min-w-0", isSelected ? "text-zinc-100 font-bold" : "text-zinc-300 font-medium")}>
                                                        <span className="block truncate">{item.title}</span>
                                                    </span>
                                                    <div className="flex items-center gap-1 sm:gap-1.5 mt-0.5 flex-wrap">
                                                        <Badge variant="outline" className="text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0 h-4 border-zinc-600 text-zinc-400">
                                                            {item.subtype}
                                                        </Badge>
                                                        {item.difficulty && (
                                                            <Badge variant="outline" className="text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0 h-4 border-zinc-600 text-zinc-400">
                                                                Dif. {item.difficulty}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                </div>
                            </ScrollArea>
                        </div>
                    </div>

                    {/* Configuration section — pinned at bottom, shows focused item only */}
                    <div className="flex-shrink-0 max-h-[40vh] overflow-y-auto px-2 sm:px-4 py-2 sm:py-2.5 bg-zinc-950 relative z-10 border-t border-zinc-800">
                        <h3 className="font-mono text-[10px] sm:text-[11px] font-bold text-zinc-400 flex items-center gap-1.5 uppercase tracking-wider mb-2">
                            <Settings2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#00f3ff]" />
                            Configuración
                        </h3>
                        
                        {(() => {
                            const focused = selectedItems.find(s => s.item.id === focusedItemId);
                            if (!focused) {
                                return (
                                    <div className="py-2.5 sm:py-3 border border-dashed border-zinc-800 rounded-lg bg-zinc-900 flex flex-col items-center justify-center text-center px-2">
                                        <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-zinc-600 mb-1 sm:mb-1.5 opacity-30" />
                                        <p className="font-mono text-[10px] sm:text-[11px] text-zinc-500">
                                            {selectedItems.length > 0
                                                ? 'Toca un elemento para configurar'
                                                : 'Selecciona elementos de la lista'}
                                        </p>
                                    </div>
                                );
                            }
                            
                            const { item, displayPhase, displayAfterPage, isRequired } = focused;
                            const itemConfig = CONTENT_TYPE_CONFIG[item.type];
                            const ItemIcon = itemConfig.icon;
                            
                            return (
                                <div className="rounded-xl border border-zinc-600 bg-zinc-800 p-2.5 sm:p-3.5 space-y-3 sm:space-y-4 shadow-lg">
                                    {/* Item header */}
                                    <div className="flex items-center gap-2">
                                        <ItemIcon className={cn('h-4 w-4 flex-shrink-0', itemConfig.color)} />
                                        <span className="font-mono text-xs sm:text-[13px] font-bold text-white truncate flex-1">{item.title}</span>
                                        <button
                                            onClick={() => setSelectedItems(prev => prev.filter(s => s.item.id !== item.id))}
                                            className="p-1 sm:p-1.5 rounded hover:bg-zinc-700 transition-colors flex-shrink-0"
                                        >
                                            <X className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-zinc-500" />
                                        </button>
                                    </div>
                                    
                                    {/* Phase selector — solid buttons */}
                                    <div>
                                        <Label className="font-mono text-[10px] text-zinc-500 mb-1 block">Fase</Label>
                                        <div className="flex gap-1">
                                            {(Object.keys(DISPLAY_PHASE_CONFIG) as DisplayPhase[]).map((phase) => {
                                                const pc = DISPLAY_PHASE_CONFIG[phase];
                                                const isActive = displayPhase === phase;
                                                return (
                                                    <button
                                                        key={phase}
                                                        onClick={() => updateItemConfig(item.id, { displayPhase: phase })}
                                                        className={cn(
                                                            'flex-1 flex items-center justify-center px-1.5 sm:px-2.5 py-1.5 rounded-md border text-[10px] sm:text-[11px] font-mono font-semibold transition-all',
                                                            isActive
                                                                ? pc.color
                                                                : 'border-zinc-700 bg-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600'
                                                        )}
                                                    >
                                                        {pc.shortLabel}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    
                                    {/* Page selector (only for "during") */}
                                    {displayPhase === 'during' && (
                                        <div>
                                            <Label className="font-mono text-[10px] text-zinc-500 mb-1 block">Después de página</Label>
                                            <Select
                                                value={displayAfterPage.toString()}
                                                onValueChange={(v) => updateItemConfig(item.id, { displayAfterPage: parseInt(v) })}
                                            >
                                                <SelectTrigger className="font-mono text-xs bg-zinc-800 border-zinc-700 h-8 w-full">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="bg-zinc-900 border-zinc-700">
                                                    {contentPages.length === 0 ? (
                                                        <SelectItem value="0" disabled className="font-mono text-xs text-zinc-500">
                                                            No hay páginas
                                                        </SelectItem>
                                                    ) : (
                                                        contentPages.map((page, idx) => (
                                                            <SelectItem key={page.id} value={idx.toString()} className="font-mono text-xs">
                                                                Página {idx + 1}: {page.label}
                                                            </SelectItem>
                                                        ))
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}

                                    {/* Required + Assign row */}
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-2">
                                            <Checkbox
                                                id={`req-${item.id}`}
                                                checked={isRequired}
                                                onCheckedChange={(checked) => updateItemConfig(item.id, { isRequired: !!checked })}
                                            />
                                            <Label htmlFor={`req-${item.id}`} className="font-mono text-[11px] text-zinc-300 cursor-pointer">
                                                Obligatorio
                                            </Label>
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}
                        
                        {/* Assign all button */}
                        {selectedItems.length > 0 && (
                            <Button
                                onClick={handleAssign}
                                disabled={assigning || selectedItems.length === 0}
                                size="sm"
                                className="w-full mt-2 sm:mt-3 bg-green-600 text-white font-bold border-0 hover:bg-green-500 font-mono text-xs sm:text-[13px] h-9 sm:h-11"
                            >
                                {assigning ? (
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                ) : (
                                    <Plus className="h-4 w-4 mr-2" />
                                )}
                                Asignar {selectedItems.length} {selectedItems.length === 1 ? 'ítem' : 'ítems'}
                            </Button>
                        )}
                    </div>
                </div>

            </DialogContent>
        </Dialog>
    );
}

