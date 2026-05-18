'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { NodeViewWrapper, NodeViewProps, ReactNodeViewRenderer } from '@tiptap/react';
import { useState, memo, useCallback, useMemo } from 'react';
import { Music, ChevronDown, ChevronRight, Trash2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DragHandle } from '@/components/ui/drag-handle';

// OPTIMIZED: Memoized audio component
const AudioNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { src, title } = node.attrs;
  
  // Memoize filename extraction
  const filename = useMemo(() => {
    return title || src?.split('/').pop() || 'Audio';
  }, [title, src]);

  const toggleExpand = useCallback(() => {
    setIsExpanded(prev => !prev);
  }, []);

  const openInNewTab = useCallback(() => {
    window.open(src, '_blank');
  }, [src]);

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
            <Music className="h-4 w-4 text-green-400 flex-shrink-0" />
            <span className="font-mono text-xs text-zinc-300 truncate flex-1" title={filename}>
              {filename}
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

            {/* Open in new tab */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={openInNewTab}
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
          
          {/* Audio player - collapsible */}
          {isExpanded && (
            <div className="p-3 border-t border-zinc-800">
              <audio 
                src={src}
                controls
                className="w-full"
                preload="metadata"
              >
                Your browser does not support the audio element.
              </audio>
            </div>
          )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

AudioNodeView.displayName = 'AudioNodeView';

// Tiptap extension
export const CollapsibleAudio = Node.create({
  name: 'audio',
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
        tag: 'audio[src]',
      },
      {
        tag: 'div[data-audio]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['audio', mergeAttributes(HTMLAttributes, { controls: true })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(AudioNodeView);
  },

  addCommands() {
    return {
      setAudio: (options: { src: string; title?: string }) => ({ commands }) => {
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
    audio: {
      setAudio: (options: { src: string; title?: string }) => ReturnType;
    };
  }
}
