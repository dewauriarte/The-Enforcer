'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useCourseContext } from '@/lib/course-context';
import { Zap, Pencil, MessageCircle, Trophy } from 'lucide-react';
import { SpeedPairsMinigame } from '@/components/minigames/speed-pairs';
import { FillGapMinigame } from '@/components/minigames/fill-gap';
import { RoleplayMinigame } from '@/components/minigames/roleplay';

export default function MinigamesPage() {
    const { courseId, course } = useCourseContext();
    const [activeTab, setActiveTab] = useState('speed-pairs');

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <Trophy className="h-6 w-6 text-yellow-400" />
                    <h1 className="font-mono text-2xl font-bold text-terminal-cyan">
                        MINIGAMES
                    </h1>
                </div>
                <p className="font-mono text-sm text-muted-foreground">
                    {course?.flag} {course?.name} - Practice in a fun and gamified way
                </p>
            </div>

            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-mono flex items-center gap-2">
                            <Zap className="h-4 w-4 text-yellow-400" />
                            SPEED PAIRS
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-muted-foreground">
                            Audio discrimination between similar sounds
                        </p>
                        <Badge variant="outline" className="mt-2 text-xs">
                            Pronunciation
                        </Badge>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-mono flex items-center gap-2">
                            <Pencil className="h-4w-4 text-terminal-cyan" />
                            FILL THE GAP
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-muted-foreground">
                            Complete sentences against the clock
                        </p>
                        <Badge variant="outline" className="mt-2 text-xs">
                            Grammar
                        </Badge>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-mono flex items-center gap-2">
                            <MessageCircle className="h-4 w-4 text-terminal-green" />
                            ROLEPLAY AI
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-muted-foreground">
                            Simulated conversations with feedback
                        </p>
                        <Badge variant="outline" className="mt-2 text-xs">
                            Speaking
                        </Badge>
                    </CardContent>
                </Card>
            </div>

            {/* Minigames Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="speed-pairs" className="font-mono text-xs">
                        <Zap className="h-4 w-4 mr-2" />
                        Speed Pairs
                    </TabsTrigger>
                    <TabsTrigger value="fill-gap" className="font-mono text-xs">
                        <Pencil className="h-4 w-4 mr-2" />
                        Fill the Gap
                    </TabsTrigger>
                    <TabsTrigger value="roleplay" className="font-mono text-xs">
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Roleplay AI
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="speed-pairs" className="mt-6">
                    <SpeedPairsMinigame
                        roundCount={10}
                        onComplete={(score, time) => {
                            console.log('Speed Pairs completed:', { score, time });
                        }}
                    />
                </TabsContent>

                <TabsContent value="fill-gap" className="mt-6">
                    <FillGapMinigame
                        roundCount={10}
                        timeLimit={90}
                        onComplete={(score, time) => {
                            console.log('Fill Gap completed:', { score, time });
                        }}
                    />
                </TabsContent>

                <TabsContent value="roleplay" className="mt-6">
                    <RoleplayMinigame
                        onComplete={(score, turnCount) => {
                            console.log('Roleplay completed:', { score, turnCount });
                        }}
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
}
