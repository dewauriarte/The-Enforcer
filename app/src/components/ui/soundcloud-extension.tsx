'use client';

import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { useState, useCallback, useMemo, memo } from 'react';
import { Trash2, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DragHandle } from '@/components/ui/drag-handle';

// SoundCloud icon
const SoundCloudIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M1.175 12.225c-.051 0-.094.046-.101.1l-.233 2.154.233 2.105c.007.058.05.098.101.098.05 0 .09-.04.099-.098l.255-2.105-.27-2.154c0-.057-.045-.1-.09-.1m-.899.828c-.06 0-.091.037-.104.094L0 14.479l.165 1.308c0 .055.045.094.09.094s.089-.045.104-.104l.21-1.319-.21-1.334c0-.061-.044-.09-.09-.09m1.83-1.229c-.061 0-.12.045-.12.104l-.21 2.563.225 2.458c0 .06.045.12.119.12.061 0 .105-.061.121-.12l.254-2.474-.254-2.548c-.016-.06-.061-.12-.121-.12m.945-.089c-.075 0-.135.06-.15.135l-.193 2.64.21 2.544c.016.077.075.138.149.138.075 0 .135-.061.15-.15l.24-2.532-.24-2.623c0-.075-.06-.135-.135-.135m1.155.36c-.005-.09-.075-.149-.159-.149-.09 0-.158.06-.164.149l-.217 2.43.2 2.563c0 .09.075.157.165.157.074 0 .148-.068.148-.158l.227-2.563-.227-2.444m.9-.631c-.09 0-.165.075-.18.181l-.21 2.563.227 2.563c.015.09.075.165.18.165.09 0 .164-.075.18-.18l.24-2.548-.24-2.578c-.015-.09-.09-.165-.18-.165m.96-.449c-.102 0-.18.075-.195.195l-.195 2.578.21 2.548c0 .12.075.195.195.195.104 0 .18-.075.195-.195l.24-2.548-.24-2.592c-.015-.105-.09-.18-.21-.18m.959-.41c-.12 0-.195.091-.21.21l-.24 2.578.225 2.563c.015.12.105.21.21.21.119 0 .209-.09.224-.209l.254-2.565-.254-2.587c-.015-.12-.105-.21-.224-.21m.975-.229c-.135 0-.225.104-.24.225l-.224 2.617.224 2.534c.015.135.105.225.24.225.119 0 .224-.09.239-.225l.254-2.534-.254-2.617c-.015-.135-.119-.24-.239-.24m1.005.179c-.016-.15-.12-.255-.256-.255-.135 0-.24.105-.255.256l-.24 2.633.24 2.518c.015.149.12.255.255.255.135 0 .24-.105.256-.256l.27-2.518-.27-2.633m1.815-.66c-.06-.045-.135-.074-.225-.074-.09 0-.165.029-.225.074-.105.06-.165.165-.18.285l-.21 2.558.194 2.534c.016.135.075.24.181.3.06.03.135.06.21.06.09 0 .165-.03.226-.075.119-.06.179-.165.195-.285l.225-2.534-.24-2.558c-.015-.12-.06-.225-.165-.285m1.065 3.79c.06-.045.105-.135.12-.225l.24-2.535-.255-2.843c0-.09-.045-.18-.12-.225-.044-.03-.105-.06-.165-.06-.06 0-.12.03-.165.06-.06.045-.105.135-.12.225l-.24 2.843.24 2.534c.016.091.06.181.12.226.046.03.105.06.165.06.061 0 .121-.03.165-.06m1.245-3.916c-.12-.09-.255-.075-.36 0-.105.075-.165.195-.165.315l-.225 2.834.24 2.488c0 .12.06.24.165.315.045.03.105.06.18.06.06 0 .12-.015.165-.045.12-.09.195-.21.195-.329l.255-2.489-.255-2.834c0-.12-.074-.24-.195-.315m1.185-.391c-.165-.12-.375-.09-.51.046-.09.074-.149.194-.149.328l-.211 3.225.211 2.458c0 .12.06.255.149.33.076.06.165.09.256.09.074 0 .15-.016.209-.061.12-.074.195-.209.195-.359l.225-2.458-.225-3.225c0-.134-.074-.269-.165-.358m6.555 3.344c-.27 0-.524.045-.765.134-.165-1.815-1.695-3.239-3.585-3.239-.45 0-.885.09-1.275.24-.15.061-.195.12-.21.24v6.375c.015.135.12.24.255.255h5.58c1.32 0 2.4-1.08 2.4-2.399 0-1.32-1.08-2.399-2.4-2.399"/>
  </svg>
);

// Extract SoundCloud URL - we'll use oEmbed for iframe src
function getSoundCloudEmbedUrl(url: string): string {
  // SoundCloud requires using their oEmbed or widget API
  // For simplicity, we use their widget with the track URL encoded
  return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true`;
}

const SoundCloudNodeView = memo(({ node, deleteNode, selected }: NodeViewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { src, title } = node.attrs;
  
  const embedUrl = useMemo(() => getSoundCloudEmbedUrl(src), [src]);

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
          <SoundCloudIcon className="h-4 w-4 text-orange-500 flex-shrink-0" />
          <span className="font-mono text-xs text-zinc-300 truncate flex-1">
            {title || 'SoundCloud'}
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
        {isExpanded && embedUrl && (
          <div className="border-t border-zinc-800">
            <iframe
              width="100%"
              height="166"
              scrolling="no"
              frameBorder="no"
              allow="autoplay"
              src={embedUrl}
              className="rounded-b-lg"
            />
          </div>
        )}
        </div>
      </div>
    </NodeViewWrapper>
  );
});

SoundCloudNodeView.displayName = 'SoundCloudNodeView';

export const SoundCloudExtension = Node.create({
  name: 'soundcloud',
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
    return [{ tag: 'div[data-soundcloud]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-soundcloud': true })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(SoundCloudNodeView);
  },

  addCommands() {
    return {
      setSoundCloud: (options: { src: string; title?: string }) => ({ commands }: { commands: any }) => {
        return commands.insertContent({
          type: 'soundcloud',
          attrs: options,
        });
      },
    };
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    soundcloud: {
      setSoundCloud: (options: { src: string; title?: string }) => ReturnType;
    };
  }
}
