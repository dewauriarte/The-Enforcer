'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { useState, useCallback, useMemo, memo } from 'react';
import { Trash2, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';

// Bluesky icon
const BlueskyIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364.136-.02.275-.039.415-.056-.138.022-.276.04-.415.056-3.912.58-7.387 2.005-2.83 7.078 5.013 5.19 6.87-1.113 7.823-4.308.953 3.195 2.05 9.271 7.733 4.308 4.267-4.308 1.172-6.498-2.74-7.078a8.741 8.741 0 0 1-.415-.056c.14.017.279.036.415.056 2.67.297 5.568-.628 6.383-3.364.246-.828.624-5.79.624-6.478 0-.69-.139-1.861-.902-2.206-.659-.298-1.664-.62-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8Z"/>
  </svg>
);

// Extract Bluesky post info from URL
function extractBlueskyData(url: string): { handle: string; postId: string } | null {
  // Format: https://bsky.app/profile/handle.bsky.social/post/postId
  const pattern = /bsky\.app\/profile\/([^/]+)\/post\/([A-Za-z0-9]+)/;
  const match = url.match(pattern);
  if (match) {
    return { handle: match[1], postId: match[2] };
  }
  return null;
}

const BlueskyNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { src, title } = node.attrs;
  
  const blueskyData = useMemo(() => extractBlueskyData(src), [src]);
  
  // Bluesky embed URL
  const embedUrl = useMemo(() => {
    if (!blueskyData) return null;
    return `https://embed.bsky.app/embed/${blueskyData.handle}/post/${blueskyData.postId}`;
  }, [blueskyData]);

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
            <BlueskyIcon className="h-4 w-4 text-sky-500 flex-shrink-0" />
            <span className="font-mono text-xs text-zinc-300 truncate flex-1">
              {title || (blueskyData?.handle ? `@${blueskyData.handle}` : 'Bluesky Post')}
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
                height="350"
                frameBorder="0"
                scrolling="no"
                className="bg-zinc-900"
              />
            </div>
          )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

BlueskyNodeView.displayName = 'BlueskyNodeView';

export const BlueskyExtension = Node.create({
  name: 'bluesky',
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
    return [{ tag: 'div[data-bluesky]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-bluesky': true })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(BlueskyNodeView);
  },

  addCommands() {
    return {
      setBluesky: (options: { src: string; title?: string }) => ({ commands }: { commands: any }) => {
        return commands.insertContent({
          type: 'bluesky',
          attrs: options,
        });
      },
    };
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    bluesky: {
      setBluesky: (options: { src: string; title?: string }) => ReturnType;
    };
  }
}
