import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ResourceItem } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Trash2, GripVertical, Link as LinkIcon, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

interface SortableResourceRowProps {
    id: string;
    resource: ResourceItem;
    onEdit?: (resource: ResourceItem) => void;
    onDelete?: (resource: ResourceItem) => void;
}

export function SortableResourceRow({ id, resource, onEdit, onDelete }: SortableResourceRowProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: resource.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={cn(
                "flex items-center gap-3 p-3 rounded-md border bg-card hover:bg-accent/50 transition-colors group",
                isDragging && "ring-2 ring-blue-400"
            )}
        >
            <div
                {...attributes}
                {...listeners}
                className="cursor-move text-muted-foreground hover:text-foreground shrink-0"
            >
                <GripVertical className="h-4 w-4" />
            </div>

            <div className="w-8 h-8 rounded bg-blue-400/10 flex items-center justify-center shrink-0">
                <LinkIcon className="h-4 w-4 text-blue-400" />
            </div>

            <div className="flex-1 min-w-0 pointer-events-none">
                <p className="font-mono text-sm font-medium truncate">
                    {resource.title}
                </p>
                <p className="font-mono text-xs text-muted-foreground truncate">
                    {resource.description || resource.url}
                </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
                <Badge variant="outline" className="font-mono text-xs hidden sm:inline-flex">
                    {resource.type}
                </Badge>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {resource.url && (
                        <a href={resource.url} target="_blank" rel="noopener noreferrer">
                            <Button variant="ghost" size="icon-sm" className="h-7 w-7">
                                <ExternalLink className="h-3 w-3" />
                            </Button>
                        </a>
                    )}
                    {onDelete && (
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            className="h-7 w-7 text-terminal-red hover:text-terminal-red hover:bg-terminal-red/10"
                            onClick={() => onDelete(resource)}
                        >
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
