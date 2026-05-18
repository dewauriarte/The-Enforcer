// ============================================
// DRILL BROWSER PAGE
// Browse and start all available drills
// ============================================

'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCourseContext } from '@/lib/course-context';
import { useAuth } from '@/lib/firebase/auth';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAllPublishedDrills, getPublishedVolumes } from '@/lib/firebase/content';
import type { Drill, Volume } from '@/types';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import {
    ArrowLeft,
    Zap,
    Play,
    Search,
    Filter,
    Clock,
    Star,
    Loader2,
    Target,
    BookOpen,
    Shuffle,
    Headphones,
    FileText,
    RotateCcw,
    ArrowRightLeft,
    ListOrdered,
    Layers,
    Edit3,
    MessageSquare,
    Type,
    CheckSquare,
} from 'lucide-react';

// ============================================
// DRILL TYPE CONFIG
// ============================================

const drillTypeConfig: Record<string, { icon: typeof Zap; label: string; color: string }> = {
    minimal_pairs: { icon: Headphones, label: 'Minimal Pairs', color: 'text-purple-400' },
    fill_gap: { icon: FileText, label: 'Fill the Gap', color: 'text-blue-400' },
    pattern_drill: { icon: Zap, label: 'Pattern Drill', color: 'text-orange-400' },
    substitution: { icon: RotateCcw, label: 'Substitution', color: 'text-green-400' },
    transformation: { icon: ArrowRightLeft, label: 'Transformation', color: 'text-cyan-400' },
    ordering: { icon: ListOrdered, label: 'Ordering', color: 'text-yellow-400' },
    matching: { icon: Layers, label: 'Matching', color: 'text-pink-400' },
    error_correction: { icon: Edit3, label: 'Error Correction', color: 'text-red-400' },
    dictation: { icon: Headphones, label: 'Dictation', color: 'text-indigo-400' },
    shadowing: { icon: MessageSquare, label: 'Shadowing', color: 'text-teal-400' },
    translation: { icon: Type, label: 'Translation', color: 'text-emerald-400' },
    speed_drill: { icon: Zap, label: 'Speed Drill', color: 'text-red-400' },
    multiple_choice: { icon: Target, label: 'Multiple Choice', color: 'text-blue-400' },
    free_response: { icon: FileText, label: 'Free Response', color: 'text-violet-400' },
    speaking: { icon: Headphones, label: 'Speaking', color: 'text-cyan-400' },
    true_false: { icon: CheckSquare, label: 'True/False', color: 'text-green-400' },
};

// ============================================
// DIFFICULTY STARS
// ============================================

function DifficultyStars({ difficulty }: { difficulty: number }) {
    const stars = Math.min(5, Math.max(1, difficulty));
    return (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
                <Star
                    key={i}
                    className={cn(
                        'w-3 h-3',
                        i <= stars ? 'text-yellow-400 fill-yellow-400' : 'text-zinc-600'
                    )}
                />
            ))}
        </div>
    );
}

// ============================================
// DRILL CARD
// ============================================

interface DrillCardProps {
    drill: Drill;
    courseId: string;
    onStart: () => void;
}

function DrillCard({ drill, courseId, onStart }: DrillCardProps) {
    const config = drillTypeConfig[drill.type] || { icon: Zap, label: drill.type, color: 'text-[#ffa500]' };
    const IconComponent = config.icon;

    return (
        <Card className="border-zinc-800 bg-zinc-900/50 hover:border-[#ffa500]/50 transition-all group">
            <CardContent className="p-4">
                <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center border',
                        'bg-zinc-800 border-zinc-700 group-hover:border-[#ffa500]/50'
                    )}>
                        <IconComponent className={cn('w-5 h-5', config.color)} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white truncate group-hover:text-[#ffa500] transition-colors">
                            {drill.title}
                        </h3>
                        <div className="flex items-center gap-3 mt-1">
                            <span className={cn('text-xs font-medium', config.color)}>
                                {config.label}
                            </span>
                            {drill.difficulty && (
                                <DifficultyStars difficulty={drill.difficulty} />
                            )}
                        </div>
                        {drill.instructions && (
                            <p className="text-xs text-zinc-500 mt-2 line-clamp-2">
                                {drill.instructions}
                            </p>
                        )}
                        <div className="flex items-center gap-4 mt-3 text-xs text-zinc-500">
                            {drill.items?.length > 0 && (
                                <span>{drill.items.length} exercises</span>
                            )}
                            {drill.timeLimit && (
                                <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {drill.timeLimit}s/item
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Start Button */}
                    <Button
                        onClick={onStart}
                        size="sm"
                        className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none flex-shrink-0"
                    >
                        <Play className="w-4 h-4 mr-1" />
                        Start
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

// ============================================
// FILTER PILLS
// ============================================

interface FilterPillProps {
    label: string;
    active: boolean;
    onClick: () => void;
    color?: string;
}

function FilterPill({ label, active, onClick, color }: FilterPillProps) {
    return (
        <button
            onClick={onClick}
            className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                active
                    ? 'bg-[#ffa500]/20 border-[#ffa500] text-[#ffa500]'
                    : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-600'
            )}
        >
            {label}
        </button>
    );
}

// ============================================
// MAIN PAGE
// ============================================

export default function DrillBrowserPage() {
    const { courseId } = useCourseContext();
    const { user } = useAuth();
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [drills, setDrills] = useState<Drill[]>([]);
    const [volumes, setVolumes] = useState<Volume[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState<string | null>(null);
    const [selectedDifficulty, setSelectedDifficulty] = useState<number | null>(null);

    // Load drills
    useEffect(() => {
        async function loadData() {
            if (!user) return;
            try {
                setLoading(true);
                const [drillsData, volumesData] = await Promise.all([
                    getAllPublishedDrills(100, courseId),
                    getPublishedVolumes(courseId),
                ]);
                setDrills(drillsData);
                setVolumes(volumesData);
            } catch (error) {
                console.error('Error loading drills:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [user, courseId]);

    // Get unique drill types
    const drillTypes = useMemo(() => {
        const types = new Set(drills.map(d => d.type));
        return Array.from(types).sort();
    }, [drills]);

    // Filter drills
    const filteredDrills = useMemo(() => {
        return drills.filter(drill => {
            // Search filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                if (!drill.title.toLowerCase().includes(query) &&
                    !(drill.instructions?.toLowerCase().includes(query))) {
                    return false;
                }
            }
            // Type filter
            if (selectedType && drill.type !== selectedType) {
                return false;
            }
            // Difficulty filter
            if (selectedDifficulty && drill.difficulty !== selectedDifficulty) {
                return false;
            }
            return true;
        });
    }, [drills, searchQuery, selectedType, selectedDifficulty]);

    // Start drill
    const handleStartDrill = (drillId: string) => {
        router.push(`/${courseId}/forge?drillId=${drillId}`);
    };

    // Start random drill
    const handleRandomDrill = () => {
        if (filteredDrills.length > 0) {
            const randomIndex = Math.floor(Math.random() * filteredDrills.length);
            handleStartDrill(filteredDrills[randomIndex].id);
        }
    };

    return (
        <div className="space-y-6 font-mono max-w-4xl mx-auto pb-16">
            {/* Header */}
            <div className="flex items-center gap-4 border-b border-zinc-800 pb-4">
                <Link href={`/${courseId}`}>
                    <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-[#ffa500]">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Dashboard
                    </Button>
                </Link>
                <div className="flex-1">
                    <h1 className="text-xl font-bold text-[#ffa500] tracking-wider flex items-center gap-2">
                        <Zap className="w-5 h-5" />
                        DRILL BROWSER
                    </h1>
                    <p className="text-zinc-500 text-xs">
                        {filteredDrills.length} drills available
                    </p>
                </div>
                <Button
                    onClick={handleRandomDrill}
                    disabled={filteredDrills.length === 0}
                    className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500] hover:bg-[#ffa500]/30 rounded-none"
                >
                    <Shuffle className="w-4 h-4 mr-2" />
                    Random Drill
                </Button>
            </div>

            {/* Search & Filters */}
            <div className="space-y-4">
                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <Input
                        placeholder="Search drills..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500"
                    />
                </div>

                {/* Type Filters */}
                <div className="flex flex-wrap gap-2">
                    <FilterPill
                        label="All Types"
                        active={selectedType === null}
                        onClick={() => setSelectedType(null)}
                    />
                    {drillTypes.map(type => {
                        const config = drillTypeConfig[type];
                        return (
                            <FilterPill
                                key={type}
                                label={config?.label || type}
                                active={selectedType === type}
                                onClick={() => setSelectedType(selectedType === type ? null : type)}
                            />
                        );
                    })}
                </div>

                {/* Difficulty Filters */}
                <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500">Difficulty:</span>
                    <FilterPill
                        label="All"
                        active={selectedDifficulty === null}
                        onClick={() => setSelectedDifficulty(null)}
                    />
                    {[1, 2, 3, 4, 5].map(diff => (
                        <button
                            key={diff}
                            onClick={() => setSelectedDifficulty(selectedDifficulty === diff ? null : diff)}
                            className={cn(
                                'flex items-center gap-1 px-2 py-1 rounded border transition-all',
                                selectedDifficulty === diff
                                    ? 'bg-yellow-400/20 border-yellow-400 text-yellow-400'
                                    : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-600'
                            )}
                        >
                            {[...Array(diff)].map((_, i) => (
                                <Star key={i} className="w-3 h-3 fill-current" />
                            ))}
                        </button>
                    ))}
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 text-[#ffa500] animate-spin" />
                    <span className="ml-3 text-zinc-400">Loading drills...</span>
                </div>
            )}

            {/* Empty State */}
            {!loading && filteredDrills.length === 0 && (
                <div className="text-center py-12">
                    <Zap className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                    <p className="text-zinc-400">No drills found</p>
                    <p className="text-zinc-500 text-sm mt-1">
                        {searchQuery || selectedType || selectedDifficulty
                            ? 'Try adjusting your filters'
                            : 'Check back soon for new drills!'}
                    </p>
                    {(searchQuery || selectedType || selectedDifficulty) && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedType(null);
                                setSelectedDifficulty(null);
                            }}
                            className="mt-4 text-[#ffa500]"
                        >
                            Clear Filters
                        </Button>
                    )}
                </div>
            )}

            {/* Drill Grid */}
            {!loading && filteredDrills.length > 0 && (
                <div className="grid gap-4">
                    {filteredDrills.map(drill => (
                        <DrillCard
                            key={drill.id}
                            drill={drill}
                            courseId={courseId}
                            onStart={() => handleStartDrill(drill.id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
