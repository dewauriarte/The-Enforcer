'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { Trash2, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';

// Pinterest icon
const PinterestIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12Z"/>
  </svg>
);

// Extract Pinterest pin ID from URL
function extractPinterestData(url: string): { pinId: string } | null {
  const patterns = [
    /pinterest\.com\/pin\/(\d+)/,
    /pinterest\.[a-z.]+\/pin\/(\d+)/,
    /pin\.it\/([A-Za-z0-9]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return { pinId: match[1] };
    }
  }
  return null;
}

const PinterestNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { src, title } = node.attrs;
  
  const pinterestData = useMemo(() => extractPinterestData(src), [src]);

  useEffect(() => {
    // Load Pinterest embed script
    if (isExpanded && pinterestData) {
      const loadPinterestSDK = () => {
        if ((window as any).PinUtils) {
          (window as any).PinUtils.build();
          setIsLoading(false);
          return;
        }

        const script = document.createElement('script');
        script.src = '//assets.pinterest.com/js/pinit.js';
        script.async = true;
        script.defer = true;
        script.onload = () => {
          setTimeout(() => {
            if ((window as any).PinUtils) {
              (window as any).PinUtils.build();
            }
            setIsLoading(false);
          }, 500);
        };
        document.body.appendChild(script);
      };

      loadPinterestSDK();
    }
  }, [isExpanded, pinterestData]);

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
            <PinterestIcon className="h-4 w-4 text-red-600 flex-shrink-0" />
            <span className="font-mono text-xs text-zinc-300 truncate flex-1">
              {title || 'Pinterest Pin'}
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
          {isExpanded && pinterestData && (
            <div className="border-t border-zinc-800 p-4 bg-black/20 flex justify-center">
              {isLoading && (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-600" />
                </div>
              )}
              <a
                data-pin-do="embedPin"
                data-pin-width="medium"
                href={src}
              />
            </div>
          )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

PinterestNodeView.displayName = 'PinterestNodeView';

export const PinterestExtension = Node.create({
  name: 'pinterest',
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
    return [{ tag: 'div[data-pinterest]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-pinterest': true })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(PinterestNodeView);
  },

  addCommands() {
    return {
      setPinterest: (options: { src: string; title?: string }) => ({ commands }: { commands: any }) => {
        return commands.insertContent({
          type: 'pinterest',
          attrs: options,
        });
      },
    };
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    pinterest: {
      setPinterest: (options: { src: string; title?: string }) => ReturnType;
    };
  }
}
