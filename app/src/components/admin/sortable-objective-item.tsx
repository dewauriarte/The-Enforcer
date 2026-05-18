import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface SortableObjectiveItemProps {
    id: string;
    value: string;
    index: number;
    onChange: (value: string) => void;
    onDelete: () => void;
    disabled?: boolean;
}

export function SortableObjectiveItem({
    id,
    value,
    index,
    onChange,
    onDelete,
    disabled
}: SortableObjectiveItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 1 : 0,
        position: 'relative' as const,
    };

    return (
        <div ref={setNodeRef} style={style} className="flex gap-2 items-center group mb-2">
            <div
                {...attributes}
                {...listeners}
                className="cursor-move p-1 text-muted-foreground hover:text-foreground"
            >
                <GripVertical className="h-4 w-4" />
            </div>
            <div className="w-6 h-6 rounded-full bg-terminal-green/10 flex items-center justify-center shrink-0">
                <span className="font-mono text-xs text-terminal-green">{index + 1}</span>
            </div>
            <Input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={`Objective ${index + 1}`}
                className="font-mono text-sm flex-1"
            />
            <Button
                variant="ghost"
                size="icon-sm"
                onClick={onDelete}
                disabled={disabled}
                className="opacity-0 group-hover:opacity-100"
            >
                <Trash2 className="h-4 w-4" />
            </Button>
        </div>
    );
}
