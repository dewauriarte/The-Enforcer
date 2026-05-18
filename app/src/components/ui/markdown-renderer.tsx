'use client';

import { memo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { ImageLightbox } from '@/components/ui/image-lightbox';

interface MarkdownRendererProps {
  content: string;
  className?: string;
  showLineNumbers?: boolean;
}

// Copy button component for code blocks
function CodeBlockCopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success('Code copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy code');
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={handleCopy}
      className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity bg-zinc-800 hover:bg-zinc-700"
      title="Copy code"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-terminal-green" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </Button>
  );
}

// Optimized with React.memo to prevent unnecessary re-renders
export const MarkdownRenderer = memo(function MarkdownRenderer({ 
  content, 
  className, 
  showLineNumbers = false 
}: MarkdownRendererProps) {
  if (!content || content.trim() === '') {
    return (
      <div className={cn('font-mono text-xs text-muted-foreground italic', className)}>
        No content yet.
      </div>
    );
  }

  return (
    <div className={cn('markdown-content', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          // Headers
          h1: ({ children }) => (
            <h1 className="text-2xl font-mono font-bold text-terminal-cyan mt-6 mb-4 border-b border-terminal-cyan/30 pb-2 first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xl font-mono font-bold text-terminal-cyan mt-5 mb-3 first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-lg font-mono font-semibold text-terminal-cyan mt-4 mb-2 first:mt-0">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-base font-mono font-semibold text-terminal-cyan mt-3 mb-2 first:mt-0">
              {children}
            </h4>
          ),
          h5: ({ children }) => (
            <h5 className="text-sm font-mono font-semibold text-terminal-cyan mt-3 mb-1 first:mt-0">
              {children}
            </h5>
          ),
          h6: ({ children }) => (
            <h6 className="text-xs font-mono font-semibold text-terminal-cyan mt-2 mb-1 first:mt-0">
              {children}
            </h6>
          ),

          // Paragraphs
          p: ({ children }) => (
            <p className="font-mono text-sm text-foreground mb-3 leading-relaxed">
              {children}
            </p>
          ),

          // Lists
          ul: ({ children }) => (
            <ul className="list-disc list-inside font-mono text-sm mb-3 space-y-1 marker:text-terminal-cyan pl-4">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside font-mono text-sm mb-3 space-y-1 marker:text-terminal-cyan pl-4">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="font-mono text-sm">
              {children}
            </li>
          ),

          // Code with copy button
          code: ({ inline, className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : '';
            const codeString = String(children).replace(/\n$/, '');

            return !inline && language ? (
              <div className="relative group">
                <CodeBlockCopyButton code={codeString} />
                <SyntaxHighlighter
                  style={vscDarkPlus}
                  language={language}
                  PreTag="div"
                  showLineNumbers={showLineNumbers}
                  customStyle={{
                    margin: '1rem 0',
                    borderRadius: '0.375rem',
                    border: '1px solid rgb(39 39 42)',
                    fontSize: '0.875rem',
                    paddingRight: '3rem', // Space for copy button
                  }}
                  codeTagProps={{
                    style: {
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                    },
                  }}
                  {...props}
                >
                  {codeString}
                </SyntaxHighlighter>
              </div>
            ) : (
              <code
                className="bg-zinc-800 px-1.5 py-0.5 rounded text-terminal-cyan font-mono text-xs"
                {...props}
              >
                {children}
              </code>
            );
          },

          // Blockquotes
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-terminal-cyan bg-muted/30 pl-4 py-2 my-4 italic text-sm">
              {children}
            </blockquote>
          ),

          // Links
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-terminal-cyan hover:underline hover:text-terminal-cyan/80 transition-colors"
            >
              {children}
            </a>
          ),

          // Tables
          table: ({ children }) => (
            <div className="overflow-x-auto my-4">
              <table className="border-collapse border border-zinc-800 w-full">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-zinc-800">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border border-zinc-700 px-3 py-2 font-mono text-xs font-bold text-left">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-zinc-800 px-3 py-2 font-mono text-xs">
              {children}
            </td>
          ),

          // Strong/Em
          strong: ({ children }) => (
            <strong className="font-bold text-terminal-cyan">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic text-muted-foreground">
              {children}
            </em>
          ),

          // Horizontal Rule
          hr: () => (
            <hr className="my-6 border-t border-border" />
          ),

          // Strikethrough (GFM)
          del: ({ children }) => (
            <del className="line-through text-muted-foreground">
              {children}
            </del>
          ),

          // Images - Fix empty src error
          img: ({ src, alt }) => {
            // Don't render if src is empty or invalid
            if (!src || (typeof src === 'string' && src.trim() === '')) {
              return (
                <span className="inline-block bg-zinc-800 px-2 py-1 rounded text-xs text-muted-foreground font-mono">
                  [Image: {alt || 'no source'}]
                </span>
              );
            }
            return (
              <ImageLightbox
                src={typeof src === 'string' ? src : ''}
                alt={alt || ''}
                className="my-4"
              />
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});
