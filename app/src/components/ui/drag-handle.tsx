'use client';

import { GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DragHandleProps {
  className?: string;
}

/**
 * Drag handle component for Tiptap node views.
 * 
 * The `data-drag-handle` attribute tells Tiptap that this element
 * should be used as the drag handle for the parent node.
 * 
 * Usage: Place this component inside any draggable NodeViewWrapper.
 */
export function DragHandle({ className }: DragHandleProps) {
  return (
    <div
      data-drag-handle
      className={cn(
        "flex items-center justify-center",
        // Responsive width: larger on mobile for better touch targets
        "w-5 sm:w-5 max-sm:w-8",
        "h-full min-h-[24px] max-sm:min-h-[36px]",
        "cursor-grab active:cursor-grabbing",
        "text-zinc-600 hover:text-zinc-400",
        "transition-colors duration-150",
        "rounded-l-md",
        "hover:bg-zinc-800/50",
        // Better touch target area on mobile
        "max-sm:active:bg-zinc-700/50",
        "select-none",
        className
      )}
      title="Drag to reorder"
    >
      <GripVertical className="h-4 w-4 max-sm:h-5 max-sm:w-5" />
    </div>
  );
}
