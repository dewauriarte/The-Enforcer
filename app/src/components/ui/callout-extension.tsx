'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent, NodeViewProps } from '@tiptap/react';
import { Info, AlertTriangle, AlertCircle, CheckCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';
import { memo, useMemo, useCallback } from 'react';

// OPTIMIZED: Memoized callout component
const CalloutNodeView = memo(({ node, deleteNode }: NodeViewProps) => {
  const { type } = node.attrs;

  const { icon, styles, label } = useMemo(() => {
    switch (type) {
      case 'warning':
        return {
          icon: <AlertTriangle className="h-5 w-5 text-yellow-500" />,
          styles: "border-yellow-600 bg-yellow-950",
          label: "Warning"
        };
      case 'error':
        return {
          icon: <AlertCircle className="h-5 w-5 text-red-500" />,
          styles: "border-red-600 bg-red-950",
          label: "Error"
        };
      case 'success':
        return {
          icon: <CheckCircle className="h-5 w-5 text-green-500" />,
          styles: "border-green-600 bg-green-950",
          label: "Success"
        };
      default: // info
        return {
          icon: <Info className="h-5 w-5 text-blue-400" />,
          styles: "border-blue-600 bg-blue-950",
          label: "Info"
        };
    }
  }, [type]);

  const handleDelete = useCallback(() => {
    deleteNode();
  }, [deleteNode]);

  return (
    <NodeViewWrapper className="my-4">
      <div className={cn("rounded-lg border overflow-hidden flex", styles)}>
        {/* Drag Handle */}
        <DragHandle className="border-r border-inherit shrink-0" />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 px-4 py-2 border-b border-inherit bg-black/20">
            <div className="shrink-0">{icon}</div>
            <span className="font-bold text-sm tracking-wide opacity-90 truncate">{label}</span>
            
            <div className="ml-auto flex items-center gap-1 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleDelete}
                className="h-6 w-6 text-zinc-400 hover:text-red-400 hover:bg-transparent"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="p-4">
            <NodeViewContent />
          </div>
        </div>
      </div>
    </NodeViewWrapper>
  );
});

CalloutNodeView.displayName = 'CalloutNodeView';

export const CalloutExtension = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+', // Allow nested blocks (paragraphs, lists, etc.)
  draggable: true,

  addAttributes() {
    return {
      type: {
        default: 'info',
        parseHTML: element => element.getAttribute('data-callout-type') || element.getAttribute('type') || 'info',
        renderHTML: attributes => {
          return {
            'data-callout-type': attributes.type || 'info',
          };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="callout"]',
      },
      {
        tag: 'div[data-callout-type]',
      }
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'callout' }), 0];
  },

  addNodeView() {
    return ReactNodeViewRenderer(CalloutNodeView);
  },

  addCommands() {
    return {
      setCallout: (attributes?: { type?: string }) => ({ commands }: { commands: any }) => {
        return commands.wrapIn(this.name, attributes || { type: 'info' });
      },
      toggleCallout: (attributes?: { type?: string }) => ({ commands }: { commands: any }) => {
        return commands.toggleWrap(this.name, attributes || { type: 'info' });
      },
    };
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    callout: {
      setCallout: (attributes?: { type?: string }) => ReturnType;
      toggleCallout: (attributes?: { type?: string }) => ReturnType;
    };
  }
}
