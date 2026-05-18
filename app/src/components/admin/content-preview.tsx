'use client';

import { Layers, ChevronDown, ChevronUp, FileText, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { MarkdownRenderer } from '@/components/ui/markdown-renderer';
import type { ContentPage } from '@/types';
import { useState } from 'react';

interface ContentPreviewProps {
    contentPages: ContentPage[];
}

export function ContentPreview({ contentPages }: ContentPreviewProps) {
    const [isOpen, setIsOpen] = useState(true);

    const totalMinutes = contentPages.reduce((sum, page) => sum + (page.estimatedMinutes || 0), 0);

    return (
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
            <Card>
                <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-accent/30 transition-colors">
                        <div className="flex items-center justify-between">
                            <CardTitle className="font-mono text-sm flex items-center gap-2">
                                <Layers className="h-4 w-4 text-blue-400" />
                                CONTENT PREVIEW
                            </CardTitle>
                            {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </div>
                    </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <CardContent className="pt-0">
                        {contentPages.length === 0 ? (
                            <p className="font-mono text-xs text-muted-foreground text-center py-4">
                                No content pages yet.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                <div className="flex items-center justify-between mb-3">
                                    <Badge variant="secondary" className="font-mono text-[10px]">
                                        {contentPages.length} {contentPages.length === 1 ? 'page' : 'pages'}
                                    </Badge>
                                    {totalMinutes > 0 && (
                                        <Badge variant="outline" className="font-mono text-[10px] flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            {totalMinutes} min
                                        </Badge>
                                    )}
                                </div>
                                {contentPages.map((page, index) => (
                                    <div key={page.id} className="border rounded-md p-3 hover:bg-accent/10 transition-colors">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-xs text-muted-foreground w-4">{index + 1}.</span>
                                                <FileText className="h-3 w-3 text-muted-foreground" />
                                                <span className="font-mono text-sm font-medium">{page.label || `Page ${index + 1}`}</span>
                                            </div>
                                            {page.estimatedMinutes && (
                                                <Badge variant="outline" className="font-mono text-[10px]">
                                                    {page.estimatedMinutes} min
                                                </Badge>
                                            )}
                                        </div>
                                        {page.content && (
                                            <div className="pl-6 text-xs text-muted-foreground line-clamp-2">
                                                <MarkdownRenderer content={page.content.substring(0, 150) + (page.content.length > 150 ? '...' : '')} />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </CollapsibleContent>
            </Card>
        </Collapsible>
    );
}
