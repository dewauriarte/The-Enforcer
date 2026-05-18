'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { Trash2, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';

// TikTok icon component
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>
  </svg>
);

// Extract video ID from TikTok URL
function extractTikTokId(url: string): { username: string; videoId: string } | null {
  const patterns = [
    /tiktok\.com\/@([^/]+)\/video\/(\d+)/,
    /vm\.tiktok\.com\/([A-Za-z0-9]+)/,
  ];
  
  const match = url.match(patterns[0]);
  if (match) {
    return { username: match[1], videoId: match[2] };
  }
  return null;
}

const TikTokNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { src, title } = node.attrs;
  
  const tiktokData = useMemo(() => extractTikTokId(src), [src]);

  useEffect(() => {
    // Load TikTok embed script
    if (isExpanded && tiktokData) {
      const script = document.createElement('script');
      script.src = 'https://www.tiktok.com/embed.js';
      script.async = true;
      script.onload = () => setIsLoading(false);
      document.body.appendChild(script);
    }
  }, [isExpanded, tiktokData]);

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
          <TikTokIcon className="h-4 w-4 flex-shrink-0" />
          <span className="font-mono text-xs text-zinc-300 truncate flex-1">
            {title || 'TikTok Video'}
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
        {isExpanded && tiktokData && (
          <div className="border-t border-zinc-800 p-4 bg-black/20 flex justify-center">
            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white" />
              </div>
            )}
            <blockquote 
              className="tiktok-embed" 
              cite={src}
              data-video-id={tiktokData.videoId}
              style={{ maxWidth: '605px', minWidth: '325px' }}
            >
              <section>
                <a target="_blank" href={src}>View on TikTok</a>
              </section>
            </blockquote>
          </div>
        )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

TikTokNodeView.displayName = 'TikTokNodeView';

export const TikTokExtension = Node.create({
  name: 'tiktok',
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
    return [{ tag: 'div[data-tiktok]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-tiktok': true })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(TikTokNodeView);
  },

  addCommands() {
    return {
      setTikTok: (options: { src: string; title?: string }) => ({ commands }: { commands: any }) => {
        return commands.insertContent({
          type: 'tiktok',
          attrs: options,
        });
      },
    };
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    tiktok: {
      setTikTok: (options: { src: string; title?: string }) => ReturnType;
    };
  }
}
