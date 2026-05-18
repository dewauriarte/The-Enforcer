'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { NodeViewWrapper, NodeViewProps, ReactNodeViewRenderer } from '@tiptap/react';
import { useState, useCallback, useMemo, memo } from 'react';
import { ChevronDown, ChevronRight, Trash2, ExternalLink, Download, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DragHandle } from '@/components/ui/drag-handle';

// File type configurations — icon, color accent, and label
const FILE_TYPES: Record<string, { icon: string; color: string; label: string }> = {
  pdf:    { icon: '📄', color: 'border-red-500/30 bg-red-500/5',    label: 'PDF' },
  doc:    { icon: '📝', color: 'border-blue-500/30 bg-blue-500/5',   label: 'DOC' },
  docx:   { icon: '📝', color: 'border-blue-500/30 bg-blue-500/5',   label: 'DOCX' },
  xls:    { icon: '📊', color: 'border-green-500/30 bg-green-500/5', label: 'XLS' },
  xlsx:   { icon: '📊', color: 'border-green-500/30 bg-green-500/5', label: 'XLSX' },
  ppt:    { icon: '📽️', color: 'border-orange-500/30 bg-orange-500/5', label: 'PPT' },
  pptx:   { icon: '📽️', color: 'border-orange-500/30 bg-orange-500/5', label: 'PPTX' },
  txt:    { icon: '📃', color: 'border-zinc-500/30 bg-zinc-500/5',   label: 'TXT' },
  csv:    { icon: '📊', color: 'border-green-500/30 bg-green-500/5', label: 'CSV' },
  default:{ icon: '📎', color: 'border-zinc-600/30 bg-zinc-600/5',   label: 'FILE' },
};

function getFileConfig(fileType: string, src: string) {
  const type = (fileType || src || '').toLowerCase();
  for (const [key, config] of Object.entries(FILE_TYPES)) {
    if (key !== 'default' && type.includes(key)) return config;
  }
  return FILE_TYPES.default;
}

// Component for rendering document in editor
const DocumentNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { src, title, fileType, fileSize } = node.attrs;
  
  const filename = useMemo(() => title || src.split('/').pop() || 'Document', [title, src]);
  const isPdf = useMemo(() => fileType?.includes('pdf') || src.endsWith('.pdf'), [fileType, src]);
  const config = useMemo(() => getFileConfig(fileType || '', src), [fileType, src]);

  const toggleExpanded = useCallback(() => setIsExpanded(prev => !prev), []);
  const handleOpenExternal = useCallback(() => window.open(src, '_blank'), [src]);
  const handleDelete = useCallback(() => deleteNode(), [deleteNode]);
  const handleDownload = useCallback(() => {
    const a = document.createElement('a');
    a.href = src;
    a.download = filename;
    a.click();
  }, [src, filename]);

  return (
    <NodeViewWrapper className="my-3" data-drag-handle>
      <div 
        className={cn(
          "border rounded-lg overflow-hidden flex transition-all duration-200",
          config.color,
          selected 
            ? "ring-2 ring-terminal-cyan shadow-lg shadow-terminal-cyan/10" 
            : "hover:border-zinc-600"
        )}
      >
        {/* Drag Handle */}
        <DragHandle className="border-r border-zinc-800/50" />
        
        <div className="flex-1 min-w-0">
          {/* Main header */}
          <div className="flex items-center gap-3 px-4 py-3">
            {/* File Icon — large and prominent */}
            <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-lg bg-zinc-800/60 border border-zinc-700/50">
              <span className="text-xl">{config.icon}</span>
            </div>

            {/* File info */}
            <div className="flex-1 min-w-0">
              <span 
                className="font-mono text-sm text-zinc-200 truncate block leading-tight"
                title={filename}
              >
                {filename}
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-mono text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                  {config.label}
                </span>
                {fileSize && (
                  <>
                    <span className="text-zinc-700">·</span>
                    <span className="font-mono text-[10px] text-zinc-500">{fileSize}</span>
                  </>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1 flex-shrink-0">
              {/* PDF Preview toggle */}
              {isPdf && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={toggleExpanded}
                  className={cn(
                    "h-7 px-2 gap-1 text-xs font-mono transition-colors",
                    isExpanded 
                      ? "text-terminal-cyan hover:text-terminal-cyan" 
                      : "text-zinc-500 hover:text-white"
                  )}
                >
                  {isExpanded ? (
                    <><EyeOff className="h-3 w-3" /><span className="hidden sm:inline">Hide</span></>
                  ) : (
                    <><Eye className="h-3 w-3" /><span className="hidden sm:inline">Preview</span></>
                  )}
                </Button>
              )}

              {/* Download */}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleDownload}
                className="h-7 w-7 text-zinc-500 hover:text-terminal-cyan hover:bg-terminal-cyan/10"
                title="Download"
              >
                <Download className="h-3.5 w-3.5" />
              </Button>

              {/* Open external */}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleOpenExternal}
                className="h-7 w-7 text-zinc-500 hover:text-white hover:bg-zinc-800"
                title="Open in new tab"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
              
              {/* Delete */}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleDelete}
                className="h-7 w-7 text-zinc-500 hover:text-red-400 hover:bg-red-400/10"
                title="Remove"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
          
          {/* PDF Preview — full width collapsible */}
          {isExpanded && isPdf && (
            <div className="border-t border-zinc-800/50 animate-in slide-in-from-top-2 duration-200">
              <iframe
                src={`${src}#toolbar=0`}
                className="w-full h-[500px] bg-white"
                title={filename}
              />
            </div>
          )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

DocumentNodeView.displayName = 'DocumentNodeView';

// Tiptap extension
export const DocumentEmbed = Node.create({
  name: 'document',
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
      fileType: {
        default: null,
      },
      fileSize: {
        default: null,
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-document]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-document': '' }),
      ['a', { href: HTMLAttributes.src, target: '_blank' }, HTMLAttributes.title || 'Document']
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(DocumentNodeView);
  },

  addCommands() {
    return {
      setDocument: (options: { src: string; title?: string; fileType?: string; fileSize?: string }) => ({ commands }) => {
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
    document: {
      setDocument: (options: { src: string; title?: string; fileType?: string; fileSize?: string }) => ReturnType;
    };
  }
}
