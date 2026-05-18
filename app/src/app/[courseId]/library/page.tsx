// ============================================
// LIBRARY PAGE
// Minigames, Media, Resources — tabbed catalog
// ============================================

'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCourseContext } from '@/lib/course-context';
import { useAuth } from '@/lib/firebase/auth';
import { getMediaByType, getResourcesByLevel } from '@/lib/firebase/content';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import type { MediaAsset, ResourceItem } from '@/types';
import {
    ArrowLeft,
    Gamepad2,
    Image as ImageIcon,
    FileText,
    Play,
    ExternalLink,
    Download,
    Search,
    Video,
    AudioLines,
    File,
    Link as LinkIcon,
    Loader2,
    BookOpen,
    Zap,
    Pencil,
    MessageCircle,
} from 'lucide-react';

// ============================================
// TYPES
// ============================================

type LibraryTab = 'minigames' | 'media' | 'resources';

interface MinigameCard {
    id: string;
    title: string;
    description: string;
    icon: typeof Zap;
    color: string;
    badge: string;
    href: string;
}

// ============================================
// MEDIA CARD
// ============================================

function MediaCard({ asset }: { asset: MediaAsset }) {
    const iconMap: Record<string, typeof ImageIcon> = {
        image: ImageIcon,
        video: Video,
        audio: AudioLines,
    };
    const Icon = iconMap[asset.type] || File;

    return (
        <div className="group border border-zinc-800 bg-zinc-900/50 rounded-lg overflow-hidden hover:border-[#00f3ff]/50 transition-all">
            {/* Thumbnail area */}
            <div className="aspect-video bg-zinc-800 flex items-center justify-center relative overflow-hidden">
                {asset.type === 'image' && asset.url ? (
                    <img src={asset.url} alt={asset.name} className="w-full h-full object-cover" />
                ) : asset.type === 'video' && asset.url ? (
                    <div className="relative w-full h-full flex items-center justify-center bg-zinc-900">
                        <Video className="w-10 h-10 text-zinc-600" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-12 h-12 rounded-full bg-[#00f3ff]/20 border border-[#00f3ff] flex items-center justify-center">
                                <Play className="w-5 h-5 text-[#00f3ff] ml-0.5" />
                            </div>
                        </div>
                    </div>
                ) : (
                    <Icon className="w-10 h-10 text-zinc-600" />
                )}
                {/* Type badge */}
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-zinc-900/80 text-[10px] font-mono text-zinc-400 uppercase">
                    {asset.type}
                </span>
            </div>
            {/* Info */}
            <div className="p-3">
                <h3 className="text-sm font-semibold text-zinc-200 truncate">{asset.name}</h3>
                {asset.description && (
                    <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{asset.description}</p>
                )}
                {asset.url && (
                    <a
                        href={asset.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 mt-2 text-xs text-[#00f3ff] hover:underline"
                    >
                        <ExternalLink className="w-3 h-3" />
                        Open
                    </a>
                )}
            </div>
        </div>
    );
}

// ============================================
// RESOURCE ROW
// ============================================

function ResourceRow({ resource }: { resource: ResourceItem }) {
    const typeIcons: Record<string, typeof FileText> = {
        pdf: FileText,
        document: File,
        link: LinkIcon,
        video: Video,
        audio: AudioLines,
    };
    const Icon = typeIcons[resource.type] || FileText;

    return (
        <div className="flex items-center gap-4 p-4 border border-zinc-800 bg-zinc-900/50 rounded-lg hover:border-[#00f3ff]/30 transition-all group">
            <div className="w-10 h-10 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center group-hover:border-[#00f3ff]/30">
                <Icon className="w-5 h-5 text-[#00f3ff]" />
            </div>
            <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-zinc-200 truncate">{resource.title}</h3>
                {resource.description && (
                    <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{resource.description}</p>
                )}
                <div className="flex items-center gap-3 mt-1 text-[10px] text-zinc-600 font-mono">
                    <span className="uppercase">{resource.type}</span>
                    {resource.cefrLevel && <span>{resource.cefrLevel}</span>}
                </div>
            </div>
            {resource.url && (
                <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0"
                >
                    <Button size="sm" variant="ghost" className="text-[#00f3ff] hover:bg-[#00f3ff]/10">
                        <ExternalLink className="w-4 h-4" />
                    </Button>
                </a>
            )}
        </div>
    );
}

// ============================================
// MAIN PAGE
// ============================================

export default function LibraryPage() {
    const { courseId } = useCourseContext();
    const { user } = useAuth();
    const router = useRouter();

    const [activeTab, setActiveTab] = useState<LibraryTab>('minigames');
    const [loading, setLoading] = useState(false);
    const [media, setMedia] = useState<MediaAsset[]>([]);
    const [resources, setResources] = useState<ResourceItem[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Minigame cards (static — link to existing minigames page)
    const minigameCards: MinigameCard[] = [
        {
            id: 'speed-pairs',
            title: 'SPEED PAIRS',
            description: 'Audio discrimination between similar sounds. Test your pronunciation ear.',
            icon: Zap,
            color: 'text-yellow-400',
            badge: 'Pronunciation',
            href: `/${courseId}/minigames?tab=speed-pairs`,
        },
        {
            id: 'fill-gap',
            title: 'FILL THE GAP',
            description: 'Complete sentences against the clock. Practice grammar patterns.',
            icon: Pencil,
            color: 'text-[#00f3ff]',
            badge: 'Grammar',
            href: `/${courseId}/minigames?tab=fill-gap`,
        },
        {
            id: 'roleplay',
            title: 'ROLEPLAY AI',
            description: 'Simulated conversations with AI feedback. Improve your speaking.',
            icon: MessageCircle,
            color: 'text-[#00ff41]',
            badge: 'Speaking',
            href: `/${courseId}/minigames?tab=roleplay`,
        },
    ];

    // Load media/resources when those tabs become active
    useEffect(() => {
        if (!user) return;

        if (activeTab === 'media' && media.length === 0) {
            setLoading(true);
            getMediaByType()
                .then(setMedia)
                .catch(err => console.error('Error loading media:', err))
                .finally(() => setLoading(false));
        }

        if (activeTab === 'resources' && resources.length === 0) {
            setLoading(true);
            getResourcesByLevel()
                .then(setResources)
                .catch(err => console.error('Error loading resources:', err))
                .finally(() => setLoading(false));
        }
    }, [activeTab, user]);

    // Filter content by search
    const filteredMedia = useMemo(() => {
        if (!searchQuery) return media;
        const q = searchQuery.toLowerCase();
        return media.filter(m => m.name.toLowerCase().includes(q) || m.description?.toLowerCase().includes(q));
    }, [media, searchQuery]);

    const filteredResources = useMemo(() => {
        if (!searchQuery) return resources;
        const q = searchQuery.toLowerCase();
        return resources.filter(r => r.title.toLowerCase().includes(q) || r.description?.toLowerCase().includes(q));
    }, [resources, searchQuery]);

    const tabs: { id: LibraryTab; label: string; icon: typeof Gamepad2; count?: number }[] = [
        { id: 'minigames', label: 'MINIGAMES', icon: Gamepad2, count: minigameCards.length },
        { id: 'media', label: 'MEDIA', icon: ImageIcon, count: media.length },
        { id: 'resources', label: 'RESOURCES', icon: BookOpen, count: resources.length },
    ];

    return (
        <div className="font-mono max-w-4xl mx-auto pb-16">
            {/* Header */}
            <div className="sticky top-20 z-40 bg-background/95 backdrop-blur border-b border-zinc-800 -mx-4 px-4 py-4 mb-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/${courseId}`)}
                            className="text-zinc-500 hover:text-[#00f3ff]"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Panel
                        </Button>
                        <div className="h-4 w-px bg-zinc-700" />
                        <div className="flex items-center gap-2 text-[#00f3ff]">
                            <BookOpen className="w-5 h-5" />
                            <span className="font-bold tracking-wider">LIBRARY</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1 border-b border-zinc-800 mb-6">
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => { setActiveTab(tab.id); setSearchQuery(''); }}
                            className={cn(
                                'flex items-center gap-2 px-4 py-3 text-xs font-mono border-b-2 transition-all',
                                isActive
                                    ? 'border-[#00f3ff] text-[#00f3ff]'
                                    : 'border-transparent text-zinc-500 hover:text-zinc-300'
                            )}
                        >
                            <Icon className="w-4 h-4" />
                            {tab.label}
                            {tab.count != null && tab.count > 0 && (
                                <span className={cn(
                                    'px-1.5 py-0.5 rounded text-[10px]',
                                    isActive ? 'bg-[#00f3ff]/20' : 'bg-zinc-800'
                                )}>
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Search (for media/resources) */}
            {activeTab !== 'minigames' && (
                <div className="relative mb-6">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <Input
                        placeholder={`Search ${activeTab}...`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500"
                    />
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 text-[#00f3ff] animate-spin" />
                    <span className="ml-2 text-zinc-400 text-sm">Loading...</span>
                </div>
            )}

            {/* Minigames Tab */}
            {activeTab === 'minigames' && !loading && (
                <div className="grid gap-4 md:grid-cols-3">
                    {minigameCards.map(game => {
                        const Icon = game.icon;
                        return (
                            <Link key={game.id} href={game.href}>
                                <div className="border border-zinc-800 bg-zinc-900/50 rounded-lg p-5 hover:border-[#00f3ff]/50 transition-all group cursor-pointer h-full">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Icon className={cn('w-5 h-5', game.color)} />
                                        <h3 className="text-sm font-bold text-white group-hover:text-[#00f3ff] transition-colors">
                                            {game.title}
                                        </h3>
                                    </div>
                                    <p className="text-xs text-zinc-500 leading-relaxed mb-3">
                                        {game.description}
                                    </p>
                                    <span className="px-2 py-0.5 rounded border border-zinc-700 text-[10px] text-zinc-400 font-mono">
                                        {game.badge}
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}

            {/* Media Tab */}
            {activeTab === 'media' && !loading && (
                filteredMedia.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredMedia.map(asset => (
                            <MediaCard key={asset.id} asset={asset} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <ImageIcon className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                        <p className="text-zinc-400">No media available yet</p>
                    </div>
                )
            )}

            {/* Resources Tab */}
            {activeTab === 'resources' && !loading && (
                filteredResources.length > 0 ? (
                    <div className="space-y-3">
                        {filteredResources.map(resource => (
                            <ResourceRow key={resource.id} resource={resource} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <BookOpen className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                        <p className="text-zinc-400">No resources available yet</p>
                    </div>
                )
            )}
        </div>
    );
}
