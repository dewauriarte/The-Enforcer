'use client';

/**
 * EditorToolbar — Extracted toolbar with its own transaction subscription.
 * 
 * PERF: This component re-renders independently from the main RichTextEditor.
 * It subscribes to editor.on('transaction') and only re-renders when formatting
 * state actually changes. The main RichTextEditor sets shouldRerenderOnTransaction: false,
 * so it NEVER re-renders during typing/formatting — only ProseMirror updates the DOM directly.
 * 
 * Result: Word-level toolbar responsiveness.
 */

import { memo, useEffect, useReducer, useCallback, useRef, useMemo } from 'react';
import type { Editor } from '@tiptap/react';
import { 
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Code, FileCode, List, ListOrdered, Quote, 
  Type, Undo, Redo,
  Image as ImageIcon, Table as TableIcon, Link as LinkIcon,
  CheckSquare, Minus, Plus,
  Check, Trash2, RowsIcon, Columns,
  ArrowUpToLine, ArrowDownToLine, ArrowLeftToLine, ArrowRightToLine,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Palette, CircleOff, Video, Music, Youtube, FileText, Link2,
  MessageSquare, Info, AlertTriangle, AlertCircle, CheckCircle,
  ChevronsDownUp, Sigma, Share2, Music2, HelpCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip, TooltipContent, TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
  DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

// Dialog types that the toolbar can open
export type DialogType = 'image' | 'video' | 'audio' | 'youtube' | 'document' | 'resource' | 'math' | 'social' | 'music' | 'link' | 'table' | 'shortcuts';

const TEXT_COLORS = [
  // Neutrals
  { name: 'Default', color: null },
  { name: 'White', color: '#ffffff' },
  { name: 'Light Gray', color: '#d1d5db' },
  { name: 'Gray', color: '#9ca3af' },
  { name: 'Dark Gray', color: '#4b5563' },
  
  // Neon Core
  { name: 'Cyan', color: '#00f3ff' },
  { name: 'Neon Green', color: '#00ff41' },
  { name: 'Neon Red', color: '#ff0033' },
  { name: 'Cyber Yellow', color: '#ffff00' },
  { name: 'Hot Pink', color: '#ff69b4' },
  
  // Deep / Dark Core
  { name: 'Black', color: '#000000' },
  { name: 'Charcoal', color: '#171717' },
  { name: 'Midnight', color: '#0f172a' },

  // Extended Palette (Bright)
  { name: 'Blue', color: '#3b82f6' },
  { name: 'Teal', color: '#14b8a6' },
  { name: 'Emerald', color: '#10b981' },
  { name: 'Lime', color: '#84cc16' },
  { name: 'Gold', color: '#eab308' },
  { name: 'Orange', color: '#ff9500' },
  { name: 'Rose', color: '#f43f5e' },
  { name: 'Purple', color: '#a855f7' },
  { name: 'Indigo', color: '#6366f1' },

  // Deep Accents
  { name: 'Deep Red', color: '#991b1b' },
  { name: 'Crimson', color: '#be123c' },
  { name: 'Dark Orange', color: '#c2410c' },
  { name: 'Olive', color: '#4d7c0f' },
  { name: 'Forest', color: '#15803d' },
  { name: 'Deep Teal', color: '#0f766e' },
  { name: 'Navy', color: '#1d4ed8' },
  { name: 'Royal Blue', color: '#4338ca' },
  { name: 'Deep Purple', color: '#7e22ce' },
  { name: 'Plum', color: '#701a75' },
];

// Memoized ToolbarButton
const ToolbarButton = memo(function ToolbarButton({ 
  icon: Icon, label, action, isActive = false, disabled = false
}: { 
  icon: any; label: string; action: () => void; isActive?: boolean; disabled?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button" variant="ghost" size="icon-sm"
          onClick={action} disabled={disabled}
          className={cn(
            "h-7 w-7 lg:h-7 lg:w-7 max-lg:h-9 max-lg:w-9 transition-none",
            isActive && "bg-terminal-cyan/20 text-terminal-cyan",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <Icon className="h-3.5 w-3.5 max-lg:h-4 max-lg:w-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <p className="font-mono text-xs">{label}</p>
      </TooltipContent>
    </Tooltip>
  );
});

interface EditorToolbarProps {
  editor: Editor;
  onOpenDialog: (type: DialogType) => void;
  onLinkClick: () => void;
}

export const EditorToolbar = memo(function EditorToolbar({ 
  editor, onOpenDialog, onLinkClick 
}: EditorToolbarProps) {
  // PERF: This is the ONLY component that re-renders on editor transactions.
  // The main RichTextEditor does NOT re-render at all during editing.
  const [, forceUpdate] = useReducer((x: number) => x + 1, 0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    // PERF: rAF-throttled subscription — batches multiple rapid transactions
    // (e.g. fast typing triggers 5+ transactions) into a single repaint frame.
    // Without this, the toolbar re-renders on EVERY transaction (~60+ per second).
    // With rAF, it re-renders at most once per frame (~60fps).
    const handler = () => {
      if (rafRef.current) return; // Already scheduled
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        forceUpdate();
      });
    };
    editor.on('transaction', handler);
    return () => {
      editor.off('transaction', handler);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [editor]);

  // PERF: Memoized action callbacks — stable references so memo'd ToolbarButtons
  // skip re-renders when their specific isActive state hasn't changed.
  const actions = useMemo(() => ({
    toggleBold: () => editor.chain().focus().toggleBold().run(),
    toggleItalic: () => editor.chain().focus().toggleItalic().run(),
    toggleUnderline: () => editor.chain().focus().toggleUnderline().run(),
    toggleStrike: () => editor.chain().focus().toggleStrike().run(),
    toggleCode: () => editor.chain().focus().toggleCode().run(),
    toggleCodeBlock: () => editor.chain().focus().toggleCodeBlock().run(),
    toggleBulletList: () => editor.chain().focus().toggleBulletList().run(),
    toggleOrderedList: () => editor.chain().focus().toggleOrderedList().run(),
    toggleTaskList: () => editor.chain().focus().toggleTaskList().run(),
    toggleBlockquote: () => editor.chain().focus().toggleBlockquote().run(),
    toggleCollapsible: () => editor.chain().focus().toggleCollapsibleSection().run(),
    setHorizontalRule: () => editor.chain().focus().setHorizontalRule().run(),
    undo: () => editor.chain().focus().undo().run(),
    redo: () => editor.chain().focus().redo().run(),
    alignLeft: () => editor.chain().focus().setTextAlign('left').run(),
    alignCenter: () => editor.chain().focus().setTextAlign('center').run(),
    alignRight: () => editor.chain().focus().setTextAlign('right').run(),
    alignJustify: () => editor.chain().focus().setTextAlign('justify').run(),
    setParagraph: () => editor.chain().focus().setParagraph().run(),
    // Table actions
    addRowBefore: () => editor.chain().focus().addRowBefore().run(),
    addRowAfter: () => editor.chain().focus().addRowAfter().run(),
    addColBefore: () => editor.chain().focus().addColumnBefore().run(),
    addColAfter: () => editor.chain().focus().addColumnAfter().run(),
    deleteRow: () => editor.chain().focus().deleteRow().run(),
    deleteCol: () => editor.chain().focus().deleteColumn().run(),
    deleteTable: () => editor.chain().focus().deleteTable().run(),
    // Dialog openers
    openImage: () => onOpenDialog('image'),
    openVideo: () => onOpenDialog('video'),
    openAudio: () => onOpenDialog('audio'),
    openYoutube: () => onOpenDialog('youtube'),
    openDocument: () => onOpenDialog('document'),
    openResource: () => onOpenDialog('resource'),
    openTable: () => onOpenDialog('table'),
    openMath: () => onOpenDialog('math'),
    openSocial: () => onOpenDialog('social'),
    openMusic: () => onOpenDialog('music'),
    openShortcuts: () => onOpenDialog('shortcuts'),
  }), [editor, onOpenDialog]);

  const isInsideTable = editor.isActive('table');

  return (
    <>
      {/* Desktop Toolbar */}
      <div className="hidden lg:flex items-center gap-1 p-2 border-b bg-muted/30 flex-wrap">
        {/* Text Formatting */}
        <ToolbarButton icon={Bold} label="Bold (Ctrl+B)"
          action={actions.toggleBold}
          isActive={editor.isActive('bold')} />
        <ToolbarButton icon={Italic} label="Italic (Ctrl+I)"
          action={actions.toggleItalic}
          isActive={editor.isActive('italic')} />
        <ToolbarButton icon={UnderlineIcon} label="Underline (Ctrl+U)"
          action={actions.toggleUnderline}
          isActive={editor.isActive('underline')} />
        <ToolbarButton icon={Strikethrough} label="Strikethrough (Ctrl+Shift+X)"
          action={actions.toggleStrike}
          isActive={editor.isActive('strike')} />
        <ToolbarButton icon={Code} label="Inline Code"
          action={actions.toggleCode}
          isActive={editor.isActive('code')} />
        <ToolbarButton icon={FileCode} label="Code Block"
          action={actions.toggleCodeBlock}
          isActive={editor.isActive('codeBlock')} />

        {/* Text Color Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="sm" className="h-7 px-2 gap-1 font-mono text-xs">
              <Palette className="h-3.5 w-3.5" />
              <div className="w-3 h-3 rounded-sm border border-zinc-600"
                style={{ backgroundColor: editor.getAttributes('textStyle').color || 'transparent' }} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-36">
            {TEXT_COLORS.map((item) => (
              <DropdownMenuItem key={item.name}
                onClick={() => {
                  const activeEl = document.activeElement;
                  if (activeEl?.classList.contains('collapsible-title-input')) {
                    activeEl.dispatchEvent(new CustomEvent('tt-color-change', { detail: { color: item.color || 'default' } }));
                    return;
                  }
                  if (item.color) {
                    editor.chain().focus().setColor(item.color).run();
                  } else {
                    editor.chain().focus().unsetColor().run();
                  }
                }}
                className="flex items-center gap-2">
                {item.color ? (
                  <div className="w-4 h-4 rounded-sm border border-zinc-600" style={{ backgroundColor: item.color }} />
                ) : (<CircleOff className="w-4 h-4 text-muted-foreground" />)}
                <span className="font-mono text-xs">{item.name}</span>
                {editor.getAttributes('textStyle').color === item.color && <Check className="h-3 w-3 text-terminal-cyan ml-auto" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Text Size Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="sm"
              className={cn("h-7 px-2 gap-1 font-mono text-xs", editor.isActive('heading') && "bg-terminal-cyan/20 text-terminal-cyan")}>
              <Type className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">
                {editor.isActive('heading', { level: 1 }) ? 'H1' :
                 editor.isActive('heading', { level: 2 }) ? 'H2' :
                 editor.isActive('heading', { level: 3 }) ? 'H3' :
                 editor.isActive('heading', { level: 4 }) ? 'H4' :
                 editor.isActive('heading', { level: 5 }) ? 'H5' :
                 editor.isActive('heading', { level: 6 }) ? 'H6' : 'Normal'}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            {[1,2,3,4,5,6].map(level => (
              <DropdownMenuItem key={level}
                onClick={() => editor.chain().focus().toggleHeading({ level: level as 1|2|3|4|5|6 }).run()}
                className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={cn("font-mono font-bold", level <= 2 ? "text-lg" : level <= 4 ? "text-sm" : "text-xs")}>H{level}</span>
                </div>
                {editor.isActive('heading', { level }) && <Check className="h-4 w-4 text-terminal-cyan" />}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => editor.chain().focus().setParagraph().run()} className="flex items-center justify-between">
              <div className="flex items-center gap-2"><span className="font-mono text-sm">P</span><span className="font-mono text-[10px] text-muted-foreground">Normal</span></div>
              {editor.isActive('paragraph') && !editor.isActive('heading') && <Check className="h-4 w-4 text-terminal-cyan" />}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Alignment */}
        <ToolbarButton icon={AlignLeft} label="Align Left" action={actions.alignLeft} isActive={editor.isActive({ textAlign: 'left' })} />
        <ToolbarButton icon={AlignCenter} label="Align Center" action={actions.alignCenter} isActive={editor.isActive({ textAlign: 'center' })} />
        <ToolbarButton icon={AlignRight} label="Align Right" action={actions.alignRight} isActive={editor.isActive({ textAlign: 'right' })} />
        <ToolbarButton icon={AlignJustify} label="Justify" action={actions.alignJustify} isActive={editor.isActive({ textAlign: 'justify' })} />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Lists */}
        <ToolbarButton icon={List} label="Bullet List" action={actions.toggleBulletList} isActive={editor.isActive('bulletList')} />
        <ToolbarButton icon={ListOrdered} label="Numbered List" action={actions.toggleOrderedList} isActive={editor.isActive('orderedList')} />
        <ToolbarButton icon={CheckSquare} label="Task List" action={actions.toggleTaskList} isActive={editor.isActive('taskList')} />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Blocks */}
        <ToolbarButton icon={Quote} label="Quote" action={actions.toggleBlockquote} isActive={editor.isActive('blockquote')} />
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="icon-sm"
              className={cn("h-7 w-7 transition-none", editor.isActive('callout') && "bg-terminal-cyan/20 text-terminal-cyan")}>
              <MessageSquare className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40">
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleCallout({ type: 'info' }).run()}><Info className="mr-2 h-4 w-4 text-blue-400" /><span className="font-mono text-xs">Info</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleCallout({ type: 'success' }).run()}><CheckCircle className="mr-2 h-4 w-4 text-green-400" /><span className="font-mono text-xs">Success</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleCallout({ type: 'warning' }).run()}><AlertTriangle className="mr-2 h-4 w-4 text-yellow-400" /><span className="font-mono text-xs">Warning</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleCallout({ type: 'error' }).run()}><AlertCircle className="mr-2 h-4 w-4 text-red-400" /><span className="font-mono text-xs">Error</span></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <ToolbarButton icon={ChevronsDownUp} label="Collapsible Section" action={actions.toggleCollapsible} isActive={editor.isActive('collapsibleSection')} />
        <ToolbarButton icon={LinkIcon} label="Link" action={onLinkClick} isActive={editor.isActive('link')} />
        <ToolbarButton icon={ImageIcon} label="Image" action={actions.openImage} />
        <ToolbarButton icon={Video} label="Video" action={actions.openVideo} />
        <ToolbarButton icon={Music} label="Audio" action={actions.openAudio} />
        <ToolbarButton icon={Youtube} label="YouTube" action={actions.openYoutube} />
        <ToolbarButton icon={FileText} label="Document" action={actions.openDocument} />
        <ToolbarButton icon={Link2} label="Resource" action={actions.openResource} />
        <ToolbarButton icon={TableIcon} label="Table" action={actions.openTable} disabled={isInsideTable} />
        <ToolbarButton icon={Minus} label="Horizontal Rule" action={actions.setHorizontalRule} />
        <ToolbarButton icon={Sigma} label="Math Formula" action={actions.openMath} />
        <ToolbarButton icon={Share2} label="Social Media Embed" action={actions.openSocial} />
        <ToolbarButton icon={Music2} label="Music Embed" action={actions.openMusic} />

        <Separator orientation="vertical" className="h-6 mx-1" />

        <ToolbarButton icon={Undo} label="Undo (Ctrl+Z)" action={actions.undo} />
        <ToolbarButton icon={Redo} label="Redo (Ctrl+Y)" action={actions.redo} />

        <Separator orientation="vertical" className="h-6 mx-1" />

        <ToolbarButton icon={HelpCircle} label="Keyboard Shortcuts (?)" action={actions.openShortcuts} />
      </div>

      {/* Mobile Toolbar */}
      <div className="lg:hidden flex items-center gap-1.5 p-2 border-b bg-muted/30 flex-wrap">
        <ToolbarButton icon={Bold} label="Bold" action={actions.toggleBold} isActive={editor.isActive('bold')} />
        <ToolbarButton icon={Italic} label="Italic" action={actions.toggleItalic} isActive={editor.isActive('italic')} />
        <ToolbarButton icon={UnderlineIcon} label="Underline" action={actions.toggleUnderline} isActive={editor.isActive('underline')} />
        <ToolbarButton icon={Strikethrough} label="Strikethrough" action={actions.toggleStrike} isActive={editor.isActive('strike')} />
        <ToolbarButton icon={List} label="List" action={actions.toggleBulletList} isActive={editor.isActive('bulletList')} />

        <Separator orientation="vertical" className="h-8 mx-1" />

        {/* Mobile More Options */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="icon-sm" className="h-9 w-9">
              <Plus className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger><Type className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Text Size</span>
                <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                  {editor.isActive('heading', { level: 1 }) ? 'H1' : editor.isActive('heading', { level: 2 }) ? 'H2' : editor.isActive('heading', { level: 3 }) ? 'H3' : editor.isActive('heading', { level: 4 }) ? 'H4' : editor.isActive('heading', { level: 5 }) ? 'H5' : editor.isActive('heading', { level: 6 }) ? 'H6' : 'P'}
                </span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-40">
                {[1,2,3,4,5,6].map(level => (
                  <DropdownMenuItem key={level} onClick={() => editor.chain().focus().toggleHeading({ level: level as 1|2|3|4|5|6 }).run()} className="flex items-center justify-between">
                    <span className={cn("font-mono font-bold", level <= 2 ? "text-base" : "text-sm")}>H{level}</span>
                    {editor.isActive('heading', { level }) && <Check className="h-3 w-3 text-terminal-cyan" />}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => editor.chain().focus().setParagraph().run()} className="flex items-center justify-between">
                  <span className="font-mono text-xs">Normal</span>
                  {editor.isActive('paragraph') && !editor.isActive('heading') && <Check className="h-3 w-3 text-terminal-cyan" />}
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            
            <DropdownMenuSub>
              <DropdownMenuSubTrigger><AlignLeft className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Alignment</span></DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-36">
                {[{icon: AlignLeft, label: 'Left', val: 'left'}, {icon: AlignCenter, label: 'Center', val: 'center'}, {icon: AlignRight, label: 'Right', val: 'right'}, {icon: AlignJustify, label: 'Justify', val: 'justify'}].map(a => (
                  <DropdownMenuItem key={a.val} onClick={() => editor.chain().focus().setTextAlign(a.val).run()} className="flex items-center justify-between">
                    <div className="flex items-center"><a.icon className="mr-2 h-3.5 w-3.5" /><span className="font-mono text-xs">{a.label}</span></div>
                    {editor.isActive({ textAlign: a.val }) && <Check className="h-3 w-3 text-terminal-cyan" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSub>
              <DropdownMenuSubTrigger><Palette className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Text Color</span></DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-36">
                {TEXT_COLORS.map(item => (
                  <DropdownMenuItem key={item.name} onClick={() => item.color ? editor.chain().focus().setColor(item.color).run() : editor.chain().focus().unsetColor().run()} className="flex items-center gap-2">
                    {item.color ? <div className="w-4 h-4 rounded-sm border border-zinc-600" style={{ backgroundColor: item.color }} /> : <CircleOff className="w-4 h-4 text-muted-foreground" />}
                    <span className="font-mono text-xs">{item.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleCode().run()} className="flex items-center justify-between">
              <div className="flex items-center"><Code className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Inline Code</span></div>
              {editor.isActive('code') && <Check className="h-3 w-3 text-terminal-cyan" />}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleCodeBlock().run()} className="flex items-center justify-between">
              <div className="flex items-center"><FileCode className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Code Block</span></div>
              {editor.isActive('codeBlock') && <Check className="h-3 w-3 text-terminal-cyan" />}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleOrderedList().run()} className="flex items-center justify-between">
              <div className="flex items-center"><ListOrdered className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Numbered List</span></div>
              {editor.isActive('orderedList') && <Check className="h-3 w-3 text-terminal-cyan" />}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleTaskList().run()} className="flex items-center justify-between">
              <div className="flex items-center"><CheckSquare className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Task List</span></div>
              {editor.isActive('taskList') && <Check className="h-3 w-3 text-terminal-cyan" />}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().toggleBlockquote().run()} className="flex items-center justify-between">
              <div className="flex items-center"><Quote className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Quote</span></div>
              {editor.isActive('blockquote') && <Check className="h-3 w-3 text-terminal-cyan" />}
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />

            <DropdownMenuSub>
              <DropdownMenuSubTrigger><MessageSquare className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Callout</span></DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-40">
                <DropdownMenuItem onClick={() => editor.chain().focus().toggleCallout({ type: 'info' }).run()}><Info className="mr-2 h-4 w-4 text-blue-400" /><span className="font-mono text-xs">Info</span></DropdownMenuItem>
                <DropdownMenuItem onClick={() => editor.chain().focus().toggleCallout({ type: 'success' }).run()}><CheckCircle className="mr-2 h-4 w-4 text-green-400" /><span className="font-mono text-xs">Success</span></DropdownMenuItem>
                <DropdownMenuItem onClick={() => editor.chain().focus().toggleCallout({ type: 'warning' }).run()}><AlertTriangle className="mr-2 h-4 w-4 text-yellow-400" /><span className="font-mono text-xs">Warning</span></DropdownMenuItem>
                <DropdownMenuItem onClick={() => editor.chain().focus().toggleCallout({ type: 'error' }).run()}><AlertCircle className="mr-2 h-4 w-4 text-red-400" /><span className="font-mono text-xs">Error</span></DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuItem onClick={() => editor.chain().focus().toggleCollapsibleSection().run()}>
              <ChevronsDownUp className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Collapsible Section</span>
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem onClick={onLinkClick}><LinkIcon className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Insert Link</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOpenDialog('image')}><ImageIcon className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Insert Image</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOpenDialog('video')}><Video className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Insert Video</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOpenDialog('audio')}><Music className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Insert Audio</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOpenDialog('youtube')}><Youtube className="mr-2 h-4 w-4 text-red-500" /><span className="font-mono text-xs">Insert YouTube</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOpenDialog('document')}><FileText className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Insert Document</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOpenDialog('resource')}><Link2 className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Insert Resource</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOpenDialog('table')} disabled={isInsideTable}><TableIcon className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Insert Table</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Horizontal Rule</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOpenDialog('math')}><Sigma className="mr-2 h-4 w-4 text-purple-400" /><span className="font-mono text-xs">Math Formula</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOpenDialog('social')}><Share2 className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Social Media</span></DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOpenDialog('music')}><Music2 className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Music Embed</span></DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem onClick={() => onOpenDialog('shortcuts')}><HelpCircle className="mr-2 h-4 w-4" /><span className="font-mono text-xs">Keyboard Shortcuts</span></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="h-6 mx-1" />

        <ToolbarButton icon={Undo} label="Undo" action={actions.undo} />
        <ToolbarButton icon={Redo} label="Redo" action={actions.redo} />
      </div>

      {/* Table Toolbar */}
      {isInsideTable && (
        <div className="flex items-center gap-1 px-2 py-1.5 border-b bg-zinc-900/80 flex-wrap">
          <span className="font-mono text-[10px] text-terminal-cyan font-bold mr-2 uppercase tracking-wide">Table</span>
          
          <div className="flex items-center gap-0.5 bg-zinc-800/50 rounded p-0.5">
            <Tooltip><TooltipTrigger asChild><Button type="button" variant="ghost" size="icon-sm" onClick={actions.addRowBefore} className="h-6 w-6 hover:bg-terminal-cyan/20"><ArrowUpToLine className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent side="bottom"><p className="font-mono text-xs">Add row above</p></TooltipContent></Tooltip>
            <Tooltip><TooltipTrigger asChild><Button type="button" variant="ghost" size="icon-sm" onClick={actions.addRowAfter} className="h-6 w-6 hover:bg-terminal-cyan/20"><ArrowDownToLine className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent side="bottom"><p className="font-mono text-xs">Add row below</p></TooltipContent></Tooltip>
          </div>

          <div className="flex items-center gap-0.5 bg-zinc-800/50 rounded p-0.5">
            <Tooltip><TooltipTrigger asChild><Button type="button" variant="ghost" size="icon-sm" onClick={actions.addColBefore} className="h-6 w-6 hover:bg-terminal-cyan/20"><ArrowLeftToLine className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent side="bottom"><p className="font-mono text-xs">Add column left</p></TooltipContent></Tooltip>
            <Tooltip><TooltipTrigger asChild><Button type="button" variant="ghost" size="icon-sm" onClick={actions.addColAfter} className="h-6 w-6 hover:bg-terminal-cyan/20"><ArrowRightToLine className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent side="bottom"><p className="font-mono text-xs">Add column right</p></TooltipContent></Tooltip>
          </div>

          <Separator orientation="vertical" className="h-5 mx-1" />

          <div className="flex items-center gap-0.5 bg-zinc-800/50 rounded p-0.5">
            <Tooltip><TooltipTrigger asChild><Button type="button" variant="ghost" size="icon-sm" onClick={actions.deleteRow} className="h-6 w-6 text-orange-400 hover:text-orange-300 hover:bg-orange-500/20"><RowsIcon className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent side="bottom"><p className="font-mono text-xs">Delete row</p></TooltipContent></Tooltip>
            <Tooltip><TooltipTrigger asChild><Button type="button" variant="ghost" size="icon-sm" onClick={actions.deleteCol} className="h-6 w-6 text-orange-400 hover:text-orange-300 hover:bg-orange-500/20"><Columns className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent side="bottom"><p className="font-mono text-xs">Delete column</p></TooltipContent></Tooltip>
          </div>

          <Separator orientation="vertical" className="h-5 mx-1" />

          <Tooltip><TooltipTrigger asChild><Button type="button" variant="outline" size="sm" onClick={actions.addRowAfter} className="h-6 px-2 gap-1 text-xs border-terminal-cyan/50 hover:bg-terminal-cyan/20 hover:border-terminal-cyan"><Plus className="h-3 w-3" /><span className="font-mono">Row</span></Button></TooltipTrigger><TooltipContent side="bottom"><p className="font-mono text-xs">Quick add row</p></TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button type="button" variant="outline" size="sm" onClick={actions.addColAfter} className="h-6 px-2 gap-1 text-xs border-terminal-cyan/50 hover:bg-terminal-cyan/20 hover:border-terminal-cyan"><Plus className="h-3 w-3" /><span className="font-mono">Col</span></Button></TooltipTrigger><TooltipContent side="bottom"><p className="font-mono text-xs">Quick add column</p></TooltipContent></Tooltip>

          <div className="flex-1" />

          <Tooltip><TooltipTrigger asChild><Button type="button" variant="ghost" size="sm" onClick={actions.deleteTable} className="h-6 px-2 gap-1 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5" /><span className="hidden sm:inline font-mono">Delete Table</span></Button></TooltipTrigger><TooltipContent side="bottom"><p className="font-mono text-xs">Delete entire table</p></TooltipContent></Tooltip>
        </div>
      )}
    </>
  );
});
