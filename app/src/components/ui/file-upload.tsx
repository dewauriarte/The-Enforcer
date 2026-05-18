'use client';

import { useState, useRef, useCallback } from 'react';
import { Upload, X, Loader2, FileText, Video, Music, Image as ImageIcon, Link2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    uploadFile,
    validateFile,
    formatFileSize,
    getFileTypeFromMime,
    type UploadCategory,
    type UploadResult
} from '@/lib/firebase/storage';

interface FileUploadProps {
    category: UploadCategory;
    customPath?: string;
    accept?: string;
    maxSizeBytes?: number;
    allowedTypes?: string[];
    value?: string;
    onChange: (result: UploadResult | null) => void;
    onUrlChange?: (url: string) => void;
    placeholder?: string;
    showUrlOption?: boolean;
    className?: string;
    disabled?: boolean;
}

export function FileUpload({
    category,
    customPath,
    accept = '*/*',
    maxSizeBytes = 50 * 1024 * 1024,
    allowedTypes,
    value,
    onChange,
    onUrlChange,
    placeholder = 'Click to upload or drag and drop',
    showUrlOption = true,
    className = '',
    disabled = false,
}: FileUploadProps) {
    const [mode, setMode] = useState<'upload' | 'url'>('upload');
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [uploadedFile, setUploadedFile] = useState<UploadResult | null>(null);
    const [urlInput, setUrlInput] = useState(value || '');
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = useCallback(async (file: File) => {
        setError(null);

        // Validate file
        const validation = validateFile(file, { maxSizeBytes, allowedTypes });
        if (!validation.valid) {
            setError(validation.error || 'Invalid file');
            return;
        }

        setUploading(true);
        setProgress(0);

        try {
            const result = await uploadFile(file, category, customPath, (p) => {
                setProgress(p.progress);
            });

            setUploadedFile(result);
            onChange(result);
        } catch (err) {
            console.error('Upload failed:', err);
            setError('Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    }, [category, customPath, maxSizeBytes, allowedTypes, onChange]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);

        if (disabled || uploading) return;

        const file = e.dataTransfer.files[0];
        if (file) {
            handleFileSelect(file);
        }
    }, [disabled, uploading, handleFileSelect]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        if (!disabled && !uploading) {
            setDragOver(true);
        }
    }, [disabled, uploading]);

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

    const handleUrlSubmit = () => {
        if (urlInput.trim()) {
            onUrlChange?.(urlInput.trim());
            onChange({
                url: urlInput.trim(),
                path: '',
                fileName: urlInput.split('/').pop() || 'external',
                fileSize: 0,
                mimeType: 'external/link',
            });
        }
    };

    const handleClear = () => {
        setUploadedFile(null);
        setUrlInput('');
        setError(null);
        setProgress(0);
        onChange(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const getFileIcon = (mimeType?: string) => {
        if (!mimeType) return <FileText className="h-8 w-8" />;
        const type = getFileTypeFromMime(mimeType);
        switch (type) {
            case 'video': return <Video className="h-8 w-8" />;
            case 'audio': return <Music className="h-8 w-8" />;
            case 'image': return <ImageIcon className="h-8 w-8" />;
            default: return <FileText className="h-8 w-8" />;
        }
    };

    // Show uploaded file or URL
    if (uploadedFile || (value && value.trim())) {
        const displayName = uploadedFile?.fileName || value?.split('/').pop() || 'File';
        const displaySize = uploadedFile?.fileSize ? formatFileSize(uploadedFile.fileSize) : '';

        return (
            <div className={`border rounded-lg p-3 bg-muted/30 ${className}`}>
                <div className="flex items-center gap-3 min-w-0 max-w-full">
                    <div className="flex-shrink-0 text-muted-foreground hidden sm:block">
                        {uploadedFile ? getFileIcon(uploadedFile.mimeType) : <Link2 className="h-8 w-8" />}
                    </div>
                    {/* Mobile icon (smaller) */}
                    <div className="flex-shrink-0 text-muted-foreground block sm:hidden">
                        {uploadedFile ? <FileText className="h-5 w-5" /> : <Link2 className="h-5 w-5" />}
                    </div>

                    <div className="flex-1 min-w-0">
                        <p className="font-mono text-[10px] sm:text-xs font-medium break-all whitespace-normal leading-tight">{displayName}</p>
                        {displaySize && (
                            <p className="font-mono text-xs text-muted-foreground">{displaySize}</p>
                        )}
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={handleClear}
                        className="text-terminal-red hover:text-terminal-red flex-shrink-0"
                        disabled={disabled}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className={className}>
            {showUrlOption ? (
                <Tabs value={mode} onValueChange={(v) => setMode(v as 'upload' | 'url')}>
                    <TabsList className="grid w-full grid-cols-2 h-7 mb-2">
                        <TabsTrigger value="upload" className="font-mono text-xs gap-1 h-6">
                            <Upload className="h-3 w-3" />
                            Upload
                        </TabsTrigger>
                        <TabsTrigger value="url" className="font-mono text-xs gap-1 h-6">
                            <Link2 className="h-3 w-3" />
                            URL
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="upload" className="mt-0">
                        <div
                            className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer ${dragOver
                                ? 'border-terminal-cyan bg-terminal-cyan/10'
                                : 'border-muted-foreground/30 hover:border-terminal-cyan/50'
                                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                            onDrop={handleDrop}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onClick={() => !disabled && !uploading && fileInputRef.current?.click()}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept={accept}
                                className="hidden"
                                onChange={handleFileInputChange}
                                disabled={disabled || uploading}
                            />

                            {uploading ? (
                                <div className="space-y-2">
                                    <Loader2 className="h-8 w-8 mx-auto text-terminal-cyan animate-spin" />
                                    <p className="font-mono text-xs text-muted-foreground">
                                        Uploading... {Math.round(progress)}%
                                    </p>
                                    <Progress value={progress} className="h-1" />
                                </div>
                            ) : (
                                <>
                                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                                    <p className="font-mono text-xs text-muted-foreground">
                                        {placeholder}
                                    </p>
                                    <p className="font-mono text-xs text-muted-foreground mt-1">
                                        Max {formatFileSize(maxSizeBytes)}
                                    </p>
                                </>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="url" className="mt-0">
                        <div className="flex gap-2">
                            <Input
                                value={urlInput}
                                onChange={(e) => setUrlInput(e.target.value)}
                                placeholder="https://..."
                                className="font-mono text-xs h-8"
                                disabled={disabled}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleUrlSubmit}
                                disabled={disabled || !urlInput.trim()}
                                className="font-mono text-xs h-8"
                            >
                                Add
                            </Button>
                        </div>
                    </TabsContent>
                </Tabs>
            ) : (
                <div
                    className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer ${dragOver
                        ? 'border-terminal-cyan bg-terminal-cyan/10'
                        : 'border-muted-foreground/30 hover:border-terminal-cyan/50'
                        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => !disabled && !uploading && fileInputRef.current?.click()}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept={accept}
                        className="hidden"
                        onChange={handleFileInputChange}
                        disabled={disabled || uploading}
                    />

                    {uploading ? (
                        <div className="space-y-2">
                            <Loader2 className="h-8 w-8 mx-auto text-terminal-cyan animate-spin" />
                            <p className="font-mono text-xs text-muted-foreground">
                                Uploading... {Math.round(progress)}%
                            </p>
                            <Progress value={progress} className="h-1" />
                        </div>
                    ) : (
                        <>
                            <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                            <p className="font-mono text-xs text-muted-foreground">
                                {placeholder}
                            </p>
                            <p className="font-mono text-xs text-muted-foreground mt-1">
                                Max {formatFileSize(maxSizeBytes)}
                            </p>
                        </>
                    )}
                </div>
            )}

            {error && (
                <p className="font-mono text-xs text-terminal-red mt-2">{error}</p>
            )}
        </div>
    );
}
