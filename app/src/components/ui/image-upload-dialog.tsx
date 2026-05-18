'use client';

import { useState, useRef, useCallback } from 'react';
import { Upload, Link2, Loader2, X, ImageIcon, Check, ChevronDown, ChevronUp, FileImage, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  uploadFile,
  validateFile,
  formatFileSize,
  type UploadResult,
} from '@/lib/firebase/storage';
import { toast } from 'sonner';

interface ImageUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (markdown: string, imageUrl: string) => void;
}

const IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export function ImageUploadDialog({ open, onOpenChange, onInsert }: ImageUploadDialogProps) {
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<UploadResult | null>(null);
  const [originalFile, setOriginalFile] = useState<{ name: string; size: number; type: string } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false); // Start collapsed
  const [urlPreviewOpen, setUrlPreviewOpen] = useState(false); // URL preview also collapsed
  
  // Form fields
  const [altText, setAltText] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = useCallback(() => {
    setAltText('');
    setExternalUrl('');
    setPreviewUrl(null);
    setUploadedFile(null);
    setOriginalFile(null);
    setPreviewOpen(false);
    setUrlPreviewOpen(false);
    setProgress(0);
    setDragOver(false);
  }, []);

  const handleClose = useCallback(() => {
    resetForm();
    onOpenChange(false);
  }, [resetForm, onOpenChange]);

  const handleFileSelect = useCallback(async (file: File) => {
    // Validate file
    const validation = validateFile(file, { 
      maxSizeBytes: MAX_SIZE, 
      allowedTypes: IMAGE_TYPES 
    });
    
    if (!validation.valid) {
      toast.error(validation.error || 'Invalid file');
      return;
    }

    // Store original file info
    setOriginalFile({
      name: file.name,
      size: file.size,
      type: file.type
    });

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload to Firebase
    setUploading(true);
    setProgress(0);

    try {
      const result = await uploadFile(
        file, 
        'content', // category
        'images',  // customPath -> will be media/content/images/
        (p) => setProgress(p.progress)
      );

      setUploadedFile(result);
      setAltText(file.name.replace(/\.[^/.]+$/, '')); // Filename without extension
      toast.success('Image uploaded successfully!');
    } catch (err) {
      console.error('Upload failed:', err);
      toast.error('Upload failed. Please try again.');
      setPreviewUrl(null);
      setOriginalFile(null);
    } finally {
      setUploading(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    if (uploading) return;

    const file = e.dataTransfer.files[0];
    if (file && IMAGE_TYPES.includes(file.type)) {
      handleFileSelect(file);
    } else {
      toast.error('Please drop an image file');
    }
  }, [uploading, handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!uploading) {
      setDragOver(true);
    }
  }, [uploading]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleUrlPreview = () => {
    if (externalUrl.trim()) {
      setPreviewUrl(externalUrl.trim());
    }
  };

  const handleInsertClick = () => {
    let imageUrl = '';
    let alt = altText.trim() || 'image';

    if (mode === 'upload') {
      if (!uploadedFile) {
        toast.error('Please upload an image first');
        return;
      }
      imageUrl = uploadedFile.url;
    } else {
      if (!externalUrl.trim()) {
        toast.error('Please enter an image URL');
        return;
      }
      imageUrl = externalUrl.trim();
    }

    const markdown = `![${alt}](${imageUrl})`;
    onInsert(markdown, imageUrl);
    toast.success('Image inserted!');
    handleClose();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]" fullScreenOnMobile>
        <DialogHeader>
          <DialogTitle className="font-mono text-terminal-cyan flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            Insert Image
          </DialogTitle>
          <DialogDescription className="font-mono text-xs">
            Upload an image file or provide an external URL
          </DialogDescription>
        </DialogHeader>

        <Tabs value={mode} onValueChange={(v) => setMode(v as 'upload' | 'url')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload" className="font-mono text-xs gap-2">
              <Upload className="h-3.5 w-3.5" />
              Upload File
            </TabsTrigger>
            <TabsTrigger value="url" className="font-mono text-xs gap-2">
              <Link2 className="h-3.5 w-3.5" />
              External URL
            </TabsTrigger>
          </TabsList>

          {/* UPLOAD TAB */}
          <TabsContent value="upload" className="space-y-4">
            {/* Show Drop Zone when no file uploaded */}
            {!uploadedFile && !uploading && (
              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
                  dragOver
                    ? 'border-terminal-cyan bg-terminal-cyan/10'
                    : 'border-muted-foreground/30 hover:border-terminal-cyan/50'
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={IMAGE_TYPES.join(',')}
                  className="hidden"
                  onChange={handleFileInputChange}
                  disabled={uploading}
                />
                <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                <p className="font-mono text-sm text-foreground mb-1">
                  Drop your image here or click to browse
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  Supports: JPG, PNG, GIF, WebP, SVG
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  Max size: {formatFileSize(MAX_SIZE)}
                </p>
              </div>
            )}

            {/* Show progress while uploading */}
            {uploading && (
              <div className="border-2 border-dashed rounded-lg p-6 text-center border-terminal-cyan/50">
                <Loader2 className="h-10 w-10 mx-auto text-terminal-cyan animate-spin" />
                <p className="font-mono text-sm text-muted-foreground mt-3">
                  Uploading... {Math.round(progress)}%
                </p>
                <Progress value={progress} className="h-2 mt-3" />
              </div>
            )}

            {/* Show file info card after upload */}
            {uploadedFile && originalFile && !uploading && (
              <div className="border rounded-lg bg-muted/20 overflow-hidden">
                {/* File Info Header - Always visible */}
                <div className="p-3 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-md bg-terminal-cyan/10 flex items-center justify-center flex-shrink-0">
                    <FileImage className="h-5 w-5 text-terminal-cyan" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-mono text-sm text-foreground truncate">
                      {originalFile.name}
                    </p>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span className="font-mono text-[10px]">{formatFileSize(originalFile.size)}</span>
                      <span className="font-mono text-[10px]">-</span>
                      <span className="font-mono text-[10px] uppercase">{originalFile.type.split('/')[1]}</span>
                      <Check className="h-3 w-3 text-terminal-green ml-1" />
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={resetForm}
                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                {/* Collapsible Preview */}
                <Collapsible open={previewOpen} onOpenChange={setPreviewOpen}>
                  <CollapsibleTrigger asChild>
                    <button
                      type="button"
                      className="w-full px-3 py-2 flex items-center justify-center gap-2 border-t border-border/50 hover:bg-muted/30 transition-colors"
                    >
                      {previewOpen ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className="font-mono text-xs text-muted-foreground">
                        {previewOpen ? 'Hide Preview' : 'Show Preview'}
                      </span>
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="p-3 pt-0 flex justify-center">
                      {previewUrl && (
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="max-h-48 max-w-full rounded-md border border-zinc-800"
                        />
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            )}

            {/* Alt Text Input */}
            <div className="space-y-2">
              <Label htmlFor="alt-text" className="font-mono text-xs">
                Alt Text (Description)
              </Label>
              <Input
                id="alt-text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Describe the image..."
                className="font-mono text-sm"
                disabled={uploading}
              />
              <p className="font-mono text-[10px] text-muted-foreground">
                Used for accessibility and SEO
              </p>
            </div>
          </TabsContent>

          {/* URL TAB */}
          <TabsContent value="url" className="space-y-4">
            {/* URL Input */}
            <div className="space-y-2">
              <Label htmlFor="image-url" className="font-mono text-xs">
                Image URL
              </Label>
              <div className="flex gap-2">
                <Input
                  id="image-url"
                  value={externalUrl}
                  onChange={(e) => {
                    setExternalUrl(e.target.value);
                    setPreviewUrl(null);
                  }}
                  placeholder="https://example.com/image.jpg"
                  className="font-mono text-sm flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleUrlPreview}
                  disabled={!externalUrl.trim()}
                  className="font-mono text-xs"
                >
                  Preview
                </Button>
              </div>
            </div>

            {/* URL Preview - Collapsible */}
            {previewUrl && mode === 'url' && (
              <div className="border rounded-lg bg-muted/20 overflow-hidden">
                {/* URL Info Header */}
                <div className="p-3 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-md bg-terminal-cyan/10 flex items-center justify-center flex-shrink-0">
                    <Link2 className="h-5 w-5 text-terminal-cyan" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-mono text-xs text-foreground truncate">
                      {externalUrl}
                    </p>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span className="font-mono text-[10px]">External URL</span>
                      <Check className="h-3 w-3 text-terminal-green ml-1" />
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => {
                      setPreviewUrl(null);
                      setUrlPreviewOpen(false);
                    }}
                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                {/* Collapsible Preview */}
                <Collapsible open={urlPreviewOpen} onOpenChange={setUrlPreviewOpen}>
                  <CollapsibleTrigger asChild>
                    <button
                      type="button"
                      className="w-full px-3 py-2 flex items-center justify-center gap-2 border-t border-border/50 hover:bg-muted/30 transition-colors"
                    >
                      {urlPreviewOpen ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className="font-mono text-xs text-muted-foreground">
                        {urlPreviewOpen ? 'Hide Preview' : 'Show Preview'}
                      </span>
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="p-3 pt-0 flex justify-center">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="max-h-48 max-w-full rounded-md border border-zinc-800"
                        onError={() => {
                          toast.error('Failed to load image from URL');
                          setPreviewUrl(null);
                        }}
                      />
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            )}

            {/* Alt Text Input */}
            <div className="space-y-2">
              <Label htmlFor="alt-text-url" className="font-mono text-xs">
                Alt Text (Description)
              </Label>
              <Input
                id="alt-text-url"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Describe the image..."
                className="font-mono text-sm"
              />
            </div>
          </TabsContent>
        </Tabs>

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
            onClick={handleInsertClick}
            disabled={
              uploading || 
              (mode === 'upload' && !uploadedFile) || 
              (mode === 'url' && !externalUrl.trim())
            }
            className="font-mono text-xs bg-terminal-cyan text-black hover:bg-terminal-cyan/80"
          >
            <ImageIcon className="h-3.5 w-3.5 mr-1" />
            Insert Image
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
