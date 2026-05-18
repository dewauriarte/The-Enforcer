import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface SortableOrderingItemProps {
    id: string;
    value: string;
    onChange: (value: string) => void;
    onDelete: () => void;
    placeholder?: string;
}

export function SortableOrderingItem({
    id,
    value,
    onChange,
    onDelete,
    placeholder
}: SortableOrderingItemProps) {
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
        zIndex: isDragging ? 1 : 0,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} className="flex items-center gap-2">
            <div
                {...attributes}
                {...listeners}
                className="cursor-move text-muted-foreground hover:text-foreground"
            >
                <GripVertical className="h-4 w-4" />
            </div>
            <Input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="font-mono text-sm"
            />
            <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={onDelete}
            >
                <Trash2 className="h-3 w-3" />
            </Button>
        </div>
    );
}
