'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { Twitter, Trash2, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';

// Extract tweet ID from Twitter/X URL
function extractTweetId(url: string): string | null {
  const patterns = [
    /twitter\.com\/\w+\/status\/(\d+)/,
    /x\.com\/\w+\/status\/(\d+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

const TwitterNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { src, title } = node.attrs;
  
  const tweetId = useMemo(() => extractTweetId(src), [src]);

  useEffect(() => {
    // Load Twitter widget script
    if (isExpanded && tweetId) {
      const script = document.createElement('script');
      script.src = 'https://platform.twitter.com/widgets.js';
      script.async = true;
      script.onload = () => {
        // @ts-expect-error Twitter widget script registers a global.
        if (window.twttr) {
          // @ts-expect-error Twitter widget script registers a global.
          window.twttr.widgets.load();
        }
        setIsLoading(false);
      };
      document.body.appendChild(script);
      
      return () => {
        // Cleanup not needed as script stays loaded
      };
    }
  }, [isExpanded, tweetId]);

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
          <Twitter className="h-4 w-4 text-sky-400 flex-shrink-0" />
          <span className="font-mono text-xs text-zinc-300 truncate flex-1">
            {title || 'Twitter/X Post'}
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
        {isExpanded && tweetId && (
          <div className="border-t border-zinc-800 p-4 bg-black/20">
            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-sky-400" />
              </div>
            )}
            <blockquote 
              className="twitter-tweet" 
              data-theme="dark"
              data-dnt="true"
            >
              <a href={src}>Loading tweet...</a>
            </blockquote>
          </div>
        )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

TwitterNodeView.displayName = 'TwitterNodeView';

export const TwitterExtension = Node.create({
  name: 'twitter',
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
    return [{ tag: 'div[data-twitter]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-twitter': true })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(TwitterNodeView);
  },

  addCommands() {
    return {
      setTwitter: (options: { src: string; title?: string }) => ({ commands }: { commands: any }) => {
        return commands.insertContent({
          type: 'twitter',
          attrs: options,
        });
      },
    };
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    twitter: {
      setTwitter: (options: { src: string; title?: string }) => ReturnType;
    };
  }
}
