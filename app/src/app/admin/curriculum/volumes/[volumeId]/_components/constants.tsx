import { Video, Music, Image as ImageIcon, FileIcon, Zap } from 'lucide-react';
import type { CEFRLevel } from '@/types';

// CEFR Levels
export const cefrLevels: CEFRLevel[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// Quiz type labels
export const quizTypeLabels: Record<string, string> = {
    fixed: 'Fixed',
    adaptive: 'Adaptive',
    placement: 'Placement',
    gate: 'Gate Test',
    initial: 'Initial Assessment',
    final: 'Final Exam',
    chapter_test: 'Chapter Test',
    lesson_quiz: 'Lesson Quiz',
};

// Quiz type colors
export const quizTypeColors: Record<string, string> = {
    fixed: 'text-blue-400 bg-blue-400/10',
    adaptive: 'text-purple-400 bg-purple-400/10',
    placement: 'text-terminal-cyan bg-terminal-cyan/10',
    gate: 'text-terminal-red bg-terminal-red/10',
    initial: 'text-yellow-400 bg-yellow-400/10',
    final: 'text-orange-400 bg-orange-400/10',
    chapter_test: 'text-green-400 bg-green-400/10',
    lesson_quiz: 'text-pink-400 bg-pink-400/10',
};

// Helper function for media icons
export const getMediaIcon = (type: string) => {
    switch (type) {
        case 'video': return <Video className="h-4 w-4 text-purple-400" />;
        case 'audio': return <Music className="h-4 w-4 text-blue-400" />;
        case 'image': return <ImageIcon className="h-4 w-4 text-green-400" />;
        default: return <FileIcon className="h-4 w-4 text-muted-foreground" />;
    }
};

// Helper function for drill icons
export const getDrillIcon = (type: string) => {
    return <Zap className="h-4 w-4 text-orange-400" />;
};

// Helper function for session mode colors
export const getModeColor = (mode: string) => {
    switch (mode) {
        case 'ACQUIRE': return 'text-blue-400 bg-blue-400/10';
        case 'FORGE': return 'text-yellow-400 bg-yellow-400/10';
        case 'PERFORM': return 'text-terminal-red bg-terminal-red/10';
        default: return 'text-muted-foreground bg-muted';
    }
};
