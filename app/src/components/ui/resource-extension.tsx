'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { NodeViewWrapper, NodeViewProps, ReactNodeViewRenderer } from '@tiptap/react';
import { useCallback, useMemo, memo } from 'react';
import { Link2, Trash2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DragHandle } from '@/components/ui/drag-handle';

// Get favicon URL for a domain
function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
  } catch {
    return '';
  }
}

// Component for rendering resource in editor
const ResourceNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const { src, title, description } = node.attrs;
  const faviconUrl = useMemo(() => getFaviconUrl(src), [src]);
  const displayTitle = useMemo(() => title || src, [title, src]);

  const handleOpenExternal = useCallback(() => window.open(src, '_blank'), [src]);
  const handleDelete = useCallback(() => deleteNode(), [deleteNode]);

  return (
    <NodeViewWrapper className="my-3">
      <div 
        className={cn(
          "border rounded-lg overflow-hidden bg-zinc-900/50 hover:bg-zinc-800/50 transition-colors flex",
          selected && "ring-2 ring-terminal-cyan"
        )}
      >
        {/* Drag Handle */}
        <DragHandle className="border-r border-zinc-800" />
        
        <div className="flex-1">
          {/* Resource card */}
          <div className="flex items-center gap-3 px-3 py-2">
          {/* Favicon or icon */}
          {faviconUrl ? (
            <img 
              src={faviconUrl} 
              alt="" 
              className="w-5 h-5 flex-shrink-0 rounded"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <Link2 className="h-5 w-5 text-terminal-cyan flex-shrink-0" />
          )}
          
          {/* Content */}
          <div className="flex-1 min-w-0">
            <a 
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-terminal-cyan hover:underline truncate block"
              title={displayTitle}
            >
              {displayTitle}
            </a>
            {description && (
              <p className="font-mono text-[10px] text-zinc-500 truncate">{description}</p>
            )}
            <p className="font-mono text-[10px] text-zinc-600 truncate">{src}</p>
          </div>
          
          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Open in new tab */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleOpenExternal}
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
        </div>
        </div>
      </div>
    </NodeViewWrapper>
  );
});

ResourceNodeView.displayName = 'ResourceNodeView';

// Tiptap extension
export const ResourceEmbed = Node.create({
  name: 'resource',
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
      description: {
        default: null,
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-resource]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-resource': '' }),
      ['a', { href: HTMLAttributes.src, target: '_blank', rel: 'noopener noreferrer' }, 
        HTMLAttributes.title || HTMLAttributes.src
      ]
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResourceNodeView);
  },

  addCommands() {
    return {
      setResource: (options: { src: string; title?: string; description?: string }) => ({ commands }) => {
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
    resource: {
      setResource: (options: { src: string; title?: string; description?: string }) => ReturnType;
    };
  }
}
