'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { Facebook, Trash2, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';

// Validate Facebook post URL
function isValidFacebookUrl(url: string): boolean {
  const patterns = [
    /facebook\.com\/[^/]+\/posts\//,
    /facebook\.com\/[^/]+\/videos\//,
    /facebook\.com\/photo/,
    /facebook\.com\/watch/,
    /fb\.watch\//,
    /facebook\.com\/permalink\.php/,
  ];
  
  return patterns.some(pattern => pattern.test(url));
}

const FacebookNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { src, title } = node.attrs;

  useEffect(() => {
    // Load Facebook SDK
    if (isExpanded) {
      const loadFacebookSDK = () => {
        if ((window as any).FB) {
          (window as any).FB.XFBML.parse();
          setIsLoading(false);
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v18.0';
        script.async = true;
        script.defer = true;
        script.crossOrigin = 'anonymous';
        script.onload = () => {
          setTimeout(() => {
            if ((window as any).FB) {
              (window as any).FB.XFBML.parse();
            }
            setIsLoading(false);
          }, 500);
        };
        document.body.appendChild(script);
      };

      loadFacebookSDK();
    }
  }, [isExpanded]);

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
            <Facebook className="h-4 w-4 text-blue-500 flex-shrink-0" />
            <span className="font-mono text-xs text-zinc-300 truncate flex-1">
              {title || 'Facebook Post'}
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
          {isExpanded && (
            <div className="border-t border-zinc-800 p-4 bg-black/20 flex justify-center">
              {isLoading && (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500" />
                </div>
              )}
              <div 
                className="fb-post" 
                data-href={src}
                data-width="500"
                data-show-text="true"
              />
            </div>
          )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

FacebookNodeView.displayName = 'FacebookNodeView';

export const FacebookExtension = Node.create({
  name: 'facebook',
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
    return [{ tag: 'div[data-facebook]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-facebook': true })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(FacebookNodeView);
  },

  addCommands() {
    return {
      setFacebook: (options: { src: string; title?: string }) => ({ commands }: { commands: any }) => {
        return commands.insertContent({
          type: 'facebook',
          attrs: options,
        });
      },
    };
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    facebook: {
      setFacebook: (options: { src: string; title?: string }) => ReturnType;
    };
  }
}
