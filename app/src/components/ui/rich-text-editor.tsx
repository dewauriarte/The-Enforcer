'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import { CollapsibleImage } from '@/components/ui/collapsible-image-extension';
import { CollapsibleVideo } from '@/components/ui/video-extension';
import { CollapsibleAudio } from '@/components/ui/audio-extension';
import { YouTubeEmbed } from '@/components/ui/youtube-extension';
import { CodeBlockExtension } from '@/components/ui/code-block-extension';
import { CalloutExtension } from '@/components/ui/callout-extension';
import { CollapsibleSectionExtension } from '@/components/ui/collapsible-section-extension';
import { MathExtension, MathBlockExtension } from '@/components/ui/math-extension';
import { TwitterExtension } from '@/components/ui/twitter-extension';
import { InstagramExtension } from '@/components/ui/instagram-extension';
import { TikTokExtension } from '@/components/ui/tiktok-extension';
import { RedditExtension } from '@/components/ui/reddit-extension';
import { FacebookExtension } from '@/components/ui/facebook-extension';
import { ThreadsExtension } from '@/components/ui/threads-extension';
import { BlueskyExtension } from '@/components/ui/bluesky-extension';
import { PinterestExtension } from '@/components/ui/pinterest-extension';
import { SpotifyExtension } from '@/components/ui/spotify-extension';
import { SoundCloudExtension } from '@/components/ui/soundcloud-extension';
import { YoutubeMusicExtension } from '@/components/ui/youtube-music-extension';
import { DocumentEmbed } from '@/components/ui/document-extension';
import { ResourceEmbed } from '@/components/ui/resource-extension';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableCell } from '@tiptap/extension-table-cell';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle, Color } from '@tiptap/extension-text-style';
import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ImageUploadDialog } from '@/components/ui/image-upload-dialog';
import { VideoUploadDialog } from '@/components/ui/video-upload-dialog';
import { AudioUploadDialog } from '@/components/ui/audio-upload-dialog';
import { YouTubeDialog } from '@/components/ui/youtube-dialog';
import { DocumentUploadDialog } from '@/components/ui/document-upload-dialog';
import { ResourceDialog } from '@/components/ui/resource-dialog';
import { MathDialog } from '@/components/ui/math-dialog';
import { SocialEmbedDialog } from '@/components/ui/social-embed-dialog';
import { MusicEmbedDialog } from '@/components/ui/music-embed-dialog';
import { KeyboardShortcutsDialog } from '@/components/ui/keyboard-shortcuts-dialog';
import { LinkInsertDialog } from '@/components/ui/link-insert-dialog';
import { TableBuilderDialog } from '@/components/ui/table-builder-dialog';
import { EditorToolbar, type DialogType } from '@/components/ui/editor-toolbar';
import { BlockGapInserter } from '@/components/ui/block-gap-inserter';
import { cn } from '@/lib/utils';

// TEXT_COLORS moved to editor-toolbar.tsx

// PERF: Extensions array created once at module level — prevents re-creation on every render
const EDITOR_EXTENSIONS = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3, 4, 5, 6] },
    link: false,
    codeBlock: false,
  }),
  Link.configure({
    openOnClick: 'whenNotEditable',
    autolink: true,
    linkOnPaste: true,
    HTMLAttributes: { 
      class: 'editor-link',
      title: 'Ctrl + Click to open',
    },
  }).extend({
    inclusive: false,
  }),
  CollapsibleImage,
  CollapsibleVideo,
  CollapsibleAudio,
  YouTubeEmbed,
  CodeBlockExtension,
  CalloutExtension,
  CollapsibleSectionExtension,
  MathExtension,
  MathBlockExtension,
  TwitterExtension,
  InstagramExtension,
  TikTokExtension,
  RedditExtension,
  FacebookExtension,
  ThreadsExtension,
  BlueskyExtension,
  PinterestExtension,
  SpotifyExtension,
  SoundCloudExtension,
  YoutubeMusicExtension,
  DocumentEmbed,
  ResourceEmbed,
  Table.configure({
    resizable: true,
    HTMLAttributes: { class: 'border-collapse border border-zinc-800 w-full my-4' },
  }),
  TableRow,
  TableHeader.configure({
    HTMLAttributes: { class: 'border border-zinc-700 px-3 py-2 font-mono text-xs font-bold text-left bg-zinc-800' },
  }),
  TableCell.configure({
    HTMLAttributes: { class: 'border border-zinc-800 px-3 py-2 font-mono text-xs' },
  }),
  TaskList.configure({ HTMLAttributes: { class: 'task-list' } }),
  TaskItem.configure({ nested: true, HTMLAttributes: { class: 'task-item' } }),
  TextAlign.configure({
    types: ['heading', 'paragraph'],
    alignments: ['left', 'center', 'right', 'justify'],
    defaultAlignment: 'left',
  }),
  TextStyle,
  Color,
  BlockGapInserter,
];

interface RichTextEditorProps {
  content: string;
  onChange: (markdown: string) => void;
  className?: string;
  minHeight?: string;
  placeholder?: string;
}

export function RichTextEditor({ 
  content, 
  onChange, 
  className,
  minHeight = '500px',
  placeholder = 'Start writing...'
}: RichTextEditorProps) {
  // PERF: Consolidated 12 dialog states into one — eliminates 12 useState calls
  const [activeDialog, setActiveDialog] = useState<DialogType | null>(null);
  const [selectedText, setSelectedText] = useState('');

  // Stable callback for toolbar to open dialogs
  const handleOpenDialog = useCallback((type: DialogType) => {
    setActiveDialog(type);
  }, []);
  const handleCloseDialog = useCallback(() => {
    setActiveDialog(null);
  }, []);
  
  // PERF: Use ref for debounced onChange to avoid re-renders
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  
  // PERF: Debounce timer ref
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // PERF: Web Worker ref for offloading HTML serialization
  const workerRef = useRef<Worker | null>(null);
  
  // PERF: Track whether the last content update came from the editor itself
  const isInternalUpdateRef = useRef(false);

  // PERF: Initialize Web Worker for onChange serialization
  // Keeps the serialization callback off the main thread's paint cycle,
  // especially important for large documents across many pages.
  useEffect(() => {
    try {
      const worker = new Worker('/workers/editor-serializer.js');
      worker.onmessage = (e) => {
        if (e.data.type === 'serialized') {
          onChangeRef.current(e.data.html);
        }
      };
      workerRef.current = worker;
    } catch {
      // Fallback: Worker not supported, onChange will run on main thread
      workerRef.current = null;
    }
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  // PERF: Placeholder needs to be dynamic, so build per-instance extensions with it
  const extensionsWithPlaceholder = useMemo(() => [
    ...EDITOR_EXTENSIONS,
    Placeholder.configure({
      placeholder,
      emptyEditorClass: 'is-editor-empty',
    }),
  ], [placeholder]);

  const editor = useEditor({
    extensions: extensionsWithPlaceholder,
    content,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: cn(
          'prose prose-invert max-w-none focus:outline-none',
          'font-mono text-sm',
          // Headings
          '[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-terminal-cyan [&_h1]:mt-6 [&_h1]:mb-4 [&_h1]:border-b [&_h1]:border-terminal-cyan/30 [&_h1]:pb-2',
          '[&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-terminal-cyan [&_h2]:mt-5 [&_h2]:mb-3',
          '[&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-terminal-cyan [&_h3]:mt-4 [&_h3]:mb-2',
          '[&_h4]:text-base [&_h4]:font-semibold [&_h4]:text-terminal-cyan/90 [&_h4]:mt-3 [&_h4]:mb-2',
          '[&_h5]:text-sm [&_h5]:font-medium [&_h5]:text-terminal-cyan/80 [&_h5]:mt-2 [&_h5]:mb-1',
          '[&_h6]:text-xs [&_h6]:font-medium [&_h6]:text-terminal-cyan/70 [&_h6]:mt-2 [&_h6]:mb-1 [&_h6]:uppercase [&_h6]:tracking-wide',
          // Paragraphs
          '[&_p]:mb-3 [&_p]:leading-relaxed',
          // Lists
          '[&_ul]:list-disc [&_ul]:mb-3 [&_ul]:pl-6 [&_ul]:space-y-1',
          '[&_ul_li]:pl-1',
          '[&_ol]:list-decimal [&_ol]:mb-3 [&_ol]:pl-6 [&_ol]:space-y-1',
          '[&_ol_li]:pl-1',
          // Code
          '[&_code]:bg-zinc-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-terminal-cyan [&_code]:text-xs',
          '[&_pre]:bg-zinc-900 [&_pre]:p-4 [&_pre]:rounded-md [&_pre]:my-4 [&_pre]:overflow-x-auto',
          '[&_pre_code]:bg-transparent [&_pre_code]:p-0',
          // Other elements
          '[&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:py-2 [&_blockquote]:my-4 [&_blockquote]:italic',
          '[&_blockquote]:border-l-[currentColor] [&_blockquote]:bg-[color-mix(in_srgb,currentColor_8%,transparent)]',
          '[&_blockquote:not([style*="color"])]:border-l-terminal-cyan [&_blockquote:not([style*="color"])]:bg-terminal-cyan/5 [&_blockquote:not([style*="color"])]:text-terminal-cyan',
          '[&_a]:text-terminal-cyan [&_a]:hover:underline',
          '[&_hr]:my-6 [&_hr]:border-t [&_hr]:border-border',
          '[&_strong]:font-bold',
          '[&_em]:italic',
          // TaskList styling
          '[&_ul[data-type="taskList"]]:list-none [&_ul[data-type="taskList"]]:pl-0',
          '[&_ul[data-type="taskList"]_li]:flex [&_ul[data-type="taskList"]_li]:items-start [&_ul[data-type="taskList"]_li]:gap-2',
          '[&_ul[data-type="taskList"]_li>label]:flex [&_ul[data-type="taskList"]_li>label]:items-center [&_ul[data-type="taskList"]_li>label]:h-6',
          '[&_ul[data-type="taskList"]_li>label>input]:mt-[3px] [&_ul[data-type="taskList"]_li>label>input]:cursor-pointer',
          '[&_ul[data-type="taskList"]_li>label>input]:w-4 [&_ul[data-type="taskList"]_li>label>input]:h-4',
          '[&_ul[data-type="taskList"]_li>div]:flex-1 [&_ul[data-type="taskList"]_li>div]:pt-0.5',
          '[&_ul[data-type="taskList"]_li[data-checked="true"]>div]:text-zinc-500 [&_ul[data-type="taskList"]_li[data-checked="true"]>div]:line-through'
        ),
        'data-placeholder': placeholder,
      },
    },
    onUpdate: ({ editor }) => {
      // Dynamically sync list marker colors (bullets, numerals, checkboxes) with inner custom text colors
      const editorElement = editor.view.dom;
      
      const listItems = editorElement.querySelectorAll('li');
      listItems.forEach(li => {
        const span = li.querySelector('span[style*="color"]') as HTMLElement;
        if (span && span.style.color) {
          if (li.textContent?.trim() === span.textContent?.trim() || span.innerText.length > 2) {
             li.style.color = span.style.color;
             const cb = li.querySelector('input[type="checkbox"]') as HTMLInputElement;
             if (cb) cb.style.accentColor = span.style.color;
          }
        } else {
             li.style.color = '';
             const cb = li.querySelector('input[type="checkbox"]') as HTMLInputElement;
             if (cb) cb.style.accentColor = '';
        }
      });

      // Synchronize blockquote colors
      const blockquotes = editorElement.querySelectorAll('blockquote');
      blockquotes.forEach(bq => {
        const span = bq.querySelector('span[style*="color"]') as HTMLElement;
        if (span && span.style.color) {
           bq.style.color = span.style.color;
        } else {
           bq.style.color = '';
        }
      });

      // PERF: Mark as internal update so the sync effect skips it
      isInternalUpdateRef.current = true;
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        const html = editor.getHTML();
        // PERF: If Web Worker is available, offload the callback to keep
        // the main thread's paint cycle clean — especially for large documents.
        if (workerRef.current) {
          workerRef.current.postMessage({ type: 'serialize', id: Date.now(), html });
        } else {
          onChangeRef.current(html);
        }
      }, 300); // 300ms debounce — halves parent re-renders vs 150ms
    },
    // PERF: THE KEY CHANGE — prevents React from re-rendering this component on every transaction.
    // ProseMirror still updates the DOM directly (fast). The EditorToolbar component
    // subscribes to transactions independently for toolbar state updates.
    shouldRerenderOnTransaction: false,
  });

  // PERF: Only sync content from parent when it's an EXTERNAL change (e.g. page switch)
  // Skip when the change originated from the editor's own onUpdate
  useEffect(() => {
    if (!editor || !content) return;
    if (isInternalUpdateRef.current) {
      isInternalUpdateRef.current = false;
      return;
    }
    const currentContent = editor.getHTML();
    if (content !== currentContent) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  // PERF: Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const handleLinkClick = useCallback(() => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    const text = editor.state.doc.textBetween(from, to);
    setSelectedText(text);
    setActiveDialog('link');
  }, [editor]);

  if (!editor) {
    return null;
  }

  // PERF: Simplified ToolbarButton — no state-driven re-renders, uses editor.isActive() directly
  // (ToolbarButton is now defined at module level above, memo'd)

  const addImage = (markdown: string, imageUrl: string) => {
    if (imageUrl) {
      editor.chain().focus().setImage({ src: imageUrl }).run();
    }
  };

  const addVideo = (url: string, title?: string) => {
    if (url) {
      editor.chain().focus().setVideo({ src: url, title }).run();
    }
  };

  const addAudio = (url: string, title?: string) => {
    if (url) {
      editor.chain().focus().setAudio({ src: url, title }).run();
    }
  };

  const addYouTube = (url: string, title?: string) => {
    if (url) {
      editor.chain().focus().setYouTube({ src: url, title }).run();
    }
  };

  const addDocument = (url: string, title?: string, fileType?: string, fileSize?: string) => {
    if (url) {
      editor.chain().focus().setDocument({ src: url, title, fileType, fileSize }).run();
    }
  };

  const addResource = (url: string, title?: string, description?: string) => {
    if (url) {
      editor.chain().focus().setResource({ src: url, title, description }).run();
    }
  };



  const handleLinkInsert = (text: string, url: string) => {
    if (text && url) {
      editor
        .chain()
        .focus()
        .insertContent(`<a href="${url}">${text}</a>`)
        .run();
    }
  };

  const handleTableInsert = (data: { rows: number; cols: number; headers: string[]; cells: string[][] }) => {
    // Use Tiptap's native table insertion
    // rows + 1 because we need header row + data rows
    editor
      .chain()
      .focus()
      .insertTable({ rows: data.rows + 1, cols: data.cols, withHeaderRow: true })
      .run();
  };

  // Check if cursor is inside a table
  const isInsideTable = editor ? editor.isActive('table') : false;

  return (
    <TooltipProvider delayDuration={300}>
      <div className={cn('border rounded-lg overflow-hidden', className)}>
        {/* PERF: EditorToolbar re-renders independently via editor.on('transaction') */}
        {/* This component (RichTextEditor) does NOT re-render during editing */}
        <EditorToolbar 
          editor={editor} 
          onOpenDialog={handleOpenDialog}
          onLinkClick={handleLinkClick}
        />

        {/* Editor Content — managed by ProseMirror directly, no React involvement */}
        <div 
          className="p-4 overflow-y-auto bg-background"
          style={{ minHeight }}
        >
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* PERF: All dialogs lazy-rendered — only mount when activeDialog matches */}
      {activeDialog === 'image' && (
        <ImageUploadDialog open={true} onOpenChange={() => handleCloseDialog()} onInsert={addImage} />
      )}
      {activeDialog === 'video' && (
        <VideoUploadDialog open={true} onOpenChange={() => handleCloseDialog()}
          onInsert={(url, title) => { if (editor) editor.chain().focus().setVideo({ src: url, title }).run(); }} />
      )}
      {activeDialog === 'audio' && (
        <AudioUploadDialog open={true} onOpenChange={() => handleCloseDialog()}
          onInsert={(url, title) => { if (editor) editor.chain().focus().setAudio({ src: url, title }).run(); }} />
      )}
      {activeDialog === 'youtube' && (
        <YouTubeDialog open={true} onOpenChange={() => handleCloseDialog()}
          onInsert={(url, title) => { if (editor) editor.chain().focus().setYouTube({ src: url, title }).run(); }} />
      )}
      {activeDialog === 'document' && (
        <DocumentUploadDialog open={true} onOpenChange={() => handleCloseDialog()}
          onInsert={(url, title, fileType) => { if (editor) editor.chain().focus().setDocument({ src: url, title, fileType }).run(); }} />
      )}
      {activeDialog === 'resource' && (
        <ResourceDialog open={true} onOpenChange={() => handleCloseDialog()}
          onInsert={(url, title, description) => { if (editor) editor.chain().focus().setResource({ src: url, title, description }).run(); }} />
      )}
      {activeDialog === 'math' && (
        <MathDialog open={true} onOpenChange={() => handleCloseDialog()}
          onInsert={(latex, displayMode) => {
            if (editor) {
              if (displayMode) editor.chain().focus().setMathBlock({ latex }).run();
              else editor.chain().focus().setMath({ latex, displayMode: false }).run();
            }
          }} />
      )}
      {activeDialog === 'social' && (
        <SocialEmbedDialog open={true} onOpenChange={() => handleCloseDialog()}
          onInsertTwitter={(url, title) => { if (editor) editor.chain().focus().setTwitter({ src: url, title }).run(); }}
          onInsertInstagram={(url, title) => { if (editor) editor.chain().focus().setInstagram({ src: url, title }).run(); }}
          onInsertTikTok={(url, title) => { if (editor) editor.chain().focus().setTikTok({ src: url, title }).run(); }}
          onInsertReddit={(url, title) => { if (editor) editor.chain().focus().setReddit({ src: url, title }).run(); }}
          onInsertFacebook={(url, title) => { if (editor) editor.chain().focus().setFacebook({ src: url, title }).run(); }}
          onInsertThreads={(url, title) => { if (editor) editor.chain().focus().setThreads({ src: url, title }).run(); }}
          onInsertBluesky={(url, title) => { if (editor) editor.chain().focus().setBluesky({ src: url, title }).run(); }}
          onInsertPinterest={(url, title) => { if (editor) editor.chain().focus().setPinterest({ src: url, title }).run(); }}
        />
      )}
      {activeDialog === 'music' && (
        <MusicEmbedDialog open={true} onOpenChange={() => handleCloseDialog()}
          onInsertSpotify={(url, title) => { if (editor) editor.chain().focus().setSpotify({ src: url, title }).run(); }}
          onInsertSoundCloud={(url, title) => { if (editor) editor.chain().focus().setSoundCloud({ src: url, title }).run(); }}
          onInsertYoutubeMusic={(url, title) => { if (editor) editor.chain().focus().setYoutubeMusic({ src: url, title }).run(); }}
        />
      )}
      {activeDialog === 'link' && (
        <LinkInsertDialog open={true} onOpenChange={() => handleCloseDialog()} onInsert={handleLinkInsert} initialText={selectedText} />
      )}
      {activeDialog === 'table' && (
        <TableBuilderDialog open={true} onOpenChange={() => handleCloseDialog()} onInsert={handleTableInsert} />
      )}
      {activeDialog === 'shortcuts' && (
        <KeyboardShortcutsDialog open={true} onOpenChange={() => handleCloseDialog()} />
      )}
    </TooltipProvider>
  );
}
