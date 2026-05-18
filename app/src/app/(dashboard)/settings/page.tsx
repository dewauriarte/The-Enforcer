'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/firebase/auth";
import { useRecruitCourseStore } from "@/stores/recruit-course-store";
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { getDefaultScreenPolicies } from '@/lib/ai/client-context';
import type { AIOutputPolicy, ScreenLanguagePolicyMap } from '@/types';
import {
    Settings,
    User,
    Globe,
    Bell,
    Target,
    Save,
    Check,
    AlertCircle,
    ChevronRight,
    Volume2,
} from 'lucide-react';

type PolicyScreenKey = 'quiz' | 'drill' | 'perform' | 'minigame' | 'adaptive_quiz' | 'feedback';

const NATIVE_LANGUAGE_OPTIONS: Array<{ value: string; label: string }> = [
    { value: 'es', label: 'Spanish (es)' },
    { value: 'en', label: 'English (en)' },
    { value: 'fr', label: 'French (fr)' },
    { value: 'de', label: 'German (de)' },
    { value: 'pt', label: 'Portuguese (pt)' },
    { value: 'it', label: 'Italian (it)' },
    { value: 'ru', label: 'Russian (ru)' },
    { value: 'ja', label: 'Japanese (ja)' },
    { value: 'ko', label: 'Korean (ko)' },
    { value: 'zh', label: 'Chinese (zh)' },
    { value: 'ar', label: 'Arabic (ar)' },
];

const POLICY_OPTIONS: Array<{ value: AIOutputPolicy; label: string }> = [
    { value: 'monolingual_target', label: 'Target language only' },
    { value: 'bilingual_support', label: 'Bilingual support' },
    { value: 'translation_first', label: 'Translation-first' },
    { value: 'coach_native', label: 'Coach in native language' },
];

const SCREEN_POLICY_ROWS: Array<{ key: PolicyScreenKey; label: string }> = [
    { key: 'quiz', label: 'Quiz Generation' },
    { key: 'drill', label: 'Drill Generation' },
    { key: 'perform', label: 'Perform Feedback' },
    { key: 'minigame', label: 'Minigames' },
    { key: 'adaptive_quiz', label: 'Adaptive Quiz' },
    { key: 'feedback', label: 'Realtime Feedback' },
];

interface UserSettings {
    displayName: string;
    nativeLanguage: string;
    screenLanguagePolicies: ScreenLanguagePolicyMap;
    dailyGoalMinutes: number;
    dailyGoalXP: number;
    notifications: {
        streakReminder: boolean;
        dailyGoalReminder: boolean;
        weeklyReport: boolean;
        newContent: boolean;
    };
    preferences: {
        soundEffects: boolean;
        autoPlayAudio: boolean;
    };
}

const defaultSettings: UserSettings = {
    displayName: '',
    nativeLanguage: 'es',
    screenLanguagePolicies: getDefaultScreenPolicies(),
    dailyGoalMinutes: 30,
    dailyGoalXP: 50,
    notifications: {
        streakReminder: true,
        dailyGoalReminder: true,
        weeklyReport: true,
        newContent: true,
    },
    preferences: {
        soundEffects: true,
        autoPlayAudio: true,
    },
};

export default function SettingsPage() {
    const { user, appUser } = useAuth();
    const { activeCourseId, courses, setActiveCourseId } = useRecruitCourseStore();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [settings, setSettings] = useState<UserSettings>(defaultSettings);
    const effectiveCourseId = activeCourseId || appUser?.activeCourseId || 'en';

    useEffect(() => {
        const loadSettings = async () => {
            if (!user) return;

            try {
                setLoading(true);
                
                // Load user settings from Firestore
                const userRef = doc(db, 'users', user.uid);
                const userDoc = await getDoc(userRef);
                
                if (userDoc.exists()) {
                    const data = userDoc.data();
                    setSettings({
                        displayName: data.displayName || user.displayName || '',
                        nativeLanguage: data.nativeLanguage || 'es',
                        screenLanguagePolicies: {
                            ...getDefaultScreenPolicies(),
                            ...(data.screenLanguagePoliciesByCourse?.[effectiveCourseId] || data.screenLanguagePolicies || {}),
                        },
                        dailyGoalMinutes: data.settings?.dailyGoalMinutes || 30,
                        dailyGoalXP: data.settings?.dailyGoalXP || 50,
                        notifications: {
                            streakReminder: data.settings?.notifications?.streakReminder ?? true,
                            dailyGoalReminder: data.settings?.notifications?.dailyGoalReminder ?? true,
                            weeklyReport: data.settings?.notifications?.weeklyReport ?? true,
                            newContent: data.settings?.notifications?.newContent ?? true,
                        },
                        preferences: {
                            soundEffects: data.settings?.preferences?.soundEffects ?? true,
                            autoPlayAudio: data.settings?.preferences?.autoPlayAudio ?? true,
                        },
                    });
                } else {
                    setSettings({
                        ...defaultSettings,
                        displayName: user.displayName || '',
                    });
                }
            } catch (err) {
                console.error('Error loading settings:', err);
                setError('Failed to load settings');
            } finally {
                setLoading(false);
            }
        };

        loadSettings();
    }, [user, effectiveCourseId]);

    const handleSave = async () => {
        if (!user) return;

        try {
            setSaving(true);
            setError(null);

            // Update Firebase Auth profile
            if (auth.currentUser && settings.displayName !== user.displayName) {
                await updateProfile(auth.currentUser, {
                    displayName: settings.displayName,
                });
            }

            // Update Firestore user document
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
                displayName: settings.displayName,
                nativeLanguage: settings.nativeLanguage,
                screenLanguagePolicies: settings.screenLanguagePolicies,
                [`screenLanguagePoliciesByCourse.${effectiveCourseId}`]: settings.screenLanguagePolicies,
                settings: {
                    dailyGoalMinutes: settings.dailyGoalMinutes,
                    dailyGoalXP: settings.dailyGoalXP,
                    notifications: settings.notifications,
                    preferences: settings.preferences,
                },
                updatedAt: new Date(),
            });

            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            console.error('Error saving settings:', err);
            setError('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const handleCourseChange = async (courseId: string) => {
        await setActiveCourseId(courseId);
    };

    if (loading) {
        return (
            <div className="space-y-8 font-mono">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-48 bg-zinc-800" />
                    <Skeleton className="h-4 w-64 bg-zinc-800" />
                </div>
                <div className="space-y-6">
                    {[...Array(4)].map((_, i) => (
                        <Skeleton key={i} className="h-48 bg-zinc-800" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 font-mono max-w-3xl">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-[#00f3ff] flex items-center gap-2">
                        <Settings className="w-6 h-6" />
                        SETTINGS
                    </h1>
                    <p className="text-zinc-500 text-sm mt-1">
                        Configure your training preferences
                    </p>
                </div>
                <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-[#00f3ff] hover:bg-[#00f3ff]/80 text-black font-bold"
                >
                    {saving ? (
                        <>Saving...</>
                    ) : saved ? (
                        <>
                            <Check className="w-4 h-4 mr-2" />
                            Saved
                        </>
                    ) : (
                        <>
                            <Save className="w-4 h-4 mr-2" />
                            Save Changes
                        </>
                    )}
                </Button>
            </div>

            {error && (
                <div className="flex items-center gap-2 p-4 bg-[#ff0033]/10 border border-[#ff0033]/30 rounded-lg text-[#ff0033]">
                    <AlertCircle className="w-5 h-5" />
                    <span className="text-sm">{error}</span>
                </div>
            )}

            {/* Profile Section */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <User className="w-5 h-5 text-[#00f3ff]" />
                        PROFILE
                    </CardTitle>
                    <CardDescription className="text-zinc-500">
                        Your personal information
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="displayName" className="text-zinc-400">
                            Display Name
                        </Label>
                        <Input
                            id="displayName"
                            value={settings.displayName}
                            onChange={(e) => setSettings({ ...settings, displayName: e.target.value })}
                            className="bg-zinc-800 border-zinc-700 text-white"
                            placeholder="Enter your name"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-zinc-400">Email</Label>
                        <Input
                            value={user?.email || ''}
                            disabled
                            className="bg-zinc-800/50 border-zinc-700 text-zinc-500"
                        />
                        <p className="text-xs text-zinc-600">
                            Email cannot be changed
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* AI Language Context */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Globe className="w-5 h-5 text-[#00f3ff]" />
                        AI LANGUAGE CONTEXT
                    </CardTitle>
                    <CardDescription className="text-zinc-500">
                        Configure how AI responds for the active course ({effectiveCourseId})
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label className="text-zinc-400">Native Language (L1)</Label>
                        <select
                            value={settings.nativeLanguage}
                            onChange={(e) =>
                                setSettings({
                                    ...settings,
                                    nativeLanguage: e.target.value,
                                })
                            }
                            className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white"
                        >
                            {NATIVE_LANGUAGE_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-3">
                        <Label className="text-zinc-400">Output Policy By Screen</Label>
                        {SCREEN_POLICY_ROWS.map((row) => (
                            <div key={row.key} className="grid grid-cols-1 gap-2 rounded-lg border border-zinc-800 p-3 md:grid-cols-2 md:items-center">
                                <p className="text-sm text-white">{row.label}</p>
                                <select
                                    value={settings.screenLanguagePolicies[row.key] || 'monolingual_target'}
                                    onChange={(e) =>
                                        setSettings({
                                            ...settings,
                                            screenLanguagePolicies: {
                                                ...settings.screenLanguagePolicies,
                                                [row.key]: e.target.value as AIOutputPolicy,
                                            },
                                        })
                                    }
                                    className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-white"
                                >
                                    {POLICY_OPTIONS.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Course Selection */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Globe className="w-5 h-5 text-[#00f3ff]" />
                        ACTIVE COURSE
                    </CardTitle>
                    <CardDescription className="text-zinc-500">
                        Select which language course to focus on
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {courses.map((course) => (
                            <button
                                key={course.id}
                                onClick={() => handleCourseChange(course.id)}
                                className={`w-full p-4 rounded-lg border transition-all flex items-center justify-between ${
                                    activeCourseId === course.id
                                        ? 'border-[#00f3ff]/50 bg-[#00f3ff]/10'
                                        : 'border-zinc-800 bg-zinc-800/30 hover:border-zinc-700'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">{course.flag}</span>
                                    <div className="text-left">
                                        <p className="text-white font-medium">{course.name}</p>
                                        <p className="text-xs text-zinc-500">{course.nativeName}</p>
                                    </div>
                                </div>
                                {activeCourseId === course.id ? (
                                    <Badge className="bg-[#00f3ff]/20 text-[#00f3ff] border-[#00f3ff]/30">
                                        Active
                                    </Badge>
                                ) : (
                                    <ChevronRight className="w-5 h-5 text-zinc-600" />
                                )}
                            </button>
                        ))}
                        {courses.length === 0 && (
                            <p className="text-zinc-500 text-center py-4">
                                No courses available
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Daily Goals */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Target className="w-5 h-5 text-[#00f3ff]" />
                        DAILY GOALS
                    </CardTitle>
                    <CardDescription className="text-zinc-500">
                        Set your daily training targets
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        <Label className="text-zinc-400">Daily Time Goal</Label>
                        <div className="flex gap-3">
                            {[15, 30, 45, 60, 90].map((mins) => (
                                <button
                                    key={mins}
                                    onClick={() => setSettings({ ...settings, dailyGoalMinutes: mins })}
                                    className={`flex-1 p-3 rounded-lg border transition-all ${
                                        settings.dailyGoalMinutes === mins
                                            ? 'border-[#00f3ff]/50 bg-[#00f3ff]/10 text-[#00f3ff]'
                                            : 'border-zinc-800 bg-zinc-800/30 text-zinc-400 hover:border-zinc-700'
                                    }`}
                                >
                                    <span className="block text-lg font-bold">{mins}</span>
                                    <span className="block text-xs">min</span>
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-4">
                        <Label className="text-zinc-400">Daily XP Goal</Label>
                        <div className="flex gap-3">
                            {[25, 50, 100, 150, 200].map((xp) => (
                                <button
                                    key={xp}
                                    onClick={() => setSettings({ ...settings, dailyGoalXP: xp })}
                                    className={`flex-1 p-3 rounded-lg border transition-all ${
                                        settings.dailyGoalXP === xp
                                            ? 'border-[#00ff41]/50 bg-[#00ff41]/10 text-[#00ff41]'
                                            : 'border-zinc-800 bg-zinc-800/30 text-zinc-400 hover:border-zinc-700'
                                    }`}
                                >
                                    <span className="block text-lg font-bold">{xp}</span>
                                    <span className="block text-xs">XP</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Notifications */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Bell className="w-5 h-5 text-[#00f3ff]" />
                        NOTIFICATIONS
                    </CardTitle>
                    <CardDescription className="text-zinc-500">
                        Control what alerts you receive
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                        <div>
                            <p className="text-white">Streak Reminder</p>
                            <p className="text-xs text-zinc-500">Get reminded to maintain your streak</p>
                        </div>
                        <Switch
                            checked={settings.notifications.streakReminder}
                            onCheckedChange={(checked) => 
                                setSettings({
                                    ...settings,
                                    notifications: { ...settings.notifications, streakReminder: checked }
                                })
                            }
                        />
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                        <div>
                            <p className="text-white">Daily Goal Reminder</p>
                            <p className="text-xs text-zinc-500">Reminder when you haven&apos;t met your goal</p>
                        </div>
                        <Switch
                            checked={settings.notifications.dailyGoalReminder}
                            onCheckedChange={(checked) => 
                                setSettings({
                                    ...settings,
                                    notifications: { ...settings.notifications, dailyGoalReminder: checked }
                                })
                            }
                        />
                    </div>
                    <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                        <div>
                            <p className="text-white">Weekly Progress Report</p>
                            <p className="text-xs text-zinc-500">Receive a weekly summary of your progress</p>
                        </div>
                        <Switch
                            checked={settings.notifications.weeklyReport}
                            onCheckedChange={(checked) => 
                                setSettings({
                                    ...settings,
                                    notifications: { ...settings.notifications, weeklyReport: checked }
                                })
                            }
                        />
                    </div>
                    <div className="flex items-center justify-between py-3">
                        <div>
                            <p className="text-white">New Content Alerts</p>
                            <p className="text-xs text-zinc-500">Be notified when new lessons are available</p>
                        </div>
                        <Switch
                            checked={settings.notifications.newContent}
                            onCheckedChange={(checked) => 
                                setSettings({
                                    ...settings,
                                    notifications: { ...settings.notifications, newContent: checked }
                                })
                            }
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Preferences */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Volume2 className="w-5 h-5 text-[#00f3ff]" />
                        PREFERENCES
                    </CardTitle>
                    <CardDescription className="text-zinc-500">
                        Customize your learning experience
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                        <div>
                            <p className="text-white">Sound Effects</p>
                            <p className="text-xs text-zinc-500">Play sounds for correct/incorrect answers</p>
                        </div>
                        <Switch
                            checked={settings.preferences.soundEffects}
                            onCheckedChange={(checked) => 
                                setSettings({
                                    ...settings,
                                    preferences: { ...settings.preferences, soundEffects: checked }
                                })
                            }
                        />
                    </div>
                    <div className="flex items-center justify-between py-3">
                        <div>
                            <p className="text-white">Auto-play Audio</p>
                            <p className="text-xs text-zinc-500">Automatically play audio in lessons and drills</p>
                        </div>
                        <Switch
                            checked={settings.preferences.autoPlayAudio}
                            onCheckedChange={(checked) => 
                                setSettings({
                                    ...settings,
                                    preferences: { ...settings.preferences, autoPlayAudio: checked }
                                })
                            }
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Account Info */}
            <Card className="border-zinc-800 bg-zinc-900/30">
                <CardHeader>
                    <CardTitle className="text-white">ACCOUNT</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between py-2 border-b border-zinc-800">
                            <span className="text-zinc-500">User ID</span>
                            <span className="text-zinc-400 font-mono text-xs">{user?.uid?.slice(0, 12)}...</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-zinc-800">
                            <span className="text-zinc-500">Role</span>
                            <Badge variant="outline" className="border-zinc-700 text-zinc-400">
                                {appUser?.role || 'RECRUIT'}
                            </Badge>
                        </div>
                        <div className="flex justify-between py-2">
                            <span className="text-zinc-500">Member Since</span>
                            <span className="text-zinc-400">
                                {appUser?.createdAt 
                                    ? new Date(appUser.createdAt).toLocaleDateString() 
                                    : 'N/A'}
                            </span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
