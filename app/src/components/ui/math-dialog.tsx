'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import katex from 'katex';

interface MathDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (latex: string, displayMode: boolean) => void;
}

const COMMON_FORMULAS = [
  { label: 'Fraction', latex: '\\frac{a}{b}', desc: 'a/b' },
  { label: 'Square Root', latex: '\\sqrt{x}', desc: '√x' },
  { label: 'Nth Root', latex: '\\sqrt[n]{x}', desc: 'ⁿ√x' },
  { label: 'Power', latex: 'x^{2}', desc: 'x²' },
  { label: 'Subscript', latex: 'x_{i}', desc: 'xᵢ' },
  { label: 'Sum', latex: '\\sum_{i=1}^{n} x_i', desc: 'Σ' },
  { label: 'Integral', latex: '\\int_{0}^{\\infty} f(x) dx', desc: '∫' },
  { label: 'Limit', latex: '\\lim_{x \\to \\infty}', desc: 'lim' },
  { label: 'Infinity', latex: '\\infty', desc: '∞' },
  { label: 'Pi', latex: '\\pi', desc: 'π' },
  { label: 'Alpha', latex: '\\alpha', desc: 'α' },
  { label: 'Beta', latex: '\\beta', desc: 'β' },
  { label: 'Theta', latex: '\\theta', desc: 'θ' },
  { label: 'Delta', latex: '\\Delta', desc: 'Δ' },
  { label: 'Not Equal', latex: '\\neq', desc: '≠' },
  { label: 'Less/Equal', latex: '\\leq', desc: '≤' },
  { label: 'Greater/Equal', latex: '\\geq', desc: '≥' },
  { label: 'Times', latex: '\\times', desc: '×' },
  { label: 'Divide', latex: '\\div', desc: '÷' },
  { label: 'Plus/Minus', latex: '\\pm', desc: '±' },
];

export function MathDialog({ open, onOpenChange, onInsert }: MathDialogProps) {
  const [latex, setLatex] = useState('');
  const [displayMode, setDisplayMode] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (previewRef.current && latex) {
      try {
        katex.render(latex, previewRef.current, {
          displayMode: displayMode,
          throwOnError: false,
          errorColor: '#ff0033',
        });
        setError(null);
      } catch (e: any) {
        setError(e.message);
      }
    } else if (previewRef.current) {
      previewRef.current.innerHTML = '<span class="text-zinc-500 italic">Preview will appear here...</span>';
    }
  }, [latex, displayMode]);

  const handleInsert = () => {
    if (latex.trim()) {
      onInsert(latex, displayMode);
      setLatex('');
      setDisplayMode(true);
      onOpenChange(false);
    }
  };

  const insertSymbol = (symbol: string) => {
    setLatex((prev) => prev + symbol);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]" fullScreenOnMobile>
        <DialogHeader>
          <DialogTitle className="font-mono text-terminal-cyan">Insert Math Formula</DialogTitle>
          <DialogDescription>
            Write LaTeX to render mathematical formulas
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="editor" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="editor" className="font-mono text-xs">Editor</TabsTrigger>
            <TabsTrigger value="symbols" className="font-mono text-xs">Common Symbols</TabsTrigger>
          </TabsList>

          <TabsContent value="editor" className="space-y-4">
            <div className="space-y-2">
              <Label className="font-mono text-xs">LaTeX Expression</Label>
              <Input
                value={latex}
                onChange={(e) => setLatex(e.target.value)}
                placeholder="e.g., \frac{a}{b}, x^2, \sqrt{x}"
                className="font-mono"
              />
            </div>

            <div className="flex items-center gap-4">
              <Label className="font-mono text-xs">Display Mode:</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={displayMode ? 'default' : 'outline'}
                  onClick={() => setDisplayMode(true)}
                  className="font-mono text-xs"
                >
                  Block (Centered)
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={!displayMode ? 'default' : 'outline'}
                  onClick={() => setDisplayMode(false)}
                  className="font-mono text-xs"
                >
                  Inline
                </Button>
              </div>
            </div>

            {/* Preview */}
            <div className="space-y-2">
              <Label className="font-mono text-xs">Preview</Label>
              <div
                className={cn(
                  "min-h-[80px] p-4 rounded-lg border border-zinc-800 bg-zinc-950 flex items-center",
                  displayMode ? "justify-center" : "justify-start"
                )}
              >
                <div ref={previewRef} className="text-lg" />
              </div>
              {error && <p className="text-red-400 text-xs font-mono">{error}</p>}
            </div>
          </TabsContent>

          <TabsContent value="symbols" className="space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {COMMON_FORMULAS.map((formula) => (
                <Button
                  key={formula.label}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => insertSymbol(formula.latex)}
                  className="flex flex-col items-center justify-center h-16 font-mono text-xs hover:bg-terminal-cyan/10 hover:border-terminal-cyan/50"
                >
                  <span className="text-base mb-1">{formula.desc}</span>
                  <span className="text-[10px] text-zinc-500">{formula.label}</span>
                </Button>
              ))}
            </div>

            <div className="space-y-2">
              <Label className="font-mono text-xs">Current Expression</Label>
              <Input
                value={latex}
                onChange={(e) => setLatex(e.target.value)}
                placeholder="Click symbols above to add..."
                className="font-mono"
              />
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="font-mono"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleInsert}
            disabled={!latex.trim()}
            className="font-mono"
          >
            Insert Formula
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
