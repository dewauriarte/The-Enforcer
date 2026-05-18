// ============================================
// REUSABLE CONTENT SECTION COMPONENTS
// For displaying drills, quizzes, resources, and media
// ============================================

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { Drill, Quiz, ResourceItem, MediaAsset } from '@/types';
import {
    Zap,
    Target,
    Play,
    BookOpen,
    ExternalLink,
    FileText,
    Video,
    Music,
    Image as ImageIcon,
    Youtube,
    Link as LinkIcon,
    Clock,
    Star,
    ChevronRight,
    Download,
    Headphones,
    Globe,
    Gamepad2,
    GraduationCap,
    Podcast,
    X,
} from 'lucide-react';

// ============================================
// DRILL TYPE ICONS & LABELS
// ============================================

const drillTypeConfig: Record<string, { icon: typeof Zap; label: string; color: string }> = {
    minimal_pairs: { icon: Headphones, label: 'Minimal Pairs', color: 'text-purple-400' },
    fill_gap: { icon: FileText, label: 'Fill the Gap', color: 'text-blue-400' },
    pattern_drill: { icon: Zap, label: 'Pattern Drill', color: 'text-orange-400' },
    translation: { icon: Globe, label: 'Translation', color: 'text-green-400' },
    shadowing: { icon: Headphones, label: 'Shadowing', color: 'text-cyan-400' },
    error_correction: { icon: Target, label: 'Error Correction', color: 'text-red-400' },
    ordering: { icon: FileText, label: 'Ordering', color: 'text-yellow-400' },
    matching: { icon: LinkIcon, label: 'Matching', color: 'text-pink-400' },
    dictation: { icon: Headphones, label: 'Dictation', color: 'text-indigo-400' },
    substitution_drill: { icon: Zap, label: 'Substitution', color: 'text-orange-400' },
    transformation_drill: { icon: Zap, label: 'Transformation', color: 'text-amber-400' },
    backward_buildup: { icon: Zap, label: 'Backward Buildup', color: 'text-lime-400' },
    expansion_drill: { icon: Zap, label: 'Expansion', color: 'text-emerald-400' },
    chain_drill: { icon: Zap, label: 'Chain Drill', color: 'text-teal-400' },
    speed_drill: { icon: Zap, label: 'Speed Drill', color: 'text-red-400' },
    multiple_choice: { icon: Target, label: 'Multiple Choice', color: 'text-blue-400' },
    free_response: { icon: FileText, label: 'Free Response', color: 'text-violet-400' },
    speaking: { icon: Headphones, label: 'Speaking', color: 'text-cyan-400' },
    true_false: { icon: Target, label: 'True/False', color: 'text-green-400' },
};

const quizTypeConfig: Record<string, { label: string; color: string }> = {
    adaptive: { label: 'Adaptive', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
    fixed: { label: 'Standard', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
    placement: { label: 'Placement', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
    gate: { label: 'Gate Test', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
    initial: { label: 'Initial Assessment', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
    final: { label: 'Final Exam', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    chapter_test: { label: 'Chapter Test', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
    lesson_quiz: { label: 'Lesson Quiz', color: 'bg-teal-500/20 text-teal-400 border-teal-500/30' },
};

const resourceTypeConfig: Record<string, { icon: typeof Video; label: string; color: string }> = {
    youtube_video: { icon: Youtube, label: 'YouTube', color: 'text-red-400' },
    video: { icon: Video, label: 'Video', color: 'text-blue-400' },
    podcast: { icon: Podcast, label: 'Podcast', color: 'text-purple-400' },
    article: { icon: FileText, label: 'Article', color: 'text-green-400' },
    book: { icon: BookOpen, label: 'Book', color: 'text-amber-400' },
    app: { icon: Gamepad2, label: 'App', color: 'text-pink-400' },
    website: { icon: Globe, label: 'Website', color: 'text-cyan-400' },
    tool: { icon: Zap, label: 'Tool', color: 'text-orange-400' },
    document: { icon: FileText, label: 'Document', color: 'text-zinc-400' },
    game: { icon: Gamepad2, label: 'Game', color: 'text-lime-400' },
    course: { icon: GraduationCap, label: 'Course', color: 'text-indigo-400' },
};

const mediaTypeConfig: Record<string, { icon: typeof ImageIcon; label: string }> = {
    image: { icon: ImageIcon, label: 'Image' },
    audio: { icon: Music, label: 'Audio' },
    video: { icon: Video, label: 'Video' },
    document: { icon: FileText, label: 'Document' },
    youtube: { icon: Youtube, label: 'YouTube' },
    external_link: { icon: LinkIcon, label: 'Link' },
};

// ============================================
// DIFFICULTY STARS
// ============================================

function DifficultyStars({ difficulty }: { difficulty: number }) {
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((level) => (
                <Star
                    key={level}
                    className={cn(
                        'w-3 h-3',
                        level <= difficulty ? 'text-[#ffa500] fill-[#ffa500]' : 'text-zinc-700'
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
    onStart?: () => void;
}

export function DrillCard({ drill, courseId, onStart }: DrillCardProps) {
    const config = drillTypeConfig[drill.type] || { icon: Zap, label: drill.type, color: 'text-zinc-400' };
    const Icon = config.icon;

    return (
        <Card className="border-zinc-800 bg-zinc-900/50 hover:border-[#ffa500]/30 transition-all group">
            <CardContent className="p-4">
                <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center',
                        'bg-[#ffa500]/10 border border-[#ffa500]/30'
                    )}>
                        <Icon className={cn('w-5 h-5', config.color)} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className={cn('text-xs font-bold tracking-wider', config.color)}>
                                {config.label.toUpperCase()}
                            </span>
                            <DifficultyStars difficulty={drill.difficulty} />
                        </div>
                        <h4 className="font-medium text-zinc-100 mt-1 line-clamp-1">
                            {drill.title}
                        </h4>
                        {drill.instructions && (
                            <p className="text-xs text-zinc-500 mt-1 line-clamp-2">
                                {drill.instructions}
                            </p>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-xs text-zinc-500">
                            <span>{drill.items?.length || 0} items</span>
                            {drill.timeLimit && (
                                <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {drill.timeLimit}s/item
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Action */}
                    <Link href={`/${courseId}/forge?drillId=${drill.id}`}>
                        <Button
                            size="sm"
                            className="bg-[#ffa500]/20 text-[#ffa500] border border-[#ffa500]/30 hover:bg-[#ffa500]/30 rounded-lg"
                            onClick={onStart}
                        >
                            <Play className="w-3 h-3 mr-1" />
                            START
                        </Button>
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}

// ============================================
// DRILLS SECTION
// ============================================

interface DrillsSectionProps {
    drills: Drill[];
    courseId: string;
    title?: string;
    emptyMessage?: string;
}

export function DrillsSection({ drills, courseId, title = 'DRILLS', emptyMessage = 'No drills available yet.' }: DrillsSectionProps) {
    if (drills.length === 0) {
        return (
            <div className="py-8 text-center">
                <Zap className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
                <p className="text-zinc-500 text-sm">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-400 tracking-wider flex items-center gap-2">
                    <Zap className="w-4 h-4 text-[#ffa500]" />
                    {title}
                </h3>
                <span className="text-xs text-zinc-500">{drills.length} available</span>
            </div>
            <div className="grid gap-3">
                {drills.map((drill) => (
                    <DrillCard key={drill.id} drill={drill} courseId={courseId} />
                ))}
            </div>
        </div>
    );
}

// ============================================
// QUIZ CARD
// ============================================

interface QuizCardProps {
    quiz: Quiz;
    courseId: string;
    onStart?: () => void;
}

export function QuizCard({ quiz, courseId, onStart }: QuizCardProps) {
    const config = quizTypeConfig[quiz.type] || { label: quiz.type, color: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30' };

    return (
        <Card className="border-zinc-800 bg-zinc-900/50 hover:border-[#ff0033]/30 transition-all group">
            <CardContent className="p-4">
                <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[#ff0033]/10 border border-[#ff0033]/30">
                        <Target className="w-5 h-5 text-[#ff0033]" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className={cn('text-xs font-bold px-2 py-0.5 rounded border', config.color)}>
                                {config.label.toUpperCase()}
                            </span>
                        </div>
                        <h4 className="font-medium text-zinc-100 mt-1 line-clamp-1">
                            {quiz.title}
                        </h4>
                        {quiz.description && (
                            <p className="text-xs text-zinc-500 mt-1 line-clamp-2">
                                {quiz.description}
                            </p>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-xs text-zinc-500">
                            <span>{quiz.questions?.length || 0} questions</span>
                            <span>Pass: {quiz.passingScore}%</span>
                            {quiz.timeLimit && (
                                <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {quiz.timeLimit} min
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Action */}
                    <Link href={`/${courseId}/perform?quizId=${quiz.id}`}>
                        <Button
                            size="sm"
                            className="bg-[#ff0033]/20 text-[#ff0033] border border-[#ff0033]/30 hover:bg-[#ff0033]/30 rounded-lg"
                            onClick={onStart}
                        >
                            <Play className="w-3 h-3 mr-1" />
                            START
                        </Button>
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}

// ============================================
// QUIZZES SECTION
// ============================================

interface QuizzesSectionProps {
    quizzes: Quiz[];
    courseId: string;
    title?: string;
    emptyMessage?: string;
}

export function QuizzesSection({ quizzes, courseId, title = 'QUIZZES', emptyMessage = 'No quizzes available yet.' }: QuizzesSectionProps) {
    if (quizzes.length === 0) {
        return (
            <div className="py-8 text-center">
                <Target className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
                <p className="text-zinc-500 text-sm">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-400 tracking-wider flex items-center gap-2">
                    <Target className="w-4 h-4 text-[#ff0033]" />
                    {title}
                </h3>
                <span className="text-xs text-zinc-500">{quizzes.length} available</span>
            </div>
            <div className="grid gap-3">
                {quizzes.map((quiz) => (
                    <QuizCard key={quiz.id} quiz={quiz} courseId={courseId} />
                ))}
            </div>
        </div>
    );
}

// ============================================
// RESOURCE CARD
// ============================================

interface ResourceCardProps {
    resource: ResourceItem;
}

export function ResourceCard({ resource }: ResourceCardProps) {
    const config = resourceTypeConfig[resource.type] || { icon: LinkIcon, label: resource.type, color: 'text-zinc-400' };
    const Icon = config.icon;

    return (
        <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
        >
            <Card className="border-zinc-800 bg-zinc-900/50 hover:border-[#00f3ff]/30 transition-all group cursor-pointer">
                <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                        {/* Thumbnail or Icon */}
                        {resource.thumbnailUrl ? (
                            <div className="w-16 h-16 rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0">
                                <img
                                    src={resource.thumbnailUrl}
                                    alt={resource.title}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ) : (
                            <div className={cn(
                                'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                                'bg-[#00f3ff]/10 border border-[#00f3ff]/30'
                            )}>
                                <Icon className={cn('w-5 h-5', config.color)} />
                            </div>
                        )}

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className={cn('text-xs font-bold tracking-wider', config.color)}>
                                    {config.label.toUpperCase()}
                                </span>
                                {resource.cefrLevel && (
                                    <span className="text-xs text-zinc-500 px-1.5 py-0.5 bg-zinc-800 rounded">
                                        {resource.cefrLevel}
                                    </span>
                                )}
                                {resource.isFree && (
                                    <span className="text-xs text-green-400 px-1.5 py-0.5 bg-green-500/10 rounded border border-green-500/30">
                                        FREE
                                    </span>
                                )}
                            </div>
                            <h4 className="font-medium text-zinc-100 mt-1 line-clamp-1 group-hover:text-[#00f3ff] transition-colors">
                                {resource.title}
                            </h4>
                            {resource.description && (
                                <p className="text-xs text-zinc-500 mt-1 line-clamp-2">
                                    {resource.description}
                                </p>
                            )}
                            <div className="flex items-center gap-3 mt-2 text-xs text-zinc-500">
                                {resource.author && <span>by {resource.author}</span>}
                                {resource.duration && (
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {resource.duration}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* External link indicator */}
                        <ExternalLink className="w-4 h-4 text-zinc-600 group-hover:text-[#00f3ff] transition-colors flex-shrink-0" />
                    </div>
                </CardContent>
            </Card>
        </a>
    );
}

// ============================================
// RESOURCES SECTION
// ============================================

interface ResourcesSectionProps {
    resources: ResourceItem[];
    title?: string;
    emptyMessage?: string;
}

export function ResourcesSection({ resources, title = 'RESOURCES', emptyMessage = 'No resources available yet.' }: ResourcesSectionProps) {
    if (resources.length === 0) {
        return (
            <div className="py-8 text-center">
                <BookOpen className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
                <p className="text-zinc-500 text-sm">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-400 tracking-wider flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#00f3ff]" />
                    {title}
                </h3>
                <span className="text-xs text-zinc-500">{resources.length} available</span>
            </div>
            <div className="grid gap-3">
                {resources.map((resource) => (
                    <ResourceCard key={resource.id} resource={resource} />
                ))}
            </div>
        </div>
    );
}

// ============================================
// MEDIA ITEM
// ============================================

interface MediaItemProps {
    media: MediaAsset;
    onClick?: () => void;
}

function MediaItem({ media, onClick }: MediaItemProps) {
    const config = mediaTypeConfig[media.type] || { icon: FileText, label: media.type };
    const Icon = config.icon;

    // For images, show thumbnail
    if (media.type === 'image') {
        return (
            <div
                className="relative aspect-video rounded-lg overflow-hidden bg-zinc-800 cursor-pointer group"
                onClick={onClick}
            >
                <img
                    src={media.thumbnailUrl || media.url}
                    alt={media.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-white" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                    <p className="text-xs text-white truncate">{media.name}</p>
                </div>
            </div>
        );
    }

    // For videos
    if (media.type === 'video' || media.type === 'youtube') {
        return (
            <div
                className="relative aspect-video rounded-lg overflow-hidden bg-zinc-800 cursor-pointer group"
                onClick={onClick}
            >
                {media.thumbnailUrl ? (
                    <img
                        src={media.thumbnailUrl}
                        alt={media.name}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                        <Video className="w-12 h-12 text-zinc-600" />
                    </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
                        <Play className="w-6 h-6 text-white ml-1" />
                    </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                    <p className="text-xs text-white truncate">{media.name}</p>
                    {media.duration && (
                        <p className="text-xs text-zinc-400">{Math.floor(media.duration / 60)}:{String(media.duration % 60).padStart(2, '0')}</p>
                    )}
                </div>
            </div>
        );
    }

    // For audio
    if (media.type === 'audio') {
        return (
            <div className="p-3 rounded-lg bg-zinc-800/50 border border-zinc-700 hover:border-[#00f3ff]/30 transition-colors">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#00f3ff]/10 flex items-center justify-center">
                        <Music className="w-5 h-5 text-[#00f3ff]" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm text-zinc-200 truncate">{media.name}</p>
                        {media.duration && (
                            <p className="text-xs text-zinc-500">{Math.floor(media.duration / 60)}:{String(media.duration % 60).padStart(2, '0')}</p>
                        )}
                    </div>
                    <a href={media.url} target="_blank" rel="noopener noreferrer">
                        <Button size="icon" variant="ghost" className="text-zinc-400 hover:text-[#00f3ff]">
                            <Play className="w-4 h-4" />
                        </Button>
                    </a>
                </div>
            </div>
        );
    }

    // For documents and other types
    return (
        <a
            href={media.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 rounded-lg bg-zinc-800/50 border border-zinc-700 hover:border-[#00f3ff]/30 transition-colors flex items-center gap-3"
        >
            <div className="w-10 h-10 rounded-lg bg-zinc-700 flex items-center justify-center">
                <Icon className="w-5 h-5 text-zinc-400" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm text-zinc-200 truncate">{media.name}</p>
                {media.fileSize && (
                    <p className="text-xs text-zinc-500">{(media.fileSize / 1024 / 1024).toFixed(2)} MB</p>
                )}
            </div>
            <Download className="w-4 h-4 text-zinc-500" />
        </a>
    );
}

// ============================================
// MEDIA LIGHTBOX
// ============================================

interface MediaLightboxProps {
    media: MediaAsset;
    onClose: () => void;
}

function MediaLightbox({ media, onClose }: MediaLightboxProps) {
    return (
        <div
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <button
                className="absolute top-4 right-4 text-white hover:text-[#00f3ff] transition-colors"
                onClick={onClose}
            >
                <X className="w-8 h-8" />
            </button>
            <div
                className="max-w-4xl max-h-[90vh] w-full"
                onClick={(e) => e.stopPropagation()}
            >
                {media.type === 'image' && (
                    <img
                        src={media.url}
                        alt={media.name}
                        className="w-full h-full object-contain"
                    />
                )}
                {(media.type === 'video' || media.type === 'youtube') && (
                    media.type === 'youtube' ? (
                        <iframe
                            src={media.url.replace('watch?v=', 'embed/')}
                            className="w-full aspect-video"
                            allowFullScreen
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        />
                    ) : (
                        <video
                            src={media.url}
                            controls
                            autoPlay
                            className="w-full aspect-video"
                        />
                    )
                )}
                <p className="text-center text-white mt-4">{media.name}</p>
                {media.description && (
                    <p className="text-center text-zinc-400 text-sm mt-1">{media.description}</p>
                )}
            </div>
        </div>
    );
}

// ============================================
// MEDIA GALLERY
// ============================================

interface MediaGalleryProps {
    media: MediaAsset[];
    title?: string;
    emptyMessage?: string;
}

export function MediaGallery({ media, title = 'MEDIA', emptyMessage = 'No media available yet.' }: MediaGalleryProps) {
    const [selectedMedia, setSelectedMedia] = useState<MediaAsset | null>(null);

    if (media.length === 0) {
        return (
            <div className="py-8 text-center">
                <ImageIcon className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
                <p className="text-zinc-500 text-sm">{emptyMessage}</p>
            </div>
        );
    }

    // Separate media by type for better organization
    const images = media.filter((m) => m.type === 'image');
    const videos = media.filter((m) => m.type === 'video' || m.type === 'youtube');
    const audio = media.filter((m) => m.type === 'audio');
    const documents = media.filter((m) => m.type === 'document' || m.type === 'external_link');

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-400 tracking-wider flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#00f3ff]" />
                    {title}
                </h3>
                <span className="text-xs text-zinc-500">{media.length} items</span>
            </div>

            {/* Images & Videos Grid */}
            {(images.length > 0 || videos.length > 0) && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[...images, ...videos].map((item) => (
                        <MediaItem
                            key={item.id}
                            media={item}
                            onClick={() => setSelectedMedia(item)}
                        />
                    ))}
                </div>
            )}

            {/* Audio List */}
            {audio.length > 0 && (
                <div className="space-y-2">
                    {audio.map((item) => (
                        <MediaItem key={item.id} media={item} />
                    ))}
                </div>
            )}

            {/* Documents List */}
            {documents.length > 0 && (
                <div className="space-y-2">
                    {documents.map((item) => (
                        <MediaItem key={item.id} media={item} />
                    ))}
                </div>
            )}

            {/* Lightbox */}
            {selectedMedia && (
                <MediaLightbox
                    media={selectedMedia}
                    onClose={() => setSelectedMedia(null)}
                />
            )}
        </div>
    );
}

// ============================================
// CONTENT TABS (for organizing content sections)
// ============================================

interface ContentTab {
    id: string;
    label: string;
    icon: typeof BookOpen;
    count: number;
    color: string;
}

interface ContentTabsProps {
    tabs: ContentTab[];
    activeTab: string;
    onTabChange: (tabId: string) => void;
}

export function ContentTabs({ tabs, activeTab, onTabChange }: ContentTabsProps) {
    return (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-zinc-800">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        className={cn(
                            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
                            isActive
                                ? `bg-zinc-800 ${tab.color}`
                                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                        )}
                    >
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                        {tab.count > 0 && (
                            <span className={cn(
                                'text-xs px-1.5 py-0.5 rounded-full',
                                isActive ? 'bg-zinc-700' : 'bg-zinc-800'
                            )}>
                                {tab.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
