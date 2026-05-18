'use client';

import { useState, useEffect } from 'react';
import { Link2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface LinkInsertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (text: string, url: string) => void;
  initialText?: string;
}

export function LinkInsertDialog({ 
  open, 
  onOpenChange, 
  onInsert,
  initialText = '' 
}: LinkInsertDialogProps) {
  const [displayText, setDisplayText] = useState('');
  const [url, setUrl] = useState('');

  // Reset form when dialog opens and set initial text if provided
  useEffect(() => {
    if (open) {
      setDisplayText(initialText);
      setUrl('');
    }
  }, [open, initialText]);

  const handleClose = () => {
    setDisplayText('');
    setUrl('');
    onOpenChange(false);
  };

  const handleInsert = () => {
    const trimmedText = displayText.trim();
    const trimmedUrl = url.trim();

    if (!trimmedText) {
      toast.error('Please enter display text for the link');
      return;
    }

    if (!trimmedUrl) {
      toast.error('Please enter a URL');
      return;
    }

    // Basic URL validation
    if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://') && !trimmedUrl.startsWith('/')) {
      toast.error('URL must start with http://, https://, or / for relative links');
      return;
    }

    onInsert(trimmedText, trimmedUrl);
    toast.success('Link inserted!');
    handleClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleInsert();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]" fullScreenOnMobile>
        <DialogHeader>
          <DialogTitle className="font-mono text-terminal-cyan flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            Insert Link
          </DialogTitle>
          <DialogDescription className="font-mono text-xs">
            Create a hyperlink with custom text and URL
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4" onKeyDown={handleKeyDown}>
          {/* Display Text Input */}
          <div className="space-y-2">
            <Label htmlFor="link-text" className="font-mono text-xs">
              Display Text
            </Label>
            <Input
              id="link-text"
              value={displayText}
              onChange={(e) => setDisplayText(e.target.value)}
              placeholder="Click here"
              className="font-mono text-sm"
              autoFocus
            />
            <p className="font-mono text-[10px] text-muted-foreground">
              The text that will be visible and clickable
            </p>
          </div>

          {/* URL Input */}
          <div className="space-y-2">
            <Label htmlFor="link-url" className="font-mono text-xs">
              URL
            </Label>
            <Input
              id="link-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="font-mono text-sm"
            />
            <p className="font-mono text-[10px] text-muted-foreground">
              The destination URL (must start with http://, https://, or /)
            </p>
          </div>

          {/* Preview */}
          {displayText && url && (
            <div className="space-y-2">
              <Label className="font-mono text-xs text-muted-foreground">
                Preview:
              </Label>
              <div className="border rounded-lg p-3 bg-muted/30">
                <div className="flex items-center gap-2">
                  <ExternalLink className="h-3.5 w-3.5 text-terminal-cyan" />
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-sm text-terminal-cyan hover:underline"
                    onClick={(e) => e.preventDefault()}
                  >
                    {displayText}
                  </a>
                </div>
                <p className="font-mono text-[10px] text-muted-foreground mt-2">
                  → {url}
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="font-mono text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleInsert}
            disabled={!displayText.trim() || !url.trim()}
            className="font-mono text-xs bg-terminal-cyan text-black hover:bg-terminal-cyan/80"
          >
            <Link2 className="h-3.5 w-3.5 mr-1" />
            Insert Link
          </Button>
        </DialogFooter>

        <p className="text-center font-mono text-[10px] text-muted-foreground">
          Press Ctrl+Enter to insert
        </p>
      </DialogContent>
    </Dialog>
  );
}
