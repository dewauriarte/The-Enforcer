'use client';

/**
 * BlockGapInserter — TipTap extension that ensures users can always
 * insert text between adjacent block elements (code blocks, documents,
 * images, tables, etc.).
 * 
 * PROBLEM: When two atom/block nodes are adjacent in ProseMirror, there's
 * no text position between them where the cursor can be placed. Users are
 * stuck and must delete one block to type between them.
 * 
 * SOLUTION: This extension adds a ProseMirror plugin that:
 * 1. Handles ArrowDown at the end of the document — inserts a trailing paragraph
 * 2. Handles ArrowUp at the start — inserts a leading paragraph
 * 3. Handles Enter on atom nodes — inserts paragraph after the node
 * 4. Adds a click handler that detects clicks in the gap between blocks 
 *    and inserts a paragraph at that position
 */

import { Extension } from '@tiptap/core';
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';

export const BlockGapInserter = Extension.create({
  name: 'blockGapInserter',

  addKeyboardShortcuts() {
    return {
      // GUARD: Backspace at start of empty paragraph next to an atom node
      // Without this, ProseMirror joins backward and deletes the atom node above
      'Backspace': ({ editor }) => {
        const { state } = editor;
        const { selection, doc } = state;
        const { $from, empty } = selection;

        // Only intervene on cursor selections (not range selections)
        if (!empty) return false;

        // Check if we're at the very start of a textblock (offset 0)
        if ($from.parentOffset !== 0) return false;

        // Resolve the position before this node to find what's above
        const posBefore = $from.before($from.depth);
        if (posBefore <= 0) return false;

        const $posBefore = doc.resolve(posBefore);
        const nodeBefore = $posBefore.nodeBefore;

        // If the node above is an atom/leaf block (code block, image, document, etc.)
        if (nodeBefore && (nodeBefore.isAtom || (nodeBefore.isLeaf && !nodeBefore.isText))) {
          // Current paragraph is empty — just delete it without touching the atom
          const currentNode = $from.parent;
          if (currentNode.content.size === 0) {
            const from = $from.before($from.depth);
            const to = $from.after($from.depth);
            const tr = state.tr.delete(from, to);
            // Place cursor at end of the atom node above (or nearest valid pos)
            const newPos = Math.max(0, from - 1);
            try {
              tr.setSelection(TextSelection.near(tr.doc.resolve(newPos), -1));
            } catch {
              // Fallback — just place at start
              tr.setSelection(TextSelection.create(tr.doc, Math.min(newPos, tr.doc.content.size)));
            }
            editor.view.dispatch(tr);
            return true;
          }
          // Non-empty paragraph — prevent backspace from eating the atom
          return true;
        }

        return false;
      },

      // GUARD: Delete at end of paragraph before an atom node
      'Delete': ({ editor }) => {
        const { state } = editor;
        const { selection, doc } = state;
        const { $from, empty } = selection;

        if (!empty) return false;

        // Check if cursor is at the end of the current textblock
        if ($from.parentOffset < $from.parent.content.size) return false;

        const posAfter = $from.after($from.depth);
        if (posAfter >= doc.content.size) return false;

        const $posAfter = doc.resolve(posAfter);
        const nodeAfter = $posAfter.nodeAfter;

        // If the node below is an atom — block deletion
        if (nodeAfter && (nodeAfter.isAtom || (nodeAfter.isLeaf && !nodeAfter.isText))) {
          // Current paragraph is empty — just delete it
          const currentNode = $from.parent;
          if (currentNode.content.size === 0) {
            const from = $from.before($from.depth);
            const to = $from.after($from.depth);
            const tr = state.tr.delete(from, to);
            editor.view.dispatch(tr);
            return true;
          }
          // Non-empty paragraph — prevent delete from eating the atom below
          return true;
        }

        return false;
      },

      // When pressing Enter on a selected atom node, insert a paragraph after it
      'Enter': ({ editor }) => {
        const { selection } = editor.state;
        const { node } = selection as any;
        
        // Only handle NodeSelection on atom/block nodes
        if (node && node.isAtom) {
          const pos = selection.to;
          editor.chain()
            .insertContentAt(pos, { type: 'paragraph' })
            .focus(pos + 1)
            .run();
          return true;
        }
        return false;
      },

      // ArrowDown at end of document — add trailing paragraph if last node is a block
      'ArrowDown': ({ editor }) => {
        const { state } = editor;
        const { selection, doc } = state;
        const lastNode = doc.lastChild;
        
        // Check if cursor is at/near the end and last node is not a paragraph
        if (lastNode && !lastNode.isTextblock && selection.to >= doc.content.size - lastNode.nodeSize) {
          const endPos = doc.content.size;
          editor.chain()
            .insertContentAt(endPos, { type: 'paragraph' })
            .focus(endPos + 1)
            .run();
          return true;
        }
        return false;
      },

      // ArrowUp at start of document — add leading paragraph if first node is a block
      'ArrowUp': ({ editor }) => {
        const { state } = editor;
        const { selection, doc } = state;
        const firstNode = doc.firstChild;
        
        // At the beginning and first node is not a textblock
        if (firstNode && !firstNode.isTextblock && selection.from <= firstNode.nodeSize + 1) {
          editor.chain()
            .insertContentAt(0, { type: 'paragraph' })
            .focus(1)
            .run();
          return true;
        }
        return false;
      },
    };
  },

  addProseMirrorPlugins() {
    const editor = this.editor;

    return [
      new Plugin({
        key: new PluginKey('blockGapInserter'),
        props: {
          handleClick(view, pos, event) {
            const { state } = view;
            const $pos = state.doc.resolve(pos);
            
            // Check if we clicked at a position between two block nodes at the top level
            if ($pos.depth === 0) {
              // We're at the top level — insert a paragraph here
              const tr = state.tr.insert(pos, state.schema.nodes.paragraph.create());
              view.dispatch(tr);
              // Focus the new paragraph
              const newTr = view.state.tr.setSelection(
                TextSelection.near(view.state.doc.resolve(pos + 1))
              );
              view.dispatch(newTr);
              return true;
            }
            
            return false;
          },

          // Make the cursor show as text cursor in gaps between blocks
          handleDOMEvents: {
            mousemove(view, event) {
              const target = event.target as HTMLElement;
              // If hovering over the editor root (not a child node), show text cursor
              if (target.classList?.contains('ProseMirror')) {
                const rect = target.getBoundingClientRect();
                const y = event.clientY - rect.top;
                const children = target.children;
                
                for (let i = 0; i < children.length - 1; i++) {
                  const child = children[i] as HTMLElement;
                  const nextChild = children[i + 1] as HTMLElement;
                  const childBottom = child.offsetTop + child.offsetHeight;
                  const nextTop = nextChild.offsetTop;
                  
                  // If mouse is in the gap between two elements
                  if (y > childBottom && y < nextTop) {
                    target.style.cursor = 'text';
                    return false;
                  }
                }
                
                // Also handle gap after last element
                if (children.length > 0) {
                  const lastChild = children[children.length - 1] as HTMLElement;
                  const lastBottom = lastChild.offsetTop + lastChild.offsetHeight;
                  if (y > lastBottom) {
                    target.style.cursor = 'text';
                    return false;
                  }
                }
                
                target.style.cursor = '';
              }
              return false;
            },
          },
        },
      }),
    ];
  },
});
