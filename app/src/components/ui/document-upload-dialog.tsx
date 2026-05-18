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
  FileText,
  X,
  ChevronDown,
  ChevronRight,
  File
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DocumentUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (url: string, title?: string, fileType?: string, fileSize?: string) => void;
}

const ACCEPTED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
];

const ACCEPTED_EXTENSIONS = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv';

export function DocumentUploadDialog({ open, onOpenChange, onInsert }: DocumentUploadDialogProps) {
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

  const getDocumentIcon = (type: string, name: string) => {
    if (type.includes('pdf') || name.endsWith('.pdf')) return '📄';
    if (type.includes('word') || name.endsWith('.doc') || name.endsWith('.docx')) return '📝';
    if (type.includes('excel') || type.includes('spreadsheet') || name.endsWith('.xls') || name.endsWith('.xlsx')) return '📊';
    if (type.includes('powerpoint') || type.includes('presentation') || name.endsWith('.ppt') || name.endsWith('.pptx')) return '📽️';
    if (type.includes('text') || name.endsWith('.txt') || name.endsWith('.csv')) return '📃';
    return '📎';
  };

  const handleFileSelect = useCallback(async (file: File) => {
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
      onInsert(
        uploadedFile.url, 
        title || uploadedFile.name,
        uploadedFile.type,
        formatFileSize(uploadedFile.size)
      );
      handleClose();
    } else if (activeTab === 'url' && externalUrl) {
      // Try to determine file type from URL
      const ext = externalUrl.split('.').pop()?.toLowerCase();
      let fileType = 'application/octet-stream';
      if (ext === 'pdf') fileType = 'application/pdf';
      else if (ext === 'doc' || ext === 'docx') fileType = 'application/msword';
      else if (ext === 'xls' || ext === 'xlsx') fileType = 'application/vnd.ms-excel';
      else if (ext === 'ppt' || ext === 'pptx') fileType = 'application/vnd.ms-powerpoint';
      
      onInsert(externalUrl, title || 'Document', fileType);
      handleClose();
    }
  };

  const canInsert = activeTab === 'upload' ? !!uploadedFile : !!externalUrl;
  const isPdf = uploadedFile?.type?.includes('pdf') || uploadedFile?.name?.endsWith('.pdf');

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]" fullScreenOnMobile>
        <DialogHeader>
          <DialogTitle className="font-mono text-terminal-cyan flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Insert Document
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
                  accept={ACCEPTED_EXTENSIONS}
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                />
                <FileText className="h-10 w-10 mx-auto mb-3 text-zinc-500" />
                <p className="font-mono text-sm text-zinc-400">
                  {isUploading ? 'Processing...' : 'Drop document here or click to browse'}
                </p>
                <p className="font-mono text-xs text-zinc-600 mt-1">
                  PDF, Word, Excel, PowerPoint, TXT, CSV
                </p>
              </div>
            ) : (
              <div className="border rounded-lg overflow-hidden bg-zinc-900/50">
                {/* File info header */}
                <div className="flex items-center gap-2 px-3 py-2 bg-zinc-800/50">
                  <span className="text-lg">{getDocumentIcon(uploadedFile.type, uploadedFile.name)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-mono text-xs text-zinc-300 truncate">{uploadedFile.name}</p>
                    <p className="font-mono text-[10px] text-zinc-500">
                      {formatFileSize(uploadedFile.size)}
                    </p>
                  </div>
                  
                  {isPdf && (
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
                  )}
                  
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
                
                {/* Collapsible PDF preview */}
                {previewExpanded && isPdf && (
                  <div className="border-t border-zinc-800">
                    <iframe
                      src={`${uploadedFile.url}#toolbar=0`}
                      className="w-full h-[200px] bg-white"
                      title={uploadedFile.name}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Title input */}
            {uploadedFile && (
              <div className="space-y-2">
                <Label htmlFor="doc-title" className="font-mono text-xs">Title (optional)</Label>
                <Input
                  id="doc-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Document title"
                  className="font-mono text-sm"
                />
              </div>
            )}
          </TabsContent>

          {/* URL Tab */}
          <TabsContent value="url" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="doc-url" className="font-mono text-xs">Document URL</Label>
              <Input
                id="doc-url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://example.com/document.pdf"
                className="font-mono text-sm"
              />
              <p className="font-mono text-[10px] text-zinc-500">
                Direct link to PDF, DOC, XLS, PPT or other document
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="doc-title-url" className="font-mono text-xs">Title (optional)</Label>
              <Input
                id="doc-title-url"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Document title"
                className="font-mono text-sm"
              />
            </div>

            {/* URL Preview */}
            {externalUrl && (
              <div className="border rounded-lg overflow-hidden bg-zinc-900/50">
                <div className="flex items-center gap-2 px-3 py-2 bg-zinc-800/50">
                  <FileText className="h-4 w-4 text-blue-400" />
                  <span className="font-mono text-xs text-zinc-400 truncate flex-1">{externalUrl}</span>
                </div>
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
            Insert Document
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
