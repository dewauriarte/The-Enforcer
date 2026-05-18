'use client';

import { useState, useRef, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Upload, 
  Link as LinkIcon, 
  Video,
  X,
  ChevronDown,
  ChevronRight,
  FileVideo
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface VideoUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (url: string, title?: string) => void;
}

export function VideoUploadDialog({ open, onOpenChange, onInsert }: VideoUploadDialogProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'url'>('upload');
  const [externalUrl, setExternalUrl] = useState('');
  const [title, setTitle] = useState('');
  const [uploadedFile, setUploadedFile] = useState<{ url: string; name: string; size: number; type: string } | null>(null);
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = () => {
    setExternalUrl('');
    setTitle('');
    setUploadedFile(null);
    setPreviewExpanded(false);
    setIsUploading(false);
  };

  const handleClose = () => {
    resetState();
    onOpenChange(false);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileSelect = useCallback(async (file: File) => {
    if (!file.type.startsWith('video/')) {
      alert('Please select a video file');
      return;
    }

    setIsUploading(true);
    
    // For now, create a local URL. In production, you'd upload to a server/CDN
    const url = URL.createObjectURL(file);
    
    setUploadedFile({
      url,
      name: file.name,
      size: file.size,
      type: file.type
    });
    setTitle(file.name.replace(/\.[^/.]+$/, '')); // Remove extension for title
    setIsUploading(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  }, []);

  const handleInsert = () => {
    if (activeTab === 'upload' && uploadedFile) {
      onInsert(uploadedFile.url, title || uploadedFile.name);
      handleClose();
    } else if (activeTab === 'url' && externalUrl) {
      onInsert(externalUrl, title || 'Video');
      handleClose();
    }
  };

  const canInsert = activeTab === 'upload' ? !!uploadedFile : !!externalUrl;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]" fullScreenOnMobile>
        <DialogHeader>
          <DialogTitle className="font-mono text-terminal-cyan flex items-center gap-2">
            <Video className="h-5 w-5" />
            Insert Video
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'upload' | 'url')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload" className="font-mono text-xs">
              <Upload className="h-3 w-3 mr-2" />
              Upload File
            </TabsTrigger>
            <TabsTrigger value="url" className="font-mono text-xs">
              <LinkIcon className="h-3 w-3 mr-2" />
              External URL
            </TabsTrigger>
          </TabsList>

          {/* Upload Tab */}
          <TabsContent value="upload" className="space-y-4">
            {!uploadedFile ? (
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
                  dragActive 
                    ? "border-terminal-cyan bg-terminal-cyan/10" 
                    : "border-zinc-700 hover:border-zinc-500"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                />
                <Video className="h-10 w-10 mx-auto mb-3 text-zinc-500" />
                <p className="font-mono text-sm text-zinc-400">
                  {isUploading ? 'Processing...' : 'Drop video here or click to browse'}
                </p>
                <p className="font-mono text-xs text-zinc-600 mt-1">
                  MP4, WebM, OGG supported
                </p>
              </div>
            ) : (
              <div className="border rounded-lg overflow-hidden bg-zinc-900/50 max-w-full">
                {/* File info header */}
                <div className="flex flex-col gap-2 px-3 py-2 bg-zinc-800/50">
                  {/* Top row: icon, filename info, and action buttons */}
                  <div className="flex items-start gap-2">
                    <FileVideo className="h-4 w-4 text-purple-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      {/* Filename - wraps to multiple lines with smaller text for long names */}
                      <p 
                        className={cn(
                          "font-mono text-zinc-300 break-all leading-tight",
                          uploadedFile.name.length > 40 ? "text-[10px]" : "text-xs"
                        )}
                      >
                        {uploadedFile.name}
                      </p>
                      <p className="font-mono text-[10px] text-zinc-500 mt-0.5">
                        {formatFileSize(uploadedFile.size)} • {uploadedFile.type}
                      </p>
                    </div>
                    
                    {/* Action buttons - stay in fixed position */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setPreviewExpanded(!previewExpanded)}
                        className="h-6 px-2 text-xs font-mono text-zinc-400 hover:text-white"
                      >
                        {previewExpanded ? (
                          <>
                            <ChevronDown className="h-3 w-3 mr-1" />
                            Hide
                          </>
                        ) : (
                          <>
                            <ChevronRight className="h-3 w-3 mr-1" />
                            Preview
                          </>
                        )}
                      </Button>
                      
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          URL.revokeObjectURL(uploadedFile.url);
                          setUploadedFile(null);
                          setTitle('');
                        }}
                        className="h-6 w-6 text-zinc-400 hover:text-red-400"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                {/* Collapsible preview */}
                {previewExpanded && (
                  <div className="p-3 border-t border-zinc-800">
                    <video 
                      src={uploadedFile.url}
                      controls
                      className="w-full max-h-[200px] rounded bg-black"
                      preload="metadata"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Title input */}
            {uploadedFile && (
              <div className="space-y-2">
                <Label htmlFor="video-title" className="font-mono text-xs">Title (optional)</Label>
                <Input
                  id="video-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Video title"
                  className="font-mono text-sm"
                />
              </div>
            )}
          </TabsContent>

          {/* URL Tab */}
          <TabsContent value="url" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="video-url" className="font-mono text-xs">Video URL</Label>
              <Input
                id="video-url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://example.com/video.mp4"
                className="font-mono text-sm"
              />
              <p className="font-mono text-[10px] text-zinc-500">
                Direct link to MP4, WebM, or OGG file
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="video-title-url" className="font-mono text-xs">Title (optional)</Label>
              <Input
                id="video-title-url"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Video title"
                className="font-mono text-sm"
              />
            </div>

            {/* URL Preview */}
            {externalUrl && (
              <div className="border rounded-lg overflow-hidden bg-zinc-900/50">
                <div className="flex items-center gap-2 px-3 py-2 bg-zinc-800/50">
                  <Video className="h-4 w-4 text-purple-400" />
                  <span className="font-mono text-xs text-zinc-400 truncate flex-1">{externalUrl}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setPreviewExpanded(!previewExpanded)}
                    className="h-6 px-2 text-xs font-mono text-zinc-400 hover:text-white"
                  >
                    {previewExpanded ? 'Hide' : 'Preview'}
                  </Button>
                </div>
                {previewExpanded && (
                  <div className="p-3 border-t border-zinc-800">
                    <video 
                      src={externalUrl}
                      controls
                      className="w-full max-h-[200px] rounded bg-black"
                      preload="metadata"
                    />
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t border-zinc-800">
          <Button variant="ghost" onClick={handleClose} className="font-mono text-xs">
            Cancel
          </Button>
          <Button 
            onClick={handleInsert} 
            disabled={!canInsert}
            className="font-mono text-xs bg-terminal-cyan text-black hover:bg-terminal-cyan/80"
          >
            Insert Video
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
