'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { useState, useCallback, useMemo, memo } from 'react';
import { Trash2, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';

// Spotify icon
const SpotifyIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
  </svg>
);

// Extract Spotify content ID and type from URL
function extractSpotifyData(url: string): { type: string; id: string } | null {
  const patterns = [
    // Support intl URLs like open.spotify.com/intl-es/album/...
    /open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/,
    /spotify\.com\/(?:intl-[a-z]{2}\/)?(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return { type: match[1], id: match[2] };
    }
  }
  return null;
}

const SpotifyNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { src, title } = node.attrs;
  
  const spotifyData = useMemo(() => extractSpotifyData(src), [src]);
  const embedUrl = useMemo(() => spotifyData 
    ? `https://open.spotify.com/embed/${spotifyData.type}/${spotifyData.id}?utm_source=generator&theme=0`
    : null, [spotifyData]);

  const getTypeLabel = useMemo(() => {
    if (!spotifyData) return 'Spotify';
    switch (spotifyData.type) {
      case 'track': return 'Track';
      case 'album': return 'Album';
      case 'playlist': return 'Playlist';
      case 'episode': return 'Podcast Episode';
      case 'show': return 'Podcast';
      default: return 'Spotify';
    }
  }, [spotifyData]);

  const toggleExpanded = useCallback(() => setIsExpanded(prev => !prev), []);
  const handleOpenExternal = useCallback(() => window.open(src, '_blank'), [src]);
  const handleDelete = useCallback(() => deleteNode(), [deleteNode]);

  return (
    <NodeViewWrapper className="my-3">
      <div 
        className={cn(
          "border rounded-lg overflow-hidden bg-zinc-900/50 flex",
          selected && "ring-2 ring-terminal-cyan"
        )}
      >
        {/* Drag Handle */}
        <DragHandle className="border-r border-zinc-800" />
        
        <div className="flex-1">
          {/* Header */}
          <div className="flex items-center gap-2 px-3 py-2 bg-zinc-800/50">
          <SpotifyIcon className="h-4 w-4 text-green-500 flex-shrink-0" />
          <span className="font-mono text-xs text-zinc-300 truncate flex-1">
            {title || `Spotify ${getTypeLabel}`}
          </span>
          
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={toggleExpanded}
            className="h-6 px-2 text-xs font-mono text-zinc-400 hover:text-white"
          >
            {isExpanded ? (
              <>
                <ChevronDown className="h-3 w-3 mr-1" />
                Hide
              </>
            ) : (
              <>
                <ChevronRight className="h-3 w-3 mr-1" />
                Show
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleOpenExternal}
            className="h-6 w-6 text-zinc-400 hover:text-white"
          >
            <ExternalLink className="h-3 w-3" />
          </Button>
          
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            className="h-6 w-6 text-zinc-400 hover:text-red-400"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
        
        {/* Embed */}
        {isExpanded && embedUrl && (
          <div className="border-t border-zinc-800">
            <iframe
              src={embedUrl}
              width="100%"
              height={spotifyData?.type === 'track' ? '152' : '352'}
              frameBorder="0"
              allowFullScreen
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="rounded-b-lg"
            />
          </div>
        )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

SpotifyNodeView.displayName = 'SpotifyNodeView';

export const SpotifyExtension = Node.create({
  name: 'spotify',
  group: 'block',
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: { default: null },
      title: { default: null },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-spotify]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-spotify': true })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(SpotifyNodeView);
  },

  addCommands() {
    return {
      setSpotify: (options: { src: string; title?: string }) => ({ commands }: { commands: any }) => {
        return commands.insertContent({
          type: 'spotify',
          attrs: options,
        });
      },
    };
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    spotify: {
      setSpotify: (options: { src: string; title?: string }) => ReturnType;
    };
  }
}
