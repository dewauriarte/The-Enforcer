import { useEffect } from 'react';

/**
 * Hook to warn users about unsaved changes when leaving the page
 * @param hasUnsavedChanges - Whether there are unsaved changes
 * @param enabled - Enable/disable the warning (default: true)
 */
export function useUnsavedChangesWarning(
  hasUnsavedChanges: boolean,
  enabled: boolean = true
) {
  useEffect(() => {
    if (!enabled || !hasUnsavedChanges) {
      return;
    }

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Chrome requires returnValue to be set
      e.returnValue = '';
      return '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasUnsavedChanges, enabled]);
}
