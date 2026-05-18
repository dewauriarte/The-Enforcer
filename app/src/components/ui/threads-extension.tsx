'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { useState, useCallback, useMemo, memo } from 'react';
import { Trash2, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';

// Threads icon (Meta's new platform)
const ThreadsIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.96-.065-1.182.408-2.256 1.33-3.022.88-.73 2.082-1.146 3.48-1.208.966-.043 1.86.043 2.674.255-.02-.886-.157-1.605-.413-2.142-.335-.704-.903-1.064-1.69-1.072-1.014.007-1.593.283-1.92.64-.37.404-.556.96-.558 1.65l-2.12-.019c.007-1.182.381-2.176 1.076-2.935.785-.857 1.96-1.313 3.498-1.357h.062c1.262.03 2.297.468 3.074 1.3.758.811 1.189 1.932 1.282 3.333l.01.168c1.097.443 1.987 1.093 2.642 1.932.943 1.21 1.308 2.722 1.086 4.5-.258 2.063-1.196 3.822-2.713 5.086-1.548 1.29-3.613 1.982-6.134 2.058-.058.001-.117.002-.175.002Zm.09-7.808c-.914.04-1.628.27-2.126.684-.499.414-.71.92-.683 1.508.027.562.262 1.03.699 1.394.49.408 1.18.605 1.928.605.085 0 .17-.002.257-.006 1.036-.056 1.826-.426 2.35-1.098.489-.628.807-1.506.943-2.608-.938-.268-1.972-.395-3.024-.395-.113 0-.227.002-.344.008v-.092Z"/>
  </svg>
);

// Extract Threads post ID from URL
function extractThreadsData(url: string): { username: string; postId: string } | null {
  // Support both threads.net and threads.com
  const pattern = /(?:threads\.net|threads\.com)\/@([^/]+)\/post\/([A-Za-z0-9_|-]+)/;
  const match = url.match(pattern);
  if (match) {
    return { username: match[1], postId: match[2] };
  }
  return null;
}

const ThreadsNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { src, title } = node.attrs;
  
  const threadsData = useMemo(() => extractThreadsData(src), [src]);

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
            <ThreadsIcon className="h-4 w-4 flex-shrink-0" />
            <span className="font-mono text-xs text-zinc-300 truncate flex-1">
              {title || (threadsData?.username ? `@${threadsData.username}` : 'Threads Post')}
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
          
          {/* Preview Card - Threads doesn't have official embed API yet */}
          {isExpanded && threadsData && (
            <div className="border-t border-zinc-800 p-3 bg-black/20">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-xs">
                    {threadsData.username.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-sm text-white truncate">@{threadsData.username}</p>
                </div>
                <a
                  href={src as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 py-1.5 px-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-full font-mono text-xs transition-all"
                >
                  View on Threads
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

ThreadsNodeView.displayName = 'ThreadsNodeView';

export const ThreadsExtension = Node.create({
  name: 'threads',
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
    return [{ tag: 'div[data-threads]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-threads': true })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ThreadsNodeView);
  },

  addCommands() {
    return {
      setThreads: (options: { src: string; title?: string }) => ({ commands }: { commands: any }) => {
        return commands.insertContent({
          type: 'threads',
          attrs: options,
        });
      },
    };
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    threads: {
      setThreads: (options: { src: string; title?: string }) => ReturnType;
    };
  }
}
