export function getPortalContainer(): HTMLElement | null {
    if (typeof document === 'undefined') return null;
    return document.getElementById('app-portal-root') || document.body;
}
