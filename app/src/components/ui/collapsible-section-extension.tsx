'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent, NodeViewProps } from '@tiptap/react';
import { useState, memo, useCallback, useEffect } from 'react';
import { ChevronRight, ChevronDown, GripVertical, Copy, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// OPTIMIZED: Memoized collapsible section component
const CollapsibleSectionNodeView = memo(({ node, updateAttributes, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copied, setCopied] = useState(false);
  const { title, color = 'default', textColor = 'default' } = node.attrs;

  useEffect(() => {
    const handleColorChange = (e: CustomEvent) => {
      const activeEl = document.activeElement;
      if (activeEl?.classList.contains('collapsible-title-input')) {
        // Map hex codes from the main toolbar or just pass string. Our text rules are named.
        const c = e.detail.color;
        // Map common hex to our names
        const nameMap: Record<string, string> = {
          '#00f3ff': 'cyan',
          '#00ff41': 'green',
          '#ffff00': 'yellow',
          '#ff0033': 'red',
          '#a855f7': 'purple',
          'default': 'default'
        };
        const resolvedColor = nameMap[c] || c;
        updateAttributes({ textColor: resolvedColor });
      }
    };
    window.addEventListener('tt-color-change', handleColorChange as EventListener);
    return () => window.removeEventListener('tt-color-change', handleColorChange as EventListener);
  }, [updateAttributes]);

  const handleTitleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    updateAttributes({ title: e.target.value });
  }, [updateAttributes]);

  const toggleExpand = useCallback(() => {
    setIsExpanded(prev => !prev);
  }, []);

  const copyContent = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(node.textContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [node.textContent]);

  const themeObj = {
    default: { border: 'ring-zinc-800', bgOuter: 'bg-transparent', bgHeaderOpen: 'bg-zinc-800/70', bgHeaderClosed: 'bg-zinc-800/40 hover:bg-zinc-800/60', accent: 'border-l-terminal-cyan/20' },
    black: { border: 'ring-zinc-800', bgOuter: 'bg-black', bgHeaderOpen: 'bg-zinc-900', bgHeaderClosed: 'bg-black hover:bg-zinc-900', accent: 'border-l-zinc-700' },
    zinc: { border: 'ring-zinc-700', bgOuter: 'bg-zinc-900', bgHeaderOpen: 'bg-zinc-800', bgHeaderClosed: 'bg-zinc-900 hover:bg-zinc-800', accent: 'border-l-terminal-cyan/20' },
    blue: { border: 'ring-blue-600', bgOuter: 'bg-blue-950', bgHeaderOpen: 'bg-blue-900', bgHeaderClosed: 'bg-blue-950 hover:bg-blue-900', accent: 'border-l-blue-400/30' },
    green: { border: 'ring-emerald-600', bgOuter: 'bg-emerald-950', bgHeaderOpen: 'bg-emerald-900', bgHeaderClosed: 'bg-emerald-950 hover:bg-emerald-900', accent: 'border-l-emerald-400/30' },
    red: { border: 'ring-rose-600', bgOuter: 'bg-rose-950', bgHeaderOpen: 'bg-rose-900', bgHeaderClosed: 'bg-rose-950 hover:bg-rose-900', accent: 'border-l-rose-400/30' },
    yellow: { border: 'ring-amber-600', bgOuter: 'bg-amber-950', bgHeaderOpen: 'bg-amber-900', bgHeaderClosed: 'bg-amber-950 hover:bg-amber-900', accent: 'border-l-amber-400/30' },
    purple: { border: 'ring-purple-600', bgOuter: 'bg-purple-950', bgHeaderOpen: 'bg-purple-900', bgHeaderClosed: 'bg-purple-950 hover:bg-purple-900', accent: 'border-l-purple-400/30' },
  };
  const theme = themeObj[color as keyof typeof themeObj] || themeObj.default;
  
  const titleColorMap = {
    default: isExpanded ? "text-zinc-50" : "text-zinc-400",
    cyan: "text-terminal-cyan drop-shadow-[0_0_5px_rgba(0,243,255,0.4)]",
    green: "text-green-400 drop-shadow-[0_0_5px_rgba(74,222,128,0.4)]",
    yellow: "text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.4)]",
    red: "text-red-400 drop-shadow-[0_0_5px_rgba(248,113,113,0.4)]",
    purple: "text-purple-400 drop-shadow-[0_0_5px_rgba(192,132,252,0.4)]",
  };
  const activeTitleColor = titleColorMap[textColor as keyof typeof titleColorMap] || titleColorMap.default;

  return (
    <NodeViewWrapper className="my-3" data-drag-handle>
      <div 
        className={cn(
          "rounded-lg overflow-hidden transition-all duration-200 ring-1",
          theme.bgOuter,
          selected 
            ? "ring-2 ring-terminal-cyan shadow-lg shadow-terminal-cyan/5" 
            : `${theme.border} hover:ring-zinc-500`
        )}
      >
        {/* Header */}
        <div 
          className={cn(
            "flex flex-wrap items-center gap-x-2 gap-y-2 px-3 py-2.5 transition-colors group border-b border-black/20",
            isExpanded 
              ? theme.bgHeaderOpen
              : theme.bgHeaderClosed
          )}
        >
          {/* Drag indicator & Toggle (clickable area) */}
          <div 
            className="flex items-center gap-2 cursor-pointer pr-1 flex-shrink-0"
            onClick={toggleExpand}
          >
            <GripVertical className="h-3.5 w-3.5 text-zinc-600 flex-shrink-0 cursor-grab active:cursor-grabbing" />
            <div className={cn(
              "text-terminal-cyan transition-transform duration-200 flex-shrink-0",
              isExpanded && "rotate-0"
            )}>
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </div>
          </div>
          
          {/* Editable title via Native Input (Bug-proof) */}
          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            placeholder="Untitled Section"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              e.stopPropagation(); // Stop proseMirror from matching shortcuts
              if (e.key === 'Enter') {
                e.preventDefault();
                (e.target as HTMLElement).blur();
              }
            }}
            style={{ 
              color: textColor === 'default' ? undefined 
                : textColor === 'cyan' ? '#00f3ff' 
                : textColor === 'green' ? '#4ade80' 
                : textColor === 'yellow' ? '#facc15' 
                : textColor === 'red' ? '#f87171' 
                : '#c084fc',
              textShadow: textColor !== 'default' ? `0 0 8px ${textColor === 'cyan' ? 'rgba(0,243,255,0.4)' : textColor === 'green' ? 'rgba(74,222,128,0.4)' : textColor === 'yellow' ? 'rgba(250,204,21,0.4)' : textColor === 'red' ? 'rgba(248,113,113,0.4)' : 'rgba(192,132,252,0.4)'}` : undefined
             }}
            className={cn(
              "collapsible-title-input",
              "flex-1 min-w-[120px] bg-transparent border-none outline-none font-mono text-sm font-semibold rounded px-1 -mx-1",
              "focus:bg-black/30 focus:ring-1 focus:ring-white/30",
              "transition-all placeholder:text-zinc-600",
              textColor === 'default' && (isExpanded ? "text-zinc-50" : "text-zinc-400")
            )}
          />

          {/* Action Buttons */}
          <div className="flex items-center gap-1 flex-wrap sm:gap-1.5 opacity-100 transition-opacity flex-shrink-0 ml-auto justify-end">
            {!isExpanded && (
              <span className="font-mono text-[10px] text-zinc-500 mr-2 flex-shrink-0 hidden sm:inline-block">
                collapsed
              </span>
            )}
            
            {/* Extended Color Palette Array */}
            <div className="flex gap-1.5 sm:gap-2 sm:mr-2 sm:pr-3 sm:border-r border-black/30 items-center">
               <span className="text-[9px] text-zinc-500 font-bold tracking-widest uppercase origin-bottom hidden lg:inline-block">Bg</span>
               <div className="flex gap-1" title="Background Color">
                  {(['default', 'black', 'zinc', 'blue', 'green', 'yellow', 'red', 'purple'] as const).map(c => {
                    const bg = c === 'default' ? 'bg-zinc-800' : c === 'black' ? 'bg-black' : c === 'zinc' ? 'bg-zinc-500' : c === 'blue' ? 'bg-blue-500' : c === 'green' ? 'bg-emerald-500' : c === 'yellow' ? 'bg-amber-500' : c === 'red' ? 'bg-rose-500' : 'bg-purple-500';
                    return (
                      <button key={c} title={`Block Bg: ${c}`} onClick={(e) => { e.stopPropagation(); updateAttributes({ color: c }); }} 
                              className={cn("w-2.5 h-2.5 rounded-full border border-black/50 transition-transform hover:scale-150 flex-shrink-0", 
                                       bg, color === c && "ring-1 ring-white ring-offset-1 ring-offset-zinc-800 scale-125")} />
                    );
                  })}
               </div>
               
               <span className="text-[9px] text-zinc-500 font-bold tracking-widest uppercase origin-bottom ml-1 hidden lg:inline-block">Txt</span>
               <div className="flex gap-1 ml-1" title="Title Color">
                  {(['default', 'cyan', 'green', 'yellow', 'red', 'purple'] as const).map(c => {
                    const bg = c === 'default' ? 'bg-white' : c === 'cyan' ? 'bg-terminal-cyan' : c === 'green' ? 'bg-green-400' : c === 'yellow' ? 'bg-yellow-400' : c === 'red' ? 'bg-red-400' : 'bg-purple-400';
                    return (
                      <button key={c} title={`Title Color: ${c}`} onClick={(e) => { e.stopPropagation(); updateAttributes({ textColor: c }); }} 
                              className={cn("w-2.5 h-2.5 rounded-none border border-black/50 transition-transform hover:scale-150 rotate-45 flex-shrink-0", 
                                       bg, textColor === c && "ring-1 ring-white ring-offset-1 ring-offset-zinc-800 scale-125")} />
                    );
                  })}
               </div>
            </div>

            <button
              onClick={copyContent}
              className="p-1.5 rounded bg-black/20 hover:bg-black/40 text-zinc-400 hover:text-white transition-colors"
              title="Copy text"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); deleteNode(); }}
              className="p-1.5 rounded bg-black/20 hover:bg-red-900/60 text-zinc-400 hover:text-red-400 transition-colors"
              title="Delete section"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Content area — animated reveal */}
        <div className={cn(
          "transition-all duration-200 ease-in-out",
          isExpanded 
            ? "max-h-[4000px] opacity-100" 
            : "max-h-0 opacity-0 overflow-hidden"
        )}>
          <div className={cn("px-4 py-3 border-l-2 ml-3", theme.accent)}>
            <NodeViewContent className="collapsible-content" />
          </div>
        </div>
      </div>
    </NodeViewWrapper>
  );
});

CollapsibleSectionNodeView.displayName = 'CollapsibleSectionNodeView';

export const CollapsibleSectionExtension = Node.create({
  name: 'collapsibleSection',
  group: 'block',
  content: 'block+',
  draggable: true,

  addAttributes() {
    return {
      title: {
        default: 'Click to expand',
      },
      color: {
        default: 'default',
      },
      textColor: {
        default: 'default',
      }
    };
  },

  parseHTML() {
    return [
      { 
        tag: 'details[data-type="collapsible-section"]',
        contentElement: 'div.collapsible-content',
        getAttrs: (element) => {
          const summary = element.querySelector('summary');
          return {
            title: summary ? summary.textContent : element.getAttribute('title') || 'Click to expand',
            color: element.getAttribute('data-color') || 'default',
            textColor: element.getAttribute('data-text-color') || 'default',
          };
        }
      },
      { 
        tag: 'div[data-type="collapsible-section"]',
        contentElement: 'div.collapsible-content' 
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'details', 
      mergeAttributes(HTMLAttributes, { 
        'data-type': 'collapsible-section', 
        'data-color': HTMLAttributes.color || 'default', 
        'data-text-color': HTMLAttributes.textColor || 'default',
        open: 'true' 
      }), 
      ['summary', {}, HTMLAttributes.title || 'Section'],
      ['div', { class: 'collapsible-content' }, 0]
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(CollapsibleSectionNodeView);
  },

  addCommands() {
    return {
      setCollapsibleSection: (attributes?: { title?: string }) => ({ commands }: { commands: any }) => {
        return commands.wrapIn(this.name, attributes || { title: 'Click to expand' });
      },
      toggleCollapsibleSection: (attributes?: { title?: string }) => ({ commands }: { commands: any }) => {
        return commands.toggleWrap(this.name, attributes || { title: 'Click to expand' });
      },
    };
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    collapsibleSection: {
      setCollapsibleSection: (attributes?: { title?: string }) => ReturnType;
      toggleCollapsibleSection: (attributes?: { title?: string }) => ReturnType;
    };
  }
}
