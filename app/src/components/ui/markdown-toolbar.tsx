'use client';

import { useState } from 'react';
import { 
  Bold, 
  Italic, 
  Code, 
  List, 
  ListOrdered, 
  Quote, 
  Link as LinkIcon,
  Heading1,
  Heading2,
  Heading3,
  Table,
  Image,
  Minus,
  HelpCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ImageUploadDialog } from '@/components/ui/image-upload-dialog';
import { TableBuilderDialog } from '@/components/ui/table-builder-dialog';

interface MarkdownToolbarProps {
  onFormat: (type: string, wrap?: { before: string; after: string }) => void;
  onInsertMarkdown?: (markdown: string) => void;
}

export function MarkdownToolbar({ onFormat, onInsertMarkdown }: MarkdownToolbarProps) {
  const [showHelp, setShowHelp] = useState(false);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [showTableDialog, setShowTableDialog] = useState(false);

  const examples = [
    {
      category: 'Text Formatting',
      items: [
        { syntax: '**bold text**', desc: 'Bold (Ctrl+B)' },
        { syntax: '*italic text*', desc: 'Italic (Ctrl+I)' },
        { syntax: '~~strikethrough~~', desc: 'Strikethrough' },
        { syntax: '`inline code`', desc: 'Code (Ctrl+`)' },
      ],
    },
    {
      category: 'Headers',
      items: [
        { syntax: '# H1', desc: 'Heading 1 (Ctrl+1)' },
        { syntax: '## H2', desc: 'Heading 2 (Ctrl+2)' },
        { syntax: '### H3', desc: 'Heading 3 (Ctrl+3)' },
      ],
    },
    {
      category: 'Lists',
      items: [
        { syntax: '- Item 1', desc: 'Bullet (Ctrl+L)' },
        { syntax: '1. Item 1', desc: 'Numbered (Ctrl+Shift+L)' },
        { syntax: '- [ ] Task', desc: 'Task list' },
      ],
    },
    {
      category: 'Links & Images',
      items: [
        { syntax: '[text](url)', desc: 'Link (Ctrl+K)' },
        { syntax: '![alt](image.jpg)', desc: 'Image (Ctrl+Shift+I)' },
      ],
    },
    {
      category: 'Blocks',
      items: [
        { syntax: '> Quote text', desc: 'Quote (Ctrl+Q)' },
        { syntax: '```js\ncode\n```', desc: 'Code block' },
        { syntax: '---', desc: 'Horizontal rule' },
      ],
    },
    {
      category: 'Tables',
      items: [
        { 
          syntax: '| Col 1 | Col 2 |\n|-------|-------|\n| A     | B     |', 
          desc: 'Table' 
        },
      ],
    },
  ];

  const tools = [
    // Text formatting
    {
      icon: Bold,
      label: 'Bold',
      shortcut: 'Ctrl+B',
      action: () => onFormat('bold', { before: '**', after: '**' }),
    },
    {
      icon: Italic,
      label: 'Italic',
      shortcut: 'Ctrl+I',
      action: () => onFormat('italic', { before: '*', after: '*' }),
    },
    {
      icon: Code,
      label: 'Inline Code',
      shortcut: 'Ctrl+`',
      action: () => onFormat('code', { before: '`', after: '`' }),
    },
    { separator: true },
    
    // Headers
    {
      icon: Heading1,
      label: 'Header 1',
      shortcut: 'Ctrl+1',
      action: () => onFormat('h1', { before: '# ', after: '' }),
    },
    {
      icon: Heading2,
      label: 'Header 2',
      shortcut: 'Ctrl+2',
      action: () => onFormat('h2', { before: '## ', after: '' }),
    },
    {
      icon: Heading3,
      label: 'Header 3',
      shortcut: 'Ctrl+3',
      action: () => onFormat('h3', { before: '### ', after: '' }),
    },
    { separator: true },
    
    // Lists
    {
      icon: List,
      label: 'Bullet List',
      shortcut: 'Ctrl+L',
      action: () => onFormat('ul', { before: '- ', after: '' }),
    },
    {
      icon: ListOrdered,
      label: 'Numbered List',
      shortcut: 'Ctrl+Shift+L',
      action: () => onFormat('ol', { before: '1. ', after: '' }),
    },
    { separator: true },
    
    // Blocks
    {
      icon: Quote,
      label: 'Quote',
      shortcut: 'Ctrl+Q',
      action: () => onFormat('quote', { before: '> ', after: '' }),
    },
    {
      icon: LinkIcon,
      label: 'Link',
      shortcut: 'Ctrl+K',
      action: () => onFormat('link', { before: '[', after: '](url)' }),
    },
    {
      icon: Image,
      label: 'Image',
      shortcut: 'Ctrl+Shift+I',
      action: () => setShowImageDialog(true),
    },
    {
      icon: Table,
      label: 'Table',
      shortcut: '',
      action: () => setShowTableDialog(true),
    },
    { separator: true },
    {
      icon: Minus,
      label: 'Horizontal Rule',
      shortcut: '',
      action: () => onFormat('hr', { before: '\n---\n', after: '' }),
    },
  ];

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex items-center gap-1 p-2 border-b bg-muted/30 flex-wrap">
        {tools.map((tool, index) => {
          if ('separator' in tool) {
            return (
              <Separator 
                key={`sep-${index}`} 
                orientation="vertical" 
                className="h-6 mx-1" 
              />
            );
          }

          const Icon = tool.icon;
          return (
            <Tooltip key={tool.label}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={tool.action}
                  className="h-7 w-7 hover:bg-accent"
                  type="button"
                >
                  <Icon className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p className="font-mono text-xs">
                  {tool.label}
                  {tool.shortcut && (
                    <span className="ml-2 text-muted-foreground">
                      {tool.shortcut}
                    </span>
                  )}
                </p>
              </TooltipContent>
            </Tooltip>
          );
        })}
        
        {/* Help Button */}
        <div className="ml-auto">
          <Popover open={showHelp} onOpenChange={setShowHelp}>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-7 w-7 hover:bg-accent"
                    type="button"
                  >
                    <HelpCircle className="h-3.5 w-3.5 text-terminal-cyan" />
                  </Button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p className="font-mono text-xs">Markdown Guide</p>
              </TooltipContent>
            </Tooltip>
            
            <PopoverContent 
              className="w-[500px] max-h-[500px] overflow-y-auto" 
              side="bottom" 
              align="end"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b pb-2">
                  <HelpCircle className="h-4 w-4 text-terminal-cyan" />
                  <h3 className="font-mono text-sm font-bold text-terminal-cyan">
                    Markdown Quick Reference
                  </h3>
                </div>
                
                {examples.map((section) => (
                  <div key={section.category}>
                    <h4 className="font-mono text-xs font-bold text-terminal-cyan mb-2">
                      {section.category}
                    </h4>
                    <div className="space-y-2">
                      {section.items.map((item, idx) => (
                        <div key={idx} className="flex flex-col gap-1">
                          <code className="bg-zinc-800 px-2 py-1.5 rounded font-mono text-[11px] whitespace-pre block">
                            {item.syntax}
                          </code>
                          <span className="font-mono text-[10px] text-muted-foreground pl-2">
                            → {item.desc}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                
                <div className="pt-2 border-t">
                  <p className="font-mono text-[10px] text-muted-foreground">
                    💡 Tip: Use the toolbar buttons or keyboard shortcuts for quick formatting
                  </p>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Image Upload Dialog */}
      <ImageUploadDialog
        open={showImageDialog}
        onOpenChange={setShowImageDialog}
        onInsert={(markdown) => {
          onInsertMarkdown?.(markdown);
        }}
      />

      {/* Table Builder Dialog */}
      <TableBuilderDialog
        open={showTableDialog}
        onOpenChange={setShowTableDialog}
        onInsert={(data) => {
          // Convert table data to markdown format
          let markdown = '\n';
          markdown += '| ' + data.headers.join(' | ') + ' |\n';
          markdown += '|' + data.headers.map(() => '-------').join('|') + '|\n';
          data.cells.forEach(row => {
            const rowData = row.map((cell, i) => cell || `Cell ${i + 1}`);
            markdown += '| ' + rowData.join(' | ') + ' |\n';
          });
          markdown += '\n';
          onInsertMarkdown?.(markdown);
        }}
      />
    </TooltipProvider>
  );
}
