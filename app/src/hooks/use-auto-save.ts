import { useEffect, useRef } from 'react';

interface UseAutoSaveOptions {
  /** Delay in milliseconds before saving (default: 2000ms) */
  delay?: number;
  /** Callback function to save data */
  onSave: (data: string) => void | Promise<void>;
  /** Enable/disable auto-save (default: true) */
  enabled?: boolean;
}

/**
 * Hook for auto-saving content with debouncing
 * @param content - The content to auto-save
 * @param options - Configuration options
 */
export function useAutoSave(content: string, options: UseAutoSaveOptions) {
  const { delay = 2000, onSave, enabled = true } = options;
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const previousContent = useRef<string>(content);
  const isFirstRender = useRef(true);

  useEffect(() => {
    // Skip auto-save on first render
    if (isFirstRender.current) {
      isFirstRender.current = false;
      previousContent.current = content;
      return;
    }

    // Skip if auto-save is disabled
    if (!enabled) {
      return;
    }

    // Skip if content hasn't changed
    if (content === previousContent.current) {
      return;
    }

    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout for auto-save
    timeoutRef.current = setTimeout(async () => {
      try {
        await onSave(content);
        previousContent.current = content;
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
    }, delay);

    // Cleanup on unmount
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [content, delay, onSave, enabled]);

  // Save immediately when component unmounts
  useEffect(() => {
    return () => {
      if (enabled && content !== previousContent.current) {
        onSave(content);
      }
    };
  }, [content, enabled, onSave]);
}
