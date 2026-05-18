'use client';

import { memo, useMemo, useEffect, useRef } from 'react';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js/lib/common';
import { cn } from '@/lib/utils';

interface HtmlContentRendererProps {
  content: string;
  className?: string;
}

/**
 * HtmlContentRenderer - Renders TipTap HTML content with proper styling
 * 
 * This component is designed to render HTML output from TipTap editor,
 * including all custom extensions like:
 * - Callouts (info, warning, error, success, tip)
 * - Collapsible sections
 * - YouTube embeds
 * - Social media embeds (Twitter, Instagram, TikTok, etc.)
 * - Music embeds (Spotify, SoundCloud, YouTube Music)
 * - Code blocks with syntax highlighting
 * - Math (KaTeX)
 * - Tables
 * - Images, videos, audio
 * - Documents and resources
 */
export const HtmlContentRenderer = memo(function HtmlContentRenderer({ 
  content, 
  className 
}: HtmlContentRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Check if content is empty or just empty HTML tags
  const isEmptyContent = useMemo(() => {
    if (!content) return true;
    
    // Strip HTML tags and check if there's actual text content
    const strippedContent = content
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .trim();
    
    // Also check for common TipTap empty states
    const emptyPatterns = [
      /^<p>\s*<\/p>$/,
      /^<p><\/p>$/,
      /^<p style="[^"]*">\s*<\/p>$/,
    ];
    
    return strippedContent === '' || emptyPatterns.some(pattern => pattern.test(content.trim()));
  }, [content]);

  // Sanitize HTML to prevent XSS attacks
  const sanitizedHtml = useMemo(() => {
    if (isEmptyContent) return '';
    
    // Configure DOMPurify to allow certain attributes needed for styling
    return DOMPurify.sanitize(content, {
      ADD_TAGS: ['iframe', 'details', 'summary', 'video', 'math', 'annotation', 'semantics', 'mrow', 'mi', 'mo', 'mn', 'msup', 'mfrac', 'msqrt'],
      ADD_ATTR: ['target', 'rel', 'allow', 'allowfullscreen', 'frameborder', 'loading', 'referrerpolicy', 
                 'data-type', 'data-url', 'data-title', 'data-id', 'data-latex', 'data-language',
                 'data-resource', 'data-callout-type', 'data-checked', 'open',
                 'style', 'class', 'controls', 'src', 'alt', 'width', 'height'],
      ALLOW_DATA_ATTR: true,
    });
  }, [content, isEmptyContent]);

  // Run syntax highlighting on code blocks after render
  useEffect(() => {
    if (containerRef.current && !isEmptyContent) {
      const codeBlocks = containerRef.current.querySelectorAll('pre code');
      codeBlocks.forEach((block) => {
        // Extract language from class (e.g., 'language-python')
        let lang = '';
        block.classList.forEach(cls => {
          if (cls.startsWith('language-')) {
            lang = cls.replace('language-', '');
          }
        });

        // Run highlight.js
        if (!block.classList.contains('hljs')) {
          try {
            hljs.highlightElement(block as HTMLElement);
          } catch (e) {
            console.warn('Error highlighting element', e);
          }
        }

        // Add language badge to the <pre> wrapper if it doesn't have one
        const pre = block.parentElement;
        if (pre && pre.tagName === 'PRE' && !pre.querySelector('.code-badge')) {
          // Style pre to accommodate the header
          pre.style.position = 'relative';
          pre.style.paddingTop = '2.5rem';
          pre.style.marginTop = '1.5rem';
          pre.style.backgroundColor = '#09090b'; // zinc-950

          const badge = document.createElement('div');
          badge.className = 'code-badge absolute top-0 left-0 right-0 px-3 py-1.5 bg-zinc-900/80 border-b border-zinc-800 text-xs font-mono text-zinc-400 flex items-center select-none';
          
          // Format language name nicely
          const formatLang = (l: string) => {
            const map: Record<string, string> = {
              'javascript': 'JavaScript', 'typescript': 'TypeScript', 'html': 'HTML', 
              'css': 'CSS', 'json': 'JSON', 'sql': 'SQL', 'xml': 'XML', 'yaml': 'YAML', 
              'python': 'Python', 'bash': 'Bash', 'java': 'Java', 'cpp': 'C++', 
              'csharp': 'C#', 'php': 'PHP', 'ruby': 'Ruby', 'go': 'Go', 'rust': 'Rust'
            };
            return map[l.toLowerCase()] || (l.charAt(0).toUpperCase() + l.slice(1));
          };

          const displayLang = lang ? formatLang(lang) : 'Plain Text';
          
          // Inject language badge 
          badge.innerHTML = `
            <svg class="h-3 w-3 mr-1.5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
            <span>${displayLang}</span>
          `;
          
          pre.insertBefore(badge, pre.firstChild);
        }
      });

      // Bind TaskList interactions in preview mode
      const taskCheckboxes = containerRef.current.querySelectorAll('li[data-type="taskItem"] input[type="checkbox"]');
      taskCheckboxes.forEach((checkbox) => {
        // Remove old listeners to avoid duplicates if re-rendered
        const cb = checkbox as HTMLInputElement;
        const parentLi = cb.closest('li[data-type="taskItem"]');
        
        if (parentLi) {
          // Sync initial checked state from data-checked
          const isInitiallyChecked = parentLi.getAttribute('data-checked') === 'true';
          cb.checked = isInitiallyChecked;

          cb.onchange = (e) => {
            const isChecked = (e.target as HTMLInputElement).checked;
            parentLi.setAttribute('data-checked', isChecked ? 'true' : 'false');
          };
        }
      });

      // Sync list marker colors (bullets, numbers, checkboxes) with inner text color
      const listItems = containerRef.current.querySelectorAll('li');
      listItems.forEach(li => {
        const span = li.querySelector('span[style*="color"]') as HTMLElement;
        if (span && span.style.color) {
          // Verify that the span contains the primary text of the list item
          if (li.textContent?.trim() === span.textContent?.trim() || span.innerText.length > 2) {
             li.style.color = span.style.color;
             const cb = li.querySelector('input[type="checkbox"]') as HTMLInputElement;
             if (cb) cb.style.accentColor = span.style.color;
          }
        }
      });

      // Restore Callout UI (Icons and Headers) in Preview Mode
      const callouts = containerRef.current.querySelectorAll('div[data-type="callout"]');
      callouts.forEach(callout => {
        // Skip if we already injected the header
        if (callout.querySelector('.callout-header')) return;
        
        const type = callout.getAttribute('data-callout-type') || 'info';
        
        let iconSvg = '';
        let label = 'Info';
        let headerClass = '';
        let wrapperClass = '';

        switch (type) {
          case 'warning':
            iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-yellow-500"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>';
            label = 'Warning';
            wrapperClass = 'border-yellow-600 bg-yellow-950';
            break;
          case 'error':
            iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-red-500"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>';
            label = 'Error';
            wrapperClass = 'border-red-600 bg-red-950';
            break;
          case 'success':
            iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-green-500"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
            label = 'Success';
            wrapperClass = 'border-green-600 bg-green-950';
            break;
          default: // info
            iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-400"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>';
            label = 'Info';
            wrapperClass = 'border-blue-600 bg-blue-950';
            break;
        }

        // Add tailwind classes to match editor explicitly!
        callout.className = `rounded-lg border overflow-hidden my-4 flex ${wrapperClass}`;
        
        // Ensure content is padded
        const contentDiv = document.createElement('div');
        contentDiv.className = 'flex-1';
        
        const innerContent = document.createElement('div');
        innerContent.className = 'p-4';

        // Move children into innerContent wrapper
        while (callout.firstChild) {
          innerContent.appendChild(callout.firstChild);
        }

        const headerDiv = document.createElement('div');
        headerDiv.className = 'callout-header flex items-center gap-2 px-4 py-2 border-b border-inherit bg-black/20';
        headerDiv.innerHTML = `${iconSvg}<span class="font-bold text-sm tracking-wide opacity-90 text-white">${label}</span>`;
        
        contentDiv.appendChild(headerDiv);
        contentDiv.appendChild(innerContent);
        
        callout.appendChild(contentDiv);
      });
    }
  }, [sanitizedHtml, isEmptyContent]);

  if (isEmptyContent) {
    return (
      <div className={cn('font-mono text-xs text-muted-foreground italic', className)}>
        No content yet.
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className={cn('html-content prose-terminal', className)}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
});

/**
 * CSS styles for html-content class
 * Add these to your global CSS or create a dedicated CSS module
 * 
 * The styles below should be added to globals.css:
 * 
 * .html-content {
 *   // Base typography
 * }
 * 
 * See the prose-terminal styles in globals.css for full implementation
 */
