'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Youtube, AlertCircle } from 'lucide-react';

interface YouTubeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (url: string, title?: string) => void;
}

// Extract video ID from various YouTube URL formats
function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/shorts\/([^&\n?#]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export function YouTubeDialog({ open, onOpenChange, onInsert }: YouTubeDialogProps) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  const videoId = extractYouTubeId(url);
  const thumbnailUrl = videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : null;

  const resetState = () => {
    setUrl('');
    setTitle('');
    setError('');
  };

  const handleClose = () => {
    resetState();
    onOpenChange(false);
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);
    setError('');
    
    if (value && !extractYouTubeId(value)) {
      setError('Invalid YouTube URL format');
    }
  };

  const handleInsert = () => {
    if (!videoId) {
      setError('Please enter a valid YouTube URL');
      return;
    }
    
    onInsert(url, title || 'YouTube Video');
    handleClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]" fullScreenOnMobile>
        <DialogHeader>
          <DialogTitle className="font-mono text-terminal-cyan flex items-center gap-2">
            <Youtube className="h-5 w-5 text-red-500" />
            Insert YouTube Video
          </DialogTitle>
          <DialogDescription className="font-mono text-xs text-muted-foreground">
            Paste a YouTube link to embed it into your content.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* URL Input */}
          <div className="space-y-2">
            <Label htmlFor="youtube-url" className="font-mono text-xs">YouTube URL</Label>
            <Input
              id="youtube-url"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="font-mono text-sm"
            />
            <p className="font-mono text-[10px] text-zinc-500">
              Supports youtube.com, youtu.be, and YouTube Shorts links
            </p>
            {error && (
              <div className="flex items-center gap-1 text-red-400">
                <AlertCircle className="h-3 w-3" />
                <span className="font-mono text-xs">{error}</span>
              </div>
            )}
          </div>

          {/* Title Input */}
          <div className="space-y-2">
            <Label htmlFor="youtube-title" className="font-mono text-xs">Title (optional)</Label>
            <Input
              id="youtube-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Video title"
              className="font-mono text-sm"
            />
          </div>

          {/* Preview */}
          {videoId && thumbnailUrl && (
            <div className="border rounded-lg overflow-hidden bg-zinc-900/50">
              <div className="flex items-center gap-2 px-3 py-2 bg-zinc-800/50">
                <Youtube className="h-4 w-4 text-red-500" />
                <span className="font-mono text-xs text-zinc-400">Preview</span>
              </div>
              <div className="relative">
                <img 
                  src={thumbnailUrl} 
                  alt="YouTube thumbnail"
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <div className="bg-red-600 rounded-full p-3">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                </div>
              </div>
              <div className="px-3 py-2 bg-zinc-800/30">
                <p className="font-mono text-xs text-zinc-400 truncate">
                  Video ID: {videoId}
                </p>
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
            disabled={!videoId}
            className="font-mono text-xs bg-red-600 text-white hover:bg-red-500"
          >
            Insert Video
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
