'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface KeyboardShortcutsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Shortcut key component for visual consistency
function Key({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd className={cn(
      "inline-flex items-center justify-center",
      "min-w-[1.5rem] h-6 px-1.5",
      "text-[10px] font-mono font-medium uppercase",
      "bg-zinc-800 border border-zinc-700 rounded",
      "text-zinc-300 shadow-sm",
      className
    )}>
      {children}
    </kbd>
  );
}

// Shortcut row component
function ShortcutRow({ keys, description }: { keys: string[]; description: string }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-xs text-zinc-400 font-mono">{description}</span>
      <div className="flex items-center gap-1">
        {keys.map((key, index) => (
          <span key={index} className="flex items-center gap-1">
            <Key>{key}</Key>
            {index < keys.length - 1 && <span className="text-zinc-600 text-xs">+</span>}
          </span>
        ))}
      </div>
    </div>
  );
}

// Section header component
function SectionHeader({ title }: { title: string }) {
  return (
    <h3 className="text-xs font-mono font-bold text-terminal-cyan uppercase tracking-wide mb-2 mt-4 first:mt-0">
      {title}
    </h3>
  );
}

export function KeyboardShortcutsDialog({
  open,
  onOpenChange,
}: KeyboardShortcutsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto bg-zinc-950 border-zinc-800" fullScreenOnMobile>
        <DialogHeader>
          <DialogTitle className="font-mono text-lg text-terminal-cyan flex items-center gap-2">
            <span className="text-xl">?</span>
            Keyboard Shortcuts
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          {/* Left Column */}
          <div>
            {/* Text Formatting */}
            <SectionHeader title="Text Formatting" />
            <div className="space-y-0.5">
              <ShortcutRow keys={['Ctrl', 'B']} description="Bold" />
              <ShortcutRow keys={['Ctrl', 'I']} description="Italic" />
              <ShortcutRow keys={['Ctrl', 'U']} description="Underline" />
              <ShortcutRow keys={['Ctrl', '`']} description="Inline Code" />
              <ShortcutRow keys={['Ctrl', 'Shift', 'X']} description="Strikethrough" />
            </div>

            <Separator className="my-4 bg-zinc-800" />

            {/* Headings */}
            <SectionHeader title="Headings" />
            <div className="space-y-0.5">
              <ShortcutRow keys={['Ctrl', 'Alt', '1']} description="Heading 1" />
              <ShortcutRow keys={['Ctrl', 'Alt', '2']} description="Heading 2" />
              <ShortcutRow keys={['Ctrl', 'Alt', '3']} description="Heading 3" />
              <ShortcutRow keys={['Ctrl', 'Alt', '4']} description="Heading 4" />
              <ShortcutRow keys={['Ctrl', 'Alt', '5']} description="Heading 5" />
              <ShortcutRow keys={['Ctrl', 'Alt', '6']} description="Heading 6" />
              <ShortcutRow keys={['Ctrl', 'Alt', '0']} description="Normal Text" />
            </div>

            <Separator className="my-4 bg-zinc-800" />

            {/* Lists */}
            <SectionHeader title="Lists" />
            <div className="space-y-0.5">
              <ShortcutRow keys={['Ctrl', 'Shift', '8']} description="Bullet List" />
              <ShortcutRow keys={['Ctrl', 'Shift', '7']} description="Numbered List" />
              <ShortcutRow keys={['Ctrl', 'Shift', '9']} description="Task List" />
              <ShortcutRow keys={['Tab']} description="Indent Item" />
              <ShortcutRow keys={['Shift', 'Tab']} description="Outdent Item" />
            </div>
          </div>

          {/* Right Column */}
          <div>
            {/* Blocks */}
            <SectionHeader title="Blocks" />
            <div className="space-y-0.5">
              <ShortcutRow keys={['Ctrl', 'Shift', 'B']} description="Blockquote" />
              <ShortcutRow keys={['Ctrl', 'Alt', 'C']} description="Code Block" />
              <ShortcutRow keys={['---']} description="Horizontal Rule" />
            </div>

            <Separator className="my-4 bg-zinc-800" />

            {/* Links & Media */}
            <SectionHeader title="Links & Media" />
            <div className="space-y-0.5">
              <ShortcutRow keys={['Ctrl', 'K']} description="Insert Link" />
            </div>

            <Separator className="my-4 bg-zinc-800" />

            {/* History */}
            <SectionHeader title="History" />
            <div className="space-y-0.5">
              <ShortcutRow keys={['Ctrl', 'Z']} description="Undo" />
              <ShortcutRow keys={['Ctrl', 'Y']} description="Redo" />
              <ShortcutRow keys={['Ctrl', 'Shift', 'Z']} description="Redo (Alt)" />
            </div>

            <Separator className="my-4 bg-zinc-800" />

            {/* Navigation */}
            <SectionHeader title="Navigation" />
            <div className="space-y-0.5">
              <ShortcutRow keys={['Enter']} description="New Paragraph" />
              <ShortcutRow keys={['Shift', 'Enter']} description="Line Break" />
              <ShortcutRow keys={['Ctrl', 'Enter']} description="Exit Block" />
            </div>

            <Separator className="my-4 bg-zinc-800" />

            {/* Selection */}
            <SectionHeader title="Selection" />
            <div className="space-y-0.5">
              <ShortcutRow keys={['Ctrl', 'A']} description="Select All" />
            </div>
          </div>
        </div>

        {/* Footer note */}
        <div className="mt-6 pt-4 border-t border-zinc-800">
          <p className="text-[10px] text-zinc-500 font-mono text-center">
            On Mac, use <Key className="mx-1">Cmd</Key> instead of <Key className="mx-1">Ctrl</Key>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
