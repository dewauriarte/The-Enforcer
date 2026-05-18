'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRecruitCourseStore } from "@/stores/recruit-course-store";
import {
    HelpCircle,
    BookOpen,
    Zap,
    Target,
    Brain,
    ChevronDown,
    ChevronUp,
    Mail,
    MessageCircle,
    ExternalLink,
    Shield,
    Flame,
    Clock,
    RotateCcw,
    Headphones,
    Mic,
    PenTool,
} from 'lucide-react';

interface FAQItem {
    question: string;
    answer: string;
    category: 'general' | 'system' | 'srs' | 'technical';
}

const faqItems: FAQItem[] = [
    {
        category: 'general',
        question: 'What is The Enforcer?',
        answer: 'The Enforcer is a military-style language learning platform designed to help you achieve fluency through intensive, structured training. We use proven methods from military language programs combined with modern spaced repetition technology.',
    },
    {
        category: 'general',
        question: 'How is this different from other language apps?',
        answer: 'Unlike casual learning apps, The Enforcer focuses on rapid fluency acquisition through three distinct modes: ACQUIRE (input), FORGE (drilling), and PERFORM (output). Our approach is based on military Foreign Service Institute (FSI) methods, emphasizing repetition and practical application over gamification.',
    },
    {
        category: 'general',
        question: 'How much time should I dedicate daily?',
        answer: 'For optimal results, we recommend 1-2 hours daily. However, even 30 minutes of focused practice can yield significant progress. Consistency is more important than duration - maintaining a daily streak will compound your learning.',
    },
    {
        category: 'system',
        question: 'What are ACQUIRE, FORGE, and PERFORM modes?',
        answer: 'These are our three learning phases: ACQUIRE is for passive input (listening, reading); FORGE is for active drilling and memorization; PERFORM is for production under pressure (speaking, writing). Each serves a specific purpose in the language acquisition process.',
    },
    {
        category: 'system',
        question: 'How do streaks work?',
        answer: 'Streaks track consecutive days of activity. Complete at least one meaningful activity (lesson, drill, or review session) each day to maintain your streak. Longer streaks unlock achievements and demonstrate your commitment to mastery.',
    },
    {
        category: 'system',
        question: 'What are XP points for?',
        answer: 'XP (experience points) measure your overall progress and effort. You earn XP by completing lessons, drills, quizzes, and SRS reviews. Accumulating XP increases your rank level and unlocks achievements.',
    },
    {
        category: 'srs',
        question: 'What is SRS (Spaced Repetition System)?',
        answer: 'SRS is a learning technique that shows you information just before you would forget it. By reviewing at optimal intervals, you move knowledge from short-term to long-term memory efficiently. Our system uses the FSRS algorithm for scientifically optimized review scheduling.',
    },
    {
        category: 'srs',
        question: 'What do Again, Hard, Good, Easy buttons mean?',
        answer: 'These rate your recall quality: Again (1) = forgot completely, reset card; Hard (2) = remembered with difficulty; Good (3) = remembered correctly; Easy (4) = remembered instantly. Your rating determines when you\'ll see the card again.',
    },
    {
        category: 'srs',
        question: 'How does the Error Bank work?',
        answer: 'The Error Bank automatically captures mistakes from your drills and quizzes. These errors are converted into SRS cards for targeted review, ensuring you practice your weak points until they become strengths.',
    },
    {
        category: 'technical',
        question: 'Can I use The Enforcer offline?',
        answer: 'Currently, The Enforcer requires an internet connection for full functionality. Some cached content may be available offline, but progress syncing and new content loading require connectivity.',
    },
    {
        category: 'technical',
        question: 'How do I switch between courses?',
        answer: 'Use the course selector in the top navigation bar or go to Settings > Active Course. Your progress is saved separately for each course, so you can study multiple languages without losing progress.',
    },
];

const categoryLabels: Record<string, { label: string; color: string }> = {
    general: { label: 'General', color: 'bg-[#00f3ff]/20 text-[#00f3ff] border-[#00f3ff]/30' },
    system: { label: 'System', color: 'bg-[#00ff41]/20 text-[#00ff41] border-[#00ff41]/30' },
    srs: { label: 'SRS', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
    technical: { label: 'Technical', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
};

export default function HelpPage() {
    const { activeCourse } = useRecruitCourseStore();
    const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
    const [activeCategory, setActiveCategory] = useState<string | null>(null);

    const filteredFAQs = activeCategory 
        ? faqItems.filter(item => item.category === activeCategory)
        : faqItems;

    const toggleFAQ = (index: number) => {
        setExpandedFAQ(expandedFAQ === index ? null : index);
    };

    return (
        <div className="space-y-8 font-mono">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-[#00f3ff] flex items-center gap-2">
                    <HelpCircle className="w-6 h-6" />
                    HELP CENTER
                </h1>
                <p className="text-zinc-500 text-sm mt-1">
                    {activeCourse?.flag} Training manual and support
                </p>
            </div>

            {/* Quick Links */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="border-zinc-800 bg-zinc-900/30 hover:border-[#00f3ff]/30 transition-colors cursor-pointer">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-[#00f3ff]/20 rounded-lg">
                                <BookOpen className="w-6 h-6 text-[#00f3ff]" />
                            </div>
                            <div>
                                <p className="text-white font-bold">Getting Started</p>
                                <p className="text-xs text-zinc-500">New recruit orientation</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-800 bg-zinc-900/30 hover:border-[#00ff41]/30 transition-colors cursor-pointer">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-[#00ff41]/20 rounded-lg">
                                <Brain className="w-6 h-6 text-[#00ff41]" />
                            </div>
                            <div>
                                <p className="text-white font-bold">Learning System</p>
                                <p className="text-xs text-zinc-500">How the method works</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-800 bg-zinc-900/30 hover:border-yellow-500/30 transition-colors cursor-pointer">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-yellow-500/20 rounded-lg">
                                <MessageCircle className="w-6 h-6 text-yellow-400" />
                            </div>
                            <div>
                                <p className="text-white font-bold">Contact Support</p>
                                <p className="text-xs text-zinc-500">Get help from command</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* The System Explained */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Shield className="w-5 h-5 text-[#00f3ff]" />
                        THE ENFORCER SYSTEM
                    </CardTitle>
                    <CardDescription className="text-zinc-500">
                        Understanding the three pillars of language mastery
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-6 md:grid-cols-3">
                        {/* ACQUIRE */}
                        <div className="p-6 rounded-lg border border-[#00f3ff]/30 bg-[#00f3ff]/5">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-[#00f3ff]/20 rounded-lg">
                                    <Headphones className="w-5 h-5 text-[#00f3ff]" />
                                </div>
                                <h3 className="text-[#00f3ff] font-bold text-lg">ACQUIRE</h3>
                            </div>
                            <p className="text-zinc-400 text-sm mb-4">
                                Passive input phase. Absorb the language through:
                            </p>
                            <ul className="space-y-2 text-xs text-zinc-500">
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#00f3ff] rounded-full" />
                                    Listening exercises
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#00f3ff] rounded-full" />
                                    Reading comprehension
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#00f3ff] rounded-full" />
                                    Video content
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#00f3ff] rounded-full" />
                                    Vocabulary extraction
                                </li>
                            </ul>
                            <Badge className="mt-4 bg-[#00f3ff]/20 text-[#00f3ff] border-[#00f3ff]/30">
                                INPUT PHASE
                            </Badge>
                        </div>

                        {/* FORGE */}
                        <div className="p-6 rounded-lg border border-[#00ff41]/30 bg-[#00ff41]/5">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-[#00ff41]/20 rounded-lg">
                                    <Zap className="w-5 h-5 text-[#00ff41]" />
                                </div>
                                <h3 className="text-[#00ff41] font-bold text-lg">FORGE</h3>
                            </div>
                            <p className="text-zinc-400 text-sm mb-4">
                                Active drilling phase. Build automaticity through:
                            </p>
                            <ul className="space-y-2 text-xs text-zinc-500">
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#00ff41] rounded-full" />
                                    Pattern drills
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#00ff41] rounded-full" />
                                    Substitution exercises
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#00ff41] rounded-full" />
                                    SRS flashcard review
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#00ff41] rounded-full" />
                                    Speed drills
                                </li>
                            </ul>
                            <Badge className="mt-4 bg-[#00ff41]/20 text-[#00ff41] border-[#00ff41]/30">
                                DRILL PHASE
                            </Badge>
                        </div>

                        {/* PERFORM */}
                        <div className="p-6 rounded-lg border border-[#ff0033]/30 bg-[#ff0033]/5">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-[#ff0033]/20 rounded-lg">
                                    <Mic className="w-5 h-5 text-[#ff0033]" />
                                </div>
                                <h3 className="text-[#ff0033] font-bold text-lg">PERFORM</h3>
                            </div>
                            <p className="text-zinc-400 text-sm mb-4">
                                Output under pressure. Prove mastery through:
                            </p>
                            <ul className="space-y-2 text-xs text-zinc-500">
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#ff0033] rounded-full" />
                                    Timed speaking tasks
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#ff0033] rounded-full" />
                                    Writing exercises
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#ff0033] rounded-full" />
                                    AI analysis feedback
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-[#ff0033] rounded-full" />
                                    Performance metrics
                                </li>
                            </ul>
                            <Badge className="mt-4 bg-[#ff0033]/20 text-[#ff0033] border-[#ff0033]/30">
                                OUTPUT PHASE
                            </Badge>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* SRS Explanation */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <RotateCcw className="w-5 h-5 text-yellow-400" />
                        SPACED REPETITION SYSTEM (SRS)
                    </CardTitle>
                    <CardDescription className="text-zinc-500">
                        The science behind efficient memorization
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">
                        <p className="text-zinc-400 text-sm">
                            The Enforcer uses the FSRS (Free Spaced Repetition Scheduler) algorithm to optimize 
                            your review intervals. This scientifically-proven method ensures you review material 
                            at the perfect moment - just before you would forget it.
                        </p>

                        <div className="grid gap-4 md:grid-cols-4">
                            <div className="p-4 bg-[#ff0033]/10 border border-[#ff0033]/30 rounded-lg text-center">
                                <span className="text-2xl font-bold text-[#ff0033]">1</span>
                                <p className="text-xs text-zinc-500 mt-1">Again</p>
                                <p className="text-xs text-zinc-600">Reset interval</p>
                            </div>
                            <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg text-center">
                                <span className="text-2xl font-bold text-orange-400">2</span>
                                <p className="text-xs text-zinc-500 mt-1">Hard</p>
                                <p className="text-xs text-zinc-600">Short interval</p>
                            </div>
                            <div className="p-4 bg-[#00ff41]/10 border border-[#00ff41]/30 rounded-lg text-center">
                                <span className="text-2xl font-bold text-[#00ff41]">3</span>
                                <p className="text-xs text-zinc-500 mt-1">Good</p>
                                <p className="text-xs text-zinc-600">Normal interval</p>
                            </div>
                            <div className="p-4 bg-[#00f3ff]/10 border border-[#00f3ff]/30 rounded-lg text-center">
                                <span className="text-2xl font-bold text-[#00f3ff]">4</span>
                                <p className="text-xs text-zinc-500 mt-1">Easy</p>
                                <p className="text-xs text-zinc-600">Extended interval</p>
                            </div>
                        </div>

                        <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
                            <h4 className="text-white font-bold text-sm mb-2 flex items-center gap-2">
                                <Clock className="w-4 h-4 text-[#00f3ff]" />
                                How Intervals Work
                            </h4>
                            <p className="text-zinc-400 text-xs">
                                New cards start at 1-day intervals. As you consistently rate cards as &quot;Good&quot; or &quot;Easy&quot;, 
                                the interval grows exponentially (1 day → 4 days → 10 days → 30 days → etc.). 
                                If you forget, the card resets to a shorter interval. This ensures difficult material 
                                gets more review while easy material gradually fades into long-term memory.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* FAQ Section */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <HelpCircle className="w-5 h-5 text-[#00f3ff]" />
                        FREQUENTLY ASKED QUESTIONS
                    </CardTitle>
                    <CardDescription className="text-zinc-500">
                        Common questions and answers
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {/* Category Filter */}
                    <div className="flex flex-wrap gap-2 mb-6">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setActiveCategory(null)}
                            className={`${!activeCategory ? 'bg-zinc-700 border-zinc-600' : 'bg-transparent border-zinc-700'} text-zinc-300`}
                        >
                            All
                        </Button>
                        {Object.entries(categoryLabels).map(([key, { label, color }]) => (
                            <Button
                                key={key}
                                variant="outline"
                                size="sm"
                                onClick={() => setActiveCategory(key)}
                                className={`${activeCategory === key ? color : 'bg-transparent border-zinc-700 text-zinc-400'}`}
                            >
                                {label}
                            </Button>
                        ))}
                    </div>

                    {/* FAQ Items */}
                    <div className="space-y-3">
                        {filteredFAQs.map((item, index) => (
                            <div
                                key={index}
                                className="border border-zinc-800 rounded-lg overflow-hidden"
                            >
                                <button
                                    onClick={() => toggleFAQ(index)}
                                    className="w-full p-4 flex items-center justify-between text-left hover:bg-zinc-800/30 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <Badge className={`text-xs ${categoryLabels[item.category].color}`}>
                                            {categoryLabels[item.category].label}
                                        </Badge>
                                        <span className="text-white text-sm">{item.question}</span>
                                    </div>
                                    {expandedFAQ === index ? (
                                        <ChevronUp className="w-5 h-5 text-zinc-500 flex-shrink-0" />
                                    ) : (
                                        <ChevronDown className="w-5 h-5 text-zinc-500 flex-shrink-0" />
                                    )}
                                </button>
                                {expandedFAQ === index && (
                                    <div className="px-4 pb-4 pt-0">
                                        <p className="text-zinc-400 text-sm pl-[72px]">
                                            {item.answer}
                                        </p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Contact Section */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Mail className="w-5 h-5 text-[#00f3ff]" />
                        CONTACT SUPPORT
                    </CardTitle>
                    <CardDescription className="text-zinc-500">
                        Need additional help? Reach out to command
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-2">
                        <a 
                            href="mailto:support@theenforcer.app" 
                            className="p-4 border border-zinc-800 rounded-lg hover:border-[#00f3ff]/30 transition-colors flex items-center gap-4"
                        >
                            <div className="p-3 bg-[#00f3ff]/20 rounded-lg">
                                <Mail className="w-5 h-5 text-[#00f3ff]" />
                            </div>
                            <div>
                                <p className="text-white font-medium">Email Support</p>
                                <p className="text-xs text-zinc-500">support@theenforcer.app</p>
                            </div>
                            <ExternalLink className="w-4 h-4 text-zinc-600 ml-auto" />
                        </a>
                        <a 
                            href="#" 
                            className="p-4 border border-zinc-800 rounded-lg hover:border-[#00ff41]/30 transition-colors flex items-center gap-4"
                        >
                            <div className="p-3 bg-[#00ff41]/20 rounded-lg">
                                <MessageCircle className="w-5 h-5 text-[#00ff41]" />
                            </div>
                            <div>
                                <p className="text-white font-medium">Community Discord</p>
                                <p className="text-xs text-zinc-500">Join fellow operators</p>
                            </div>
                            <ExternalLink className="w-4 h-4 text-zinc-600 ml-auto" />
                        </a>
                    </div>
                    <div className="mt-6 p-4 bg-zinc-800/30 rounded-lg border border-zinc-700">
                        <p className="text-zinc-400 text-xs">
                            <strong className="text-white">Response Time:</strong> We typically respond within 24-48 hours. 
                            For urgent issues, please include &quot;URGENT&quot; in your subject line.
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Version Info */}
            <div className="text-center text-xs text-zinc-600">
                <p>The Enforcer v1.0.0</p>
                <p className="mt-1">Built for serious language learners</p>
            </div>
        </div>
    );
}
