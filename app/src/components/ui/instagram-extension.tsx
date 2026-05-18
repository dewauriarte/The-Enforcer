'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { Instagram, Trash2, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';

// Extract post ID from Instagram URL
function extractInstagramId(url: string): string | null {
  const patterns = [
    /instagram\.com\/p\/([A-Za-z0-9_-]+)/,
    /instagram\.com\/reel\/([A-Za-z0-9_-]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

const InstagramNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { src, title } = node.attrs;
  
  const postId = useMemo(() => extractInstagramId(src), [src]);

  useEffect(() => {
    // Load Instagram embed script
    if (isExpanded && postId) {
      const script = document.createElement('script');
      script.src = 'https://www.instagram.com/embed.js';
      script.async = true;
      script.onload = () => {
        // @ts-expect-error Instagram embed script registers a global.
        if (window.instgrm) {
          // @ts-expect-error Instagram embed script registers a global.
          window.instgrm.Embeds.process();
        }
        setIsLoading(false);
      };
      document.body.appendChild(script);
    }
  }, [isExpanded, postId]);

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
          <Instagram className="h-4 w-4 text-pink-500 flex-shrink-0" />
          <span className="font-mono text-xs text-zinc-300 truncate flex-1">
            {title || 'Instagram Post'}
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
        {isExpanded && postId && (
          <div className="border-t border-zinc-800 p-4 bg-black/20 flex justify-center">
            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-pink-500" />
              </div>
            )}
            <blockquote 
              className="instagram-media"
              data-instgrm-captioned
              data-instgrm-permalink={src}
              style={{ 
                maxWidth: '540px', 
                width: '100%',
                background: '#000',
              }}
            >
              <a href={src}>View on Instagram</a>
            </blockquote>
          </div>
        )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

InstagramNodeView.displayName = 'InstagramNodeView';

export const InstagramExtension = Node.create({
  name: 'instagram',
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
    return [{ tag: 'div[data-instagram]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-instagram': true })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(InstagramNodeView);
  },

  addCommands() {
    return {
      setInstagram: (options: { src: string; title?: string }) => ({ commands }: { commands: any }) => {
        return commands.insertContent({
          type: 'instagram',
          attrs: options,
        });
      },
    };
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    instagram: {
      setInstagram: (options: { src: string; title?: string }) => ReturnType;
    };
  }
}
