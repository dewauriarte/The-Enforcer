'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper } from '@tiptap/react';
import { useState, memo, useCallback, useMemo } from 'react';
import { ChevronDown, ChevronUp, ImageIcon, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';

// Extend the Commands interface
declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    image: {
      setImage: (options: { src: string; alt?: string; title?: string }) => ReturnType;
    };
  }
}

// OPTIMIZED: Memoized collapsible image component
const CollapsibleImageComponent = memo(({ node, deleteNode, selected }: any) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { src, alt } = node.attrs;
  
  // Memoize filename extraction
  const filename = useMemo(() => {
    return src ? src.split('/').pop()?.split('?')[0] || 'image' : 'image';
  }, [src]);

  const toggleExpand = useCallback(() => {
    setIsExpanded(prev => !prev);
  }, []);

  const handleDelete = useCallback(() => {
    deleteNode();
  }, [deleteNode]);

  return (
    <NodeViewWrapper className="collapsible-image-wrapper my-4">
      <div className={`border rounded-lg bg-zinc-900/50 overflow-hidden flex ${selected ? 'ring-2 ring-terminal-cyan' : ''}`}>
        {/* Drag Handle */}
        <DragHandle className="border-r border-zinc-800" />
        
        <div className="flex-1">
          {/* Header - Single row with all controls */}
          <div className="p-3 flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-terminal-cyan/10 flex items-center justify-center flex-shrink-0">
              <ImageIcon className="h-4 w-4 text-terminal-cyan" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-mono text-xs text-foreground truncate" title={filename}>
                {filename}
              </p>
              {alt && (
                <p className="font-mono text-[10px] text-muted-foreground truncate" title={alt}>
                  {alt}
                </p>
              )}
            </div>
            
            {/* Show/Hide Preview Button */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={toggleExpand}
              className="h-7 px-2 gap-1 text-muted-foreground hover:text-foreground"
            >
              {isExpanded ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
              <span className="font-mono text-[10px]">
                {isExpanded ? 'Hide' : 'Show'}
              </span>
            </Button>

            {/* Delete Button */}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handleDelete}
              className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Collapsible Content */}
          {isExpanded && (
            <div className="p-3 pt-0 flex justify-center border-t border-border/30">
              <img
                src={src}
                alt={alt || ''}
                className="max-w-full max-h-64 h-auto rounded-md border border-zinc-800"
              />
            </div>
          )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

CollapsibleImageComponent.displayName = 'CollapsibleImageComponent';

// Custom Image extension with collapsible node view
export const CollapsibleImage = Node.create({
  name: 'image',
  
  group: 'block',
  
  atom: true,
  
  draggable: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
      alt: {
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
        tag: 'img[src]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['img', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(CollapsibleImageComponent);
  },

  addCommands() {
    return {
      setImage: (options) => ({ commands }) => {
        return commands.insertContent({
          type: this.name,
          attrs: options,
        });
      },
    };
  },
});
