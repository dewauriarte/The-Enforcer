'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { useEffect, useRef, useState, useCallback, memo } from 'react';
import { Sigma, Trash2, Edit3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';
import katex from 'katex';

const MathNodeView = memo(({ node, updateAttributes, deleteNode, selected }: NodeViewProps) => {
  const { latex, displayMode } = node.attrs;
  const containerRef = useRef<HTMLDivElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(latex);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (containerRef.current && !isEditing) {
      try {
        katex.render(latex || '', containerRef.current, {
          displayMode: displayMode,
          throwOnError: false,
          errorColor: '#ff0033',
        });
        setError(null);
      } catch (e: any) {
        setError(e.message);
      }
    }
  }, [latex, displayMode, isEditing]);

  const handleSave = useCallback(() => {
    updateAttributes({ latex: editValue });
    setIsEditing(false);
  }, [updateAttributes, editValue]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === 'Escape') {
      setEditValue(latex);
      setIsEditing(false);
    }
  }, [handleSave, latex]);

  const handleDelete = useCallback(() => deleteNode(), [deleteNode]);
  const handleEdit = useCallback(() => setIsEditing(true), []);
  const handleCancel = useCallback(() => { setEditValue(latex); setIsEditing(false); }, [latex]);

  if (displayMode) {
    // Block mode - centered, larger
    return (
      <NodeViewWrapper className="my-4">
        <div
          className={cn(
            "relative group rounded-lg border overflow-hidden flex",
            selected ? "ring-2 ring-terminal-cyan border-terminal-cyan/50" : "border-zinc-800",
            "bg-zinc-900/30"
          )}
        >
          {/* Drag Handle */}
          <DragHandle className="border-r border-zinc-800" />
          
          <div className="flex-1">
            {/* Header */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800/50 border-b border-zinc-800">
            <Sigma className="h-3.5 w-3.5 text-purple-400" />
            <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider">Math Block</span>
            <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleEdit}
                className="h-5 w-5 text-zinc-400 hover:text-white"
              >
                <Edit3 className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleDelete}
                className="h-5 w-5 text-zinc-400 hover:text-red-400"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="p-4">
            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 font-mono text-sm text-white focus:outline-none focus:ring-1 focus:ring-terminal-cyan"
                  rows={3}
                  autoFocus
                  placeholder="Enter LaTeX (e.g., \frac{a}{b})"
                />
<div className="flex gap-2 justify-end">
                      <Button size="sm" variant="ghost" onClick={handleCancel}>
                        Cancel
                      </Button>
                      <Button size="sm" onClick={handleSave}>
                        Save
                      </Button>
                    </div>
              </div>
            ) : (
              <div
                ref={containerRef}
                className="text-center text-lg overflow-x-auto"
                onDoubleClick={handleEdit}
              />
            )}
            {error && !isEditing && (
              <p className="text-red-400 text-xs mt-2 font-mono">{error}</p>
            )}
          </div>
          </div>
        </div>
      </NodeViewWrapper>
    );
  }

  // Inline mode
  return (
    <NodeViewWrapper as="span" className="inline">
      <span
        className={cn(
          "inline-block px-1 rounded",
          selected && "bg-terminal-cyan/20"
        )}
      >
        {isEditing ? (
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleSave}
            className="bg-zinc-800 border border-zinc-600 rounded px-1 font-mono text-sm text-white focus:outline-none focus:ring-1 focus:ring-terminal-cyan"
            autoFocus
          />
        ) : (
          <span
            ref={containerRef}
            className="cursor-pointer"
            onDoubleClick={handleEdit}
          />
        )}
      </span>
    </NodeViewWrapper>
  );
});

MathNodeView.displayName = 'MathNodeView';

export const MathExtension = Node.create({
  name: 'math',
  group: 'inline',
  inline: true,
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      latex: {
        default: '',
      },
      displayMode: {
        default: false,
      },
    };
  },

  parseHTML() {
    return [
      { tag: 'span[data-type="math"]' },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes, { 'data-type': 'math' }), HTMLAttributes.latex || ''];
  },

  addNodeView() {
    return ReactNodeViewRenderer(MathNodeView);
  },

  addCommands() {
    return {
      setMath: (attrs: { latex: string; displayMode?: boolean }) => ({ commands }: { commands: any }) => {
        return commands.insertContent({
          type: 'math',
          attrs,
        });
      },
    };
  },
});

// Block math extension (display mode)
export const MathBlockExtension = Node.create({
  name: 'mathBlock',
  group: 'block',
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      latex: {
        default: '',
      },
      displayMode: {
        default: true,
      },
    };
  },

  parseHTML() {
    return [
      { tag: 'div[data-type="math-block"]' },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'math-block' }), HTMLAttributes.latex || ''];
  },

  addNodeView() {
    return ReactNodeViewRenderer(MathNodeView);
  },

  addCommands() {
    return {
      setMathBlock: (attrs: { latex: string }) => ({ commands }: { commands: any }) => {
        return commands.insertContent({
          type: 'mathBlock',
          attrs: { ...attrs, displayMode: true },
        });
      },
    };
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    math: {
      setMath: (attrs: { latex: string; displayMode?: boolean }) => ReturnType;
    };
    mathBlock: {
      setMathBlock: (attrs: { latex: string }) => ReturnType;
    };
  }
}
