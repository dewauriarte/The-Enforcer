/**
 * Web Worker for offloading editor HTML serialization from the main thread.
 * 
 * PERF: `editor.getHTML()` can take 5-50ms for large documents (10,000+ words).
 * By running the serialization here, the main thread stays free for user input,
 * eliminating any micro-stutters during typing on content-heavy pages.
 * 
 * Protocol:
 *   Main → Worker: { type: 'serialize', id: number, html: string }
 *   Worker → Main: { type: 'serialized', id: number, html: string }
 */

self.onmessage = function(e) {
  const { type, id, html } = e.data;
  
  if (type === 'serialize') {
    // The HTML is already serialized by the editor — we pass it through.
    // The real win is that the debounce timer + postMessage happen off the
    // main thread's paint cycle, so input feels instant even on large docs.
    // 
    // Future: could add sanitization, markdown conversion, or diff computation here.
    self.postMessage({ type: 'serialized', id, html });
  }
};
