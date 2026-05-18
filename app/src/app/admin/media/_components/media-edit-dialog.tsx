'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, RefreshCw, X } from 'lucide-react';
import type { MediaAsset, MediaType } from '@/types';

interface MediaEditDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editingAsset: MediaAsset | null;
    editName: string;
    setEditName: (value: string) => void;
    editUrl: string;
    setEditUrl: (value: string) => void;
    editDescription: string;
    setEditDescription: (value: string) => void;
    editTags: string[];
    setEditTags: (tags: string[]) => void;
    editTagInput: string;
    setEditTagInput: (value: string) => void;
    allTags: string[];
    editNewFile: File | null;
    editFilePreview: string | null;
    onEditFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onClearNewFile: () => void;
    editSaving: boolean;
    onSave: () => void;
    onCancel: () => void;
    mediaTypeColors: Record<MediaType, string>;
    mediaTypeIcons: Record<MediaType, React.ReactNode>;
    formatBytes: (bytes: number) => string;
}

export function MediaEditDialog({
    open,
    onOpenChange,
    editingAsset,
    editName,
    setEditName,
    editUrl,
    setEditUrl,
    editDescription,
    setEditDescription,
    editTags,
    setEditTags,
    editTagInput,
    setEditTagInput,
    allTags,
    editNewFile,
    editFilePreview,
    onEditFileSelect,
    onClearNewFile,
    editSaving,
    onSave,
    onCancel,
    mediaTypeColors,
    mediaTypeIcons,
    formatBytes,
}: MediaEditDialogProps) {
    const canEditUrl = editingAsset?.type === 'youtube' || editingAsset?.type === 'external_link';
    const canReplaceFile = editingAsset && !canEditUrl;

    const addTag = () => {
        const next = editTagInput.trim();
        if (!next) return;
        if (editTags.includes(next)) return;
        setEditTags([...editTags, next]);
        setEditTagInput('');
    };

    const removeTag = (tag: string) => {
        setEditTags(editTags.filter((t) => t !== tag));
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="font-mono text-terminal-cyan">
                        EDIT MEDIA
                    </DialogTitle>
                    <DialogDescription className="font-mono text-xs">
                        Update media information
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Name</Label>
                        <Input
                            placeholder="Media name"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="font-mono text-sm"
                        />
                    </div>

                    {editingAsset && canEditUrl && (
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">
                                {editingAsset.type === 'youtube' ? 'YouTube URL' : 'External URL'}
                            </Label>
                            <Input
                                placeholder={editingAsset.type === 'youtube' ? 'https://www.youtube.com/watch?v=...' : 'https://...'}
                                value={editUrl}
                                onChange={(e) => setEditUrl(e.target.value)}
                                className="font-mono text-sm"
                            />
                        </div>
                    )}

                    {editingAsset && canReplaceFile && (
                        <div className="space-y-2">
                            <Label className="font-mono text-xs">Replace File</Label>
                            <div className="rounded-md border border-border p-3">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="h-12 w-12 rounded bg-black/20 flex items-center justify-center overflow-hidden">
                                        {editFilePreview ? (
                                            <img
                                                src={editFilePreview}
                                                alt="New file"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : editingAsset.type === 'image' ? (
                                            <img
                                                src={editingAsset.url}
                                                alt={editingAsset.name}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <span className={mediaTypeColors[editingAsset.type]}>
                                                {mediaTypeIcons[editingAsset.type]}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-mono text-xs text-muted-foreground truncate">
                                            {editNewFile ? (
                                                <span className="text-terminal-green">
                                                    New: {editNewFile.name}
                                                </span>
                                            ) : (
                                                <>Current: {editingAsset.mimeType || editingAsset.type}</>
                                            )}
                                        </p>
                                        <p className="font-mono text-xs text-muted-foreground">
                                            {editNewFile
                                                ? `${(editNewFile.size / 1024 / 1024).toFixed(2)} MB`
                                                : editingAsset.fileSize
                                                    ? formatBytes(editingAsset.fileSize)
                                                    : null}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <label className="flex-1">
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept={
                                                editingAsset.type === 'image'
                                                    ? 'image/*'
                                                    : editingAsset.type === 'audio'
                                                        ? 'audio/*'
                                                        : editingAsset.type === 'video'
                                                            ? 'video/*'
                                                            : '.pdf,.doc,.docx,.txt,.md'
                                            }
                                            onChange={onEditFileSelect}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="w-full font-mono text-xs"
                                            asChild
                                        >
                                            <span>
                                                <RefreshCw className="mr-2 h-3 w-3" />
                                                {editNewFile ? 'Change File' : 'Select New File'}
                                            </span>
                                        </Button>
                                    </label>
                                    {editNewFile && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={onClearNewFile}
                                            className="text-terminal-red"
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>

                                {editNewFile && (
                                    <p className="mt-2 font-mono text-xs text-terminal-green">
                                        ✓ New file selected. Click \"Save Changes\" to upload.
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Description</Label>
                        <Textarea
                            placeholder="Brief description..."
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            className="min-h-[80px] resize-none font-mono text-sm"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="font-mono text-xs">Tags</Label>
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <Input
                                    placeholder="Add tag..."
                                    value={editTagInput}
                                    onChange={(e) => setEditTagInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                                    className="font-mono text-sm"
                                    list="tag-suggestions"
                                />
                                <datalist id="tag-suggestions">
                                    {allTags
                                        .filter((t) => !editTags.includes(t) && t.toLowerCase().includes(editTagInput.toLowerCase()))
                                        .slice(0, 10)
                                        .map((tag) => (
                                            <option key={tag} value={tag} />
                                        ))}
                                </datalist>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={addTag}
                                disabled={!editTagInput.trim()}
                            >
                                Add
                            </Button>
                        </div>

                        {editTags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                                {editTags.map((tag) => (
                                    <Badge key={tag} variant="secondary" className="font-mono text-xs">
                                        {tag}
                                        <button
                                            type="button"
                                            onClick={() => removeTag(tag)}
                                            className="ml-1 hover:text-terminal-red"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        )}

                        {allTags.length > 0 && editTags.length < allTags.length && (
                            <div className="pt-2">
                                <p className="font-mono text-xs text-muted-foreground mb-1">
                                    Existing tags:
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {allTags
                                        .filter((t) => !editTags.includes(t))
                                        .slice(0, 15)
                                        .map((tag) => (
                                            <button
                                                key={tag}
                                                type="button"
                                                onClick={() => setEditTags([...editTags, tag])}
                                                className="rounded bg-muted/50 px-1.5 py-0.5 font-mono text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                            >
                                                + {tag}
                                            </button>
                                        ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        variant="ghost"
                        onClick={onCancel}
                        disabled={editSaving}
                        className="font-mono text-xs"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={onSave}
                        disabled={editSaving || !editName.trim()}
                        className="font-mono text-xs"
                    >
                        {editSaving ? (
                            <>
                                <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            'Save Changes'
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

