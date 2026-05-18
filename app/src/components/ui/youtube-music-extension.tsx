'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { useState, useCallback, useMemo, memo } from 'react';
import { Music2, Trash2, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    youtubeMusic: {
      setYoutubeMusic: (options: { src: string; title?: string }) => ReturnType;
    };
  }
}

interface YoutubeMusicData {
  videoId: string;
  embedUrl: string;
}

const extractYoutubeMusicData = (url: string): YoutubeMusicData | null => {
  try {
    const urlObj = new URL(url);
    
    // Support music.youtube.com/watch?v=VIDEO_ID
    if (urlObj.hostname === 'music.youtube.com' && urlObj.pathname === '/watch') {
      const videoId = urlObj.searchParams.get('v');
      if (videoId) {
        return {
          videoId,
          embedUrl: `https://www.youtube.com/embed/${videoId}`,
        };
      }
    }
    
    return null;
  } catch {
    return null;
  }
};

const YoutubeMusicNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { src, title } = node.attrs;
  
  const data = useMemo(() => extractYoutubeMusicData(src as string), [src]);

  const toggleExpanded = useCallback(() => setIsExpanded(prev => !prev), []);
  const handleOpenExternal = useCallback(() => window.open(src as string, '_blank'), [src]);
  const handleDelete = useCallback(() => deleteNode(), [deleteNode]);

  if (!data) {
    return (
      <NodeViewWrapper className="my-3">
        <div className={cn(
          "border rounded-lg overflow-hidden bg-zinc-900/50 flex",
          selected && "ring-2 ring-terminal-cyan"
        )}>
          <DragHandle className="border-r border-zinc-800" />
          <div className="flex-1 p-3">
            <div className="flex items-center gap-2 text-red-400">
              <Music2 className="w-4 h-4" />
              <span className="text-xs font-mono">Invalid YouTube Music URL</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleDelete}
                className="h-6 w-6 ml-auto text-zinc-400 hover:text-red-400"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </NodeViewWrapper>
    );
  }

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
            <Music2 className="h-4 w-4 text-red-500 flex-shrink-0" />
            <span className="font-mono text-xs text-zinc-300 truncate flex-1">
              {(title as string) || 'YouTube Music'}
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
          
          {/* Embed - altura fija compacta como SoundCloud */}
          {isExpanded && (
            <div className="border-t border-zinc-800">
              <iframe
                src={data.embedUrl}
                width="100%"
                height="166"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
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

YoutubeMusicNodeView.displayName = 'YoutubeMusicNodeView';

export const YoutubeMusicExtension = Node.create({
  name: 'youtubeMusic',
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
        tag: 'div[data-youtube-music]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-youtube-music': true })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(YoutubeMusicNodeView);
  },

  addCommands() {
    return {
      setYoutubeMusic:
        (options: { src: string; title?: string }) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: options,
          });
        },
    };
  },
});
