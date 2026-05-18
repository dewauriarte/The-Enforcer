'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { NodeViewWrapper, NodeViewProps, ReactNodeViewRenderer } from '@tiptap/react';
import { useState, memo, useCallback, useMemo } from 'react';
import { Youtube, ChevronDown, ChevronRight, Trash2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DragHandle } from '@/components/ui/drag-handle';

// Extract video ID from various YouTube URL formats
function extractYouTubeId(url?: string | null): string | null {
  if (!url) return null;

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/shorts\/([^&\n?#]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

// OPTIMIZED: Memoized YouTube component
const YouTubeNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { src, title } = node.attrs;
  
  // Memoize video ID and URLs
  const { videoId, embedUrl, watchUrl } = useMemo(() => {
    const id = extractYouTubeId(src);
    return {
      videoId: id,
      embedUrl: id ? `https://www.youtube.com/embed/${id}` : null,
      watchUrl: id ? `https://www.youtube.com/watch?v=${id}` : src
    };
  }, [src]);

  const toggleExpand = useCallback(() => {
    setIsExpanded(prev => !prev);
  }, []);

  const openOnYouTube = useCallback(() => {
    window.open(watchUrl, '_blank');
  }, [watchUrl]);

  const handleDelete = useCallback(() => {
    deleteNode();
  }, [deleteNode]);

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
          {/* Header row - always visible */}
          <div className="flex items-center gap-2 px-3 py-2 bg-zinc-800/50">
            <Youtube className="h-4 w-4 text-red-500 flex-shrink-0" />
            <span className="font-mono text-xs text-zinc-300 truncate flex-1" title={title || 'YouTube Video'}>
              {title || 'YouTube Video'}
            </span>
            
            {/* Toggle preview button */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={toggleExpand}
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

            {/* Open on YouTube */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={openOnYouTube}
              className="h-6 w-6 text-zinc-400 hover:text-white"
            >
              <ExternalLink className="h-3 w-3" />
            </Button>
            
            {/* Delete button */}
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
          
          {/* Video preview - collapsible */}
          {isExpanded && embedUrl && (
            <div className="border-t border-zinc-800">
              <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                <iframe
                  src={embedUrl}
                  title={title || 'YouTube video'}
                  className="absolute top-0 left-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

YouTubeNodeView.displayName = 'YouTubeNodeView';

// Tiptap extension
export const YouTubeEmbed = Node.create({
  name: 'youtube',
  group: 'block',
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
      title: {
        default: null,
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-youtube]',
      },
      {
        tag: 'iframe[src*="youtube"]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const videoId = extractYouTubeId(HTMLAttributes.src);
    if (videoId) {
      return ['div', { 'data-youtube': videoId, class: 'youtube-embed' },
        ['iframe', {
          src: `https://www.youtube.com/embed/${videoId}`,
          title: HTMLAttributes.title || 'YouTube video',
          frameborder: '0',
          allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
          allowfullscreen: 'true',
          style: 'width: 100%; aspect-ratio: 16/9;'
        }]
      ];
    }
    return ['div', { class: 'youtube-error' }, 'Invalid YouTube URL'];
  },

  addNodeView() {
    return ReactNodeViewRenderer(YouTubeNodeView);
  },

  addCommands() {
    return {
      setYouTube: (options: { src: string; title?: string }) => ({ commands }) => {
        return commands.insertContent({
          type: this.name,
          attrs: options,
        });
      },
    };
  },
});

// Extend Tiptap's Commands interface
declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    youtube: {
      setYouTube: (options: { src: string; title?: string }) => ReturnType;
    };
  }
}
