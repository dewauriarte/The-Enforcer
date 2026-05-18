'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

export function MarkdownGuide() {
  const [isOpen, setIsOpen] = useState(false);

  const examples = [
    {
      category: 'Text Formatting',
      items: [
        { syntax: '**bold text**', result: 'bold text', desc: 'Bold' },
        { syntax: '*italic text*', result: 'italic text', desc: 'Italic' },
        { syntax: '~~strikethrough~~', result: 'strikethrough', desc: 'Strikethrough' },
        { syntax: '`inline code`', result: 'inline code', desc: 'Inline code' },
      ],
    },
    {
      category: 'Headers',
      items: [
        { syntax: '# H1', result: '', desc: 'Heading 1' },
        { syntax: '## H2', result: '', desc: 'Heading 2' },
        { syntax: '### H3', result: '', desc: 'Heading 3' },
      ],
    },
    {
      category: 'Lists',
      items: [
        { syntax: '- Item 1\n- Item 2', result: '', desc: 'Bullet list' },
        { syntax: '1. Item 1\n2. Item 2', result: '', desc: 'Numbered list' },
        { syntax: '- [ ] Task\n- [x] Done', result: '', desc: 'Task list' },
      ],
    },
    {
      category: 'Links & Images',
      items: [
        { syntax: '[text](url)', result: '', desc: 'Link' },
        { syntax: '![alt](image.jpg)', result: '', desc: 'Image' },
      ],
    },
    {
      category: 'Blocks',
      items: [
        { syntax: '> Quote text', result: '', desc: 'Blockquote' },
        { syntax: '```js\ncode\n```', result: '', desc: 'Code block' },
        { syntax: '---', result: '', desc: 'Horizontal rule' },
      ],
    },
    {
      category: 'Tables',
      items: [
        { 
          syntax: '| Col 1 | Col 2 |\n|-------|-------|\n| A     | B     |', 
          result: '', 
          desc: 'Table' 
        },
      ],
    },
  ];

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="border-t">
        <CollapsibleTrigger asChild>
          <Button 
            variant="ghost" 
            className="w-full justify-between font-mono text-xs h-8 px-2 rounded-none hover:bg-accent"
          >
            <div className="flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Markdown Quick Reference</span>
            </div>
            {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="p-4 bg-muted/30 space-y-4 max-h-64 overflow-y-auto">
            {examples.map((section) => (
              <div key={section.category}>
                <h4 className="font-mono text-xs font-bold text-terminal-cyan mb-2">
                  {section.category}
                </h4>
                <div className="space-y-1.5">
                  {section.items.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <code className="bg-zinc-800 px-2 py-1 rounded font-mono text-[10px] flex-1 whitespace-pre">
                        {item.syntax}
                      </code>
                      <span className="font-mono text-[10px] text-muted-foreground flex-shrink-0 w-24">
                        {item.desc}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="pt-2 border-t">
              <p className="font-mono text-[10px] text-muted-foreground">
                💡 Tip: Use toolbar buttons above or keyboard shortcuts for quick formatting
              </p>
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
