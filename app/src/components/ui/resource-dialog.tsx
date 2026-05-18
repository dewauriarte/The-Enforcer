'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Link2, ExternalLink, AlertCircle } from 'lucide-react';

interface ResourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (url: string, title?: string, description?: string) => void;
}

// Get favicon URL for a domain
function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
  } catch {
    return '';
  }
}

// Validate URL
function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function ResourceDialog({ open, onOpenChange, onInsert }: ResourceDialogProps) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const faviconUrl = isValidUrl(url) ? getFaviconUrl(url) : '';

  const resetState = () => {
    setUrl('');
    setTitle('');
    setDescription('');
    setError('');
  };

  const handleClose = () => {
    resetState();
    onOpenChange(false);
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);
    setError('');
    
    if (value && !isValidUrl(value)) {
      setError('Please enter a valid URL');
    }
  };

  const handleInsert = () => {
    if (!isValidUrl(url)) {
      setError('Please enter a valid URL');
      return;
    }
    
    onInsert(url, title || undefined, description || undefined);
    handleClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]" fullScreenOnMobile>
        <DialogHeader>
          <DialogTitle className="font-mono text-terminal-cyan flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            Insert Resource Link
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* URL Input */}
          <div className="space-y-2">
            <Label htmlFor="resource-url" className="font-mono text-xs">URL *</Label>
            <Input
              id="resource-url"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://example.com/resource"
              className="font-mono text-sm"
            />
            {error && (
              <div className="flex items-center gap-1 text-red-400">
                <AlertCircle className="h-3 w-3" />
                <span className="font-mono text-xs">{error}</span>
              </div>
            )}
          </div>

          {/* Title Input */}
          <div className="space-y-2">
            <Label htmlFor="resource-title" className="font-mono text-xs">Title (optional)</Label>
            <Input
              id="resource-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Resource title"
              className="font-mono text-sm"
            />
          </div>

          {/* Description Input */}
          <div className="space-y-2">
            <Label htmlFor="resource-description" className="font-mono text-xs">Description (optional)</Label>
            <Textarea
              id="resource-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the resource"
              className="font-mono text-sm resize-none h-20"
            />
          </div>

          {/* Preview */}
          {isValidUrl(url) && (
            <div className="border rounded-lg overflow-hidden bg-zinc-900/50">
              <div className="flex items-center gap-2 px-3 py-2 bg-zinc-800/50">
                <Link2 className="h-4 w-4 text-terminal-cyan" />
                <span className="font-mono text-xs text-zinc-400">Preview</span>
              </div>
              <div className="flex items-center gap-3 px-3 py-3">
                {faviconUrl && (
                  <img 
                    src={faviconUrl} 
                    alt="" 
                    className="w-5 h-5 flex-shrink-0 rounded"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-xs text-terminal-cyan truncate">
                    {title || url}
                  </p>
                  {description && (
                    <p className="font-mono text-[10px] text-zinc-500 truncate">{description}</p>
                  )}
                  <p className="font-mono text-[10px] text-zinc-600 truncate">{url}</p>
                </div>
                <ExternalLink className="h-4 w-4 text-zinc-500" />
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t border-zinc-800">
          <Button variant="ghost" onClick={handleClose} className="font-mono text-xs">
            Cancel
          </Button>
          <Button 
            onClick={handleInsert} 
            disabled={!isValidUrl(url)}
            className="font-mono text-xs bg-terminal-cyan text-black hover:bg-terminal-cyan/80"
          >
            Insert Resource
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
