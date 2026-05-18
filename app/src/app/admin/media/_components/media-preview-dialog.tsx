'use client';

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { FileAudio, FileText, Link2 } from 'lucide-react';
import type { MediaAsset } from '@/types';

interface MediaPreviewDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    asset: MediaAsset | null;
}

function extractYouTubeId(url: string): string | null {
    return url.match(
        /(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    )?.[1] ?? null;
}

function PreviewContent({ asset }: { asset: MediaAsset }) {
    switch (asset.type) {
        case 'image':
            return (
                <img
                    src={asset.url}
                    alt={asset.name}
                    className="max-h-[60vh] w-full object-contain"
                />
            );
        case 'video':
            return <video src={asset.url} controls className="max-h-[60vh] w-full" />;
        case 'audio':
            return (
                <div className="flex flex-col items-center gap-4 p-8">
                    <FileAudio className="h-16 w-16 text-blue-400" />
                    <audio src={asset.url} controls className="w-full" />
                </div>
            );
        case 'youtube': {
            const videoId = extractYouTubeId(asset.url);
            return videoId ? (
                <iframe
                    src={`https://www.youtube.com/embed/${videoId}`}
                    className="aspect-video w-full"
                    allowFullScreen
                />
            ) : (
                <p className="text-center text-muted-foreground">Invalid YouTube URL</p>
            );
        }
        case 'external_link':
            return (
                <div className="flex flex-col items-center gap-4 p-8">
                    <Link2 className="h-16 w-16 text-terminal-cyan" />
                    <a
                        href={asset.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-terminal-cyan underline"
                    >
                        {asset.url}
                    </a>
                </div>
            );
        case 'document':
            if (asset.mimeType === 'application/pdf') {
                return <iframe src={asset.url} className="h-[60vh] w-full" />;
            }
            return (
                <div className="flex flex-col items-center gap-4 p-8">
                    <FileText className="h-16 w-16 text-yellow-400" />
                    <a href={asset.url} download className="font-mono text-terminal-cyan underline">
                        Download Document
                    </a>
                </div>
            );
        default:
            return null;
    }
}

export function MediaPreviewDialog({ open, onOpenChange, asset }: MediaPreviewDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle className="font-mono text-terminal-cyan">
                        {asset?.name}
                    </DialogTitle>
                    {asset?.description && (
                        <DialogDescription className="font-mono text-xs">
                            {asset.description}
                        </DialogDescription>
                    )}
                </DialogHeader>
                {asset ? <PreviewContent asset={asset} /> : null}
                {asset?.tags && asset.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-4">
                        {asset.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="font-mono text-xs">
                                {tag}
                            </Badge>
                        ))}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

