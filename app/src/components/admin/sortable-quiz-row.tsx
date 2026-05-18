import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Quiz } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HelpCircle, ExternalLink, Trash2, GripVertical } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface SortableQuizRowProps {
    id: string;
    quiz: Quiz;
    onEdit?: (quiz: Quiz) => void;
    onDelete?: (quiz: Quiz) => void;
    onPreview?: (quiz: Quiz) => void;
}

export function SortableQuizRow({ id, quiz, onEdit, onDelete, onPreview }: SortableQuizRowProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: quiz.id });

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
                "flex items-center gap-2 p-2 rounded-md border bg-card hover:bg-accent/50 transition-colors group",
                isDragging && "ring-2 ring-terminal-green"
            )}
        >
            <div
                {...attributes}
                {...listeners}
                className="cursor-move text-muted-foreground hover:text-foreground"
            >
                <GripVertical className="h-4 w-4" />
            </div>

            <HelpCircle className="h-4 w-4 text-green-400 shrink-0" />

            <span className="font-mono text-xs truncate flex-1">
                {quiz.title}
            </span>

            <Badge variant="secondary" className="font-mono text-[10px] shrink-0 h-5">
                {quiz.questions?.length || 0} q
            </Badge>

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Link href={`/admin/quizzes?edit=${quiz.id}`}>
                    <Button variant="ghost" size="icon-sm" className="h-6 w-6">
                        <ExternalLink className="h-3 w-3" />
                    </Button>
                </Link>
                {onDelete && (
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        className="h-6 w-6 text-terminal-red hover:text-terminal-red hover:bg-terminal-red/10"
                        onClick={() => onDelete(quiz)}
                    >
                        <Trash2 className="h-3 w-3" />
                    </Button>
                )}
            </div>
        </div>
    );
}
