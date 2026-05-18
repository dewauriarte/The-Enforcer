'use client';

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { MediaAsset } from '@/types';
import { Download, ExternalLink, FileIcon, Music, Video, Image as ImageIcon } from 'lucide-react';
import { useState } from 'react';

interface MediaPreviewProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    media: MediaAsset | null;
}

export function MediaPreview({ open, onOpenChange, media }: MediaPreviewProps) {
    if (!media) return null;

    const renderPreview = () => {
        if (!media.url) {
            return (
                <div className="flex flex-col items-center justify-center p-12 bg-accent/20 rounded-lg">
                    <FileIcon className="h-16 w-16 text-muted-foreground mb-4" />
                    <p className="font-mono text-sm text-muted-foreground">No URL available for this asset</p>
                </div>
            );
        }

        switch (media.type) {
            case 'image':
                return (
                    <div className="flex items-center justify-center bg-black/5 rounded-lg overflow-hidden min-h-[200px]">
                        <img
                            src={media.url}
                            alt={media.name}
                            className="w-full h-auto max-h-[70vh] object-contain"
                        />
                    </div>
                );
            case 'video':
                return (
                    <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden shadow-lg">
                        <video
                            src={media.url}
                            controls
                            className="w-full h-full"
                        >
                            Your browser does not support the video tag.
                        </video>
                    </div>
                );
            case 'audio':
                return (
                    <div className="flex flex-col items-center justify-center p-8 bg-accent/10 rounded-lg gap-4 border border-border/50">
                        <div className="h-16 w-16 rounded-full bg-terminal-cyan/10 flex items-center justify-center mb-2">
                            <Music className="h-8 w-8 text-terminal-cyan" />
                        </div>
                        <audio src={media.url} controls className="w-full max-w-md" />
                    </div>
                );
            case 'youtube':
                // Extract video ID if possible, or just link
                // Simple regex for youtube ID
                const youtubeId = media.url.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([^#&?]*)/)?.[1];

                if (youtubeId) {
                    return (
                        <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden">
                            <iframe
                                width="100%"
                                height="100%"
                                src={`https://www.youtube.com/embed/${youtubeId}`}
                                title={media.name}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        </div>
                    );
                }
                return (
                    <div className="flex flex-col items-center justify-center p-12 bg-accent/20 rounded-lg">
                        <div className="flex flex-col items-center gap-4">
                            <Video className="h-16 w-16 text-red-500" />
                            <p className="font-mono text-sm">Preview not available in modal</p>
                            <Button asChild variant="outline" className="font-mono text-xs">
                                <a href={media.url} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Open on YouTube
                                </a>
                            </Button>
                        </div>
                    </div>
                );
            case 'document':
            case 'external_link':
            default:
                return (
                    <div className="flex flex-col items-center justify-center p-12 bg-accent/20 rounded-lg text-center">
                        <FileIcon className="h-16 w-16 text-blue-400 mb-4" />
                        <p className="font-mono text-sm text-muted-foreground mb-6 max-w-md">
                            This file type cannot be previewed directly. Please download it or open it in a new tab.
                        </p>
                        <div className="flex gap-4">
                            <Button asChild className="font-mono text-xs">
                                <a href={media.url} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Open External
                                </a>
                            </Button>
                        </div>
                    </div>
                );
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="font-mono text-terminal-cyan flex items-start gap-3 pr-8">
                        <div className="shrink-0 mt-0.5">
                            {media.type === 'image' && <ImageIcon className="h-5 w-5" />}
                            {media.type === 'video' && <Video className="h-5 w-5" />}
                            {media.type === 'audio' && <Music className="h-5 w-5" />}
                            {media.type === 'document' && <FileIcon className="h-5 w-5" />}
                        </div>
                        <span className="break-all leading-tight text-lg">{media.name}</span>
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs pl-8">
                        {media.description || 'No description provided'}
                    </DialogDescription>
                </DialogHeader>

                <Separator />

                <div className="my-4">
                    {renderPreview()}
                </div>

                <Separator />

                <div className="flex justify-end gap-2 mt-4">
                    {media.url && (media.type === 'image' || media.type === 'video' || media.type === 'audio' || media.type === 'document') && (
                        <Button asChild variant="outline" className="font-mono text-xs">
                            <a href={media.url} download target="_blank" rel="noopener noreferrer">
                                <Download className="mr-2 h-4 w-4" />
                                Download / Open Original
                            </a>
                        </Button>
                    )}
                    <Button variant="ghost" onClick={() => onOpenChange(false)} className="font-mono text-xs">
                        Close
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
