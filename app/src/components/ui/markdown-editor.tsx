'use client';

import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { cn } from '@/lib/utils';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
  className?: string;
}

/**
 * Visual WYSIWYG Editor (like Word/Google Docs)
 * Simplified to only show rich text editor
 */
export function MarkdownEditor({
  value,
  onChange,
  placeholder = 'Start writing your content...',
  minHeight = '500px',
  className,
}: MarkdownEditorProps) {
  return (
    <div className={cn('w-full', className)}>
      <RichTextEditor 
        content={value}
        onChange={onChange}
        placeholder={placeholder}
        minHeight={minHeight}
      />
    </div>
  );
}
