'use client';

import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import { useState, memo, useCallback, useMemo } from 'react';
import { Check, Copy, Code, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DragHandle } from '@/components/ui/drag-handle';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

const lowlight = createLowlight(common);

// All supported languages from lowlight/common
const LANGUAGES = [
  { id: '', label: 'Plain Text' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'python', label: 'Python' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'json', label: 'JSON' },
  { id: 'bash', label: 'Bash' },
  { id: 'sql', label: 'SQL' },
  { id: 'xml', label: 'XML' },
  { id: 'yaml', label: 'YAML' },
  { id: 'markdown', label: 'Markdown' },
  { id: 'java', label: 'Java' },
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
  { id: 'csharp', label: 'C#' },
  { id: 'go', label: 'Go' },
  { id: 'rust', label: 'Rust' },
  { id: 'php', label: 'PHP' },
  { id: 'ruby', label: 'Ruby' },
  { id: 'swift', label: 'Swift' },
  { id: 'kotlin', label: 'Kotlin' },
  { id: 'dart', label: 'Dart' },
];

// Memoized code block component with language selector + line numbers
const CodeBlockView = memo(({ node, updateAttributes, extension }: any) => {
  const [copied, setCopied] = useState(false);
  const language = node.attrs.language || '';

  const handleCopy = useCallback(() => {
    const code = node.textContent;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [node.textContent]);

  const handleLanguageChange = useCallback((lang: string) => {
    updateAttributes({ language: lang });
  }, [updateAttributes]);

  const displayLabel = useMemo(() => {
    const found = LANGUAGES.find(l => l.id === language);
    return found ? found.label : language || 'Plain Text';
  }, [language]);

  // Count lines for line numbers
  const lineCount = useMemo(() => {
    const text = node.textContent || '';
    return Math.max(text.split('\n').length, 1);
  }, [node.textContent]);

  return (
    <NodeViewWrapper className="relative my-4 group" data-drag-handle>
      <div className={cn(
        "rounded-lg border border-zinc-800 bg-zinc-950 overflow-hidden flex",
        "hover:border-zinc-700 transition-colors duration-200"
      )}>
        {/* Drag Handle */}
        <DragHandle className="border-r border-zinc-800 bg-zinc-900" />
        
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-900/80 border-b border-zinc-800">
            {/* Language Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  type="button" variant="ghost" size="sm"
                  className="h-6 px-2 gap-1.5 text-xs font-mono text-zinc-400 hover:text-terminal-cyan hover:bg-zinc-800"
                >
                  <Code className="h-3 w-3" />
                  <span>{displayLabel}</span>
                  <ChevronDown className="h-2.5 w-2.5 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                align="start" 
                className="w-40 max-h-64 overflow-y-auto"
              >
                {LANGUAGES.map((lang, i) => (
                  <DropdownMenuItem
                    key={lang.id}
                    onClick={() => handleLanguageChange(lang.id)}
                    className={cn(
                      "font-mono text-xs",
                      language === lang.id && "text-terminal-cyan bg-terminal-cyan/10"
                    )}
                  >
                    {lang.label}
                    {language === lang.id && (
                      <Check className="h-3 w-3 text-terminal-cyan ml-auto" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Copy Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className={cn(
                "h-6 px-2 text-xs gap-1.5 font-mono",
                copied 
                  ? "text-green-400 hover:text-green-400" 
                  : "text-zinc-500 hover:text-white hover:bg-zinc-800"
              )}
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span className="hidden sm:inline">Copy</span>
                </>
              )}
            </Button>
          </div>

          {/* Code Content with line numbers */}
          <div className="flex">
            {/* Line Numbers */}
            <div 
              className="flex flex-col items-end px-3 py-4 select-none border-r border-zinc-800/50 bg-zinc-900/30 font-mono"
              aria-hidden="true"
            >
              {Array.from({ length: lineCount }, (_, i) => (
                <span 
                  key={i} 
                  className="text-[13px] leading-relaxed text-zinc-600 min-w-[1.5rem] text-right"
                >
                  {i + 1}
                </span>
              ))}
            </div>

            {/* Code */}
            <pre className="flex-1 p-4 m-0 overflow-x-auto bg-zinc-950 text-[13px] font-mono leading-relaxed">
              <NodeViewContent className="block m-0 p-0 bg-transparent text-[13px] font-mono leading-relaxed" />
            </pre>
          </div>
        </div>
      </div>
    </NodeViewWrapper>
  );
});

CodeBlockView.displayName = 'CodeBlockView';

export const CodeBlockExtension = CodeBlockLowlight.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockView);
  },
  // Enable dragging
  draggable: true,
}).configure({
  lowlight,
});
