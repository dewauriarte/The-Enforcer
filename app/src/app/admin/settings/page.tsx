'use client';

import { useCallback, useEffect, useState } from 'react';
import { 
    Settings, 
    Key, 
    Cpu, 
    Eye, 
    EyeOff, 
    Check, 
    X, 
    Loader2, 
    AlertTriangle,
    Info,
    Zap,
    DollarSign,
    Sparkles,
    RefreshCw,
    ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Alert,
    AlertDescription,
    AlertTitle,
} from '@/components/ui/alert';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/lib/firebase/auth';
import { getAISettings, updateAISettings } from '@/lib/firebase/admin';
import type { AIRequestLog, AISettings, AIMonthlyMetrics, GeminiModelId, GeminiModelInfo, ReasoningMode } from '@/types';
import {
    DEFAULT_FALLBACK_MODEL,
    DEFAULT_PRIMARY_MODEL,
    DEFAULT_REASONING_MODE,
    GEMINI_MODELS,
    getFreeTierModels,
    getGeminiModelInfo,
} from '@/lib/ai/models';

const REASONING_MODE_OPTIONS: Array<{
    value: ReasoningMode;
    label: string;
    description: string;
}> = [
    {
        value: 'off',
        label: 'Off',
        description: 'Prioritize speed and lower token usage.',
    },
    {
        value: 'low',
        label: 'Low',
        description: 'Light reasoning with minimal extra cost.',
    },
    {
        value: 'medium',
        label: 'Medium',
        description: 'Recommended mix of quality, cost, and latency.',
    },
    {
        value: 'high',
        label: 'High',
        description: 'More deliberate responses with higher token usage.',
    },
];

export default function AISettingsPage() {
    const { appUser, user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [validating, setValidating] = useState(false);
    const [showApiKey, setShowApiKey] = useState(false);
    const [validationResult, setValidationResult] = useState<{
        success: boolean;
        message: string;
    } | null>(null);

    // Form state
    const [apiKey, setApiKey] = useState('');
    const [hasExistingKey, setHasExistingKey] = useState(false);
    const [selectedModel, setSelectedModel] = useState<GeminiModelId>(DEFAULT_PRIMARY_MODEL);
    const [fallbackModel, setFallbackModel] = useState<GeminiModelId>(DEFAULT_FALLBACK_MODEL);
    const [reasoningMode, setReasoningMode] = useState<ReasoningMode>(DEFAULT_REASONING_MODE);
    const [temperature, setTemperature] = useState(0.7);
    const [topP, setTopP] = useState(0.8);
    const [topK, setTopK] = useState(40);
    const [maxOutputTokens, setMaxOutputTokens] = useState(1024);
    const [isConfigured, setIsConfigured] = useState(false);
    const [lastValidated, setLastValidated] = useState<Date | null>(null);
    const [analyticsLoading, setAnalyticsLoading] = useState(false);
    const [monthlyMetrics, setMonthlyMetrics] = useState<AIMonthlyMetrics[]>([]);
    const [requestLogs, setRequestLogs] = useState<AIRequestLog[]>([]);
    const [analyticsCourseFilter, setAnalyticsCourseFilter] = useState<string>('all');

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        setLoading(true);
        try {
            const settings = await getAISettings();
            if (settings.apiKey) {
                setHasExistingKey(true);
                setApiKey(''); // Don't show actual key
            }
            setSelectedModel(settings.selectedModel);
            setFallbackModel(settings.fallbackModel);
            setReasoningMode(settings.reasoningMode || DEFAULT_REASONING_MODE);
            setTemperature(settings.temperature);
            setTopP(settings.topP);
            setTopK(settings.topK);
            setMaxOutputTokens(settings.maxOutputTokens);
            setIsConfigured(settings.isConfigured);
            setLastValidated(settings.lastValidated || null);
        } catch (error) {
            console.error('Error loading settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadAnalytics = useCallback(async () => {
        if (!user) {
            setMonthlyMetrics([]);
            setRequestLogs([]);
            return;
        }

        setAnalyticsLoading(true);
        try {
            const idToken = await user.getIdToken();
            const response = await fetch('/api/admin/ai-analytics?metricsLimit=24&logsLimit=15', {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${idToken}`,
                },
            });

            const data = await response.json().catch(() => ({} as any));
            if (!response.ok) {
                throw new Error(data?.error || 'Failed to load analytics');
            }

            setMonthlyMetrics(Array.isArray(data?.metrics) ? data.metrics : []);
            setRequestLogs(Array.isArray(data?.logs) ? data.logs : []);
        } catch (error) {
            console.error('Error loading AI analytics:', error);
        } finally {
            setAnalyticsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        loadAnalytics();
    }, [loadAnalytics]);

    const handleValidateKey = async () => {
        if (!apiKey && !hasExistingKey) {
            setValidationResult({ success: false, message: 'Please enter an API key' });
            return;
        }

        setValidating(true);
        setValidationResult(null);

        try {
            const idToken = await user?.getIdToken();
            if (!idToken) {
                setValidationResult({ success: false, message: 'Not authenticated. Please sign in again.' });
                return;
            }

            const response = await fetch('/api/admin/validate-api-key', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({
                    apiKey: apiKey || 'USE_EXISTING',
                    model: selectedModel,
                }),
            });

            const data = await response.json();
            
            if (data.success) {
                setValidationResult({ success: true, message: `API key valid! Model: ${data.model}` });
            } else {
                setValidationResult({ success: false, message: data.error || 'Validation failed' });
            }
        } catch {
            setValidationResult({ success: false, message: 'Failed to validate API key' });
        } finally {
            setValidating(false);
        }
    };

    const handleSave = async () => {
        if (!appUser) return;

        setSaving(true);
        try {
            const updates: Partial<AISettings> = {
                selectedModel,
                fallbackModel,
                reasoningMode,
                temperature,
                topP,
                topK,
                maxOutputTokens,
            };

            // Only update API key if a new one was entered
            if (apiKey) {
                updates.apiKey = apiKey;
                updates.isConfigured = true;
                updates.lastValidated = new Date();
            }

            await updateAISettings(updates, appUser.id);
            
            if (apiKey) {
                setHasExistingKey(true);
                setApiKey('');
            }
            setIsConfigured(true);

            setValidationResult({ success: true, message: 'Settings saved successfully!' });
        } catch (error) {
            console.error('Error saving settings:', error);
            setValidationResult({ success: false, message: 'Failed to save settings' });
        } finally {
            setSaving(false);
        }
    };

    const getSelectedModelInfo = (): GeminiModelInfo | undefined => {
        return getGeminiModelInfo(selectedModel);
    };

    const modelInfo = getSelectedModelInfo();
    const availableAnalyticsCourses = Array.from(
        new Set(monthlyMetrics.map((metric) => metric.courseId).filter(Boolean))
    ).sort();
    const filteredMonthlyMetrics = analyticsCourseFilter === 'all'
        ? monthlyMetrics
        : monthlyMetrics.filter((metric) => metric.courseId === analyticsCourseFilter);
    const filteredRequestLogs = analyticsCourseFilter === 'all'
        ? requestLogs
        : requestLogs.filter((log) => log.courseId === analyticsCourseFilter);

    const totals = filteredMonthlyMetrics.reduce(
        (acc, metric) => {
            acc.totalRequests += Number(metric.totalRequests || 0);
            acc.successfulRequests += Number(metric.successfulRequests || 0);
            acc.estimatedCostUsd += Number(metric.estimatedCostUsd || 0);
            return acc;
        },
        { totalRequests: 0, successfulRequests: 0, estimatedCostUsd: 0 }
    );

    const successRate = totals.totalRequests > 0
        ? (totals.successfulRequests / totals.totalRequests) * 100
        : 0;

    const formatUsd = (amount: number) => `$${amount.toFixed(4)}`;
    const formatInt = (value: number) => new Intl.NumberFormat().format(Math.round(value));

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-terminal-cyan" />
            </div>
        );
    }

    return (
        <TooltipProvider>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan flex items-center gap-2">
                            <Settings className="h-6 w-6" />
                            AI SETTINGS
                        </h1>
                        <p className="font-mono text-xs sm:text-sm text-muted-foreground">
                            Configure Gemini API and model preferences
                        </p>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:justify-end sm:items-center">
                        <Button
                            variant="ghost"
                            onClick={() => {
                                loadSettings();
                                loadAnalytics();
                            }}
                            disabled={loading}
                            className="font-mono text-xs w-full sm:w-auto"
                        >
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Refresh
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={saving}
                            className="font-mono text-xs w-full sm:w-auto"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Check className="mr-2 h-4 w-4" />
                                    Save Settings
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                {/* Status Alert */}
                {!isConfigured && (
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle className="font-mono">AI Not Configured</AlertTitle>
                        <AlertDescription className="font-mono text-xs">
                            Add your Gemini API key to enable AI features like quiz generation and feedback.
                        </AlertDescription>
                    </Alert>
                )}

                {validationResult && (
                    <Alert variant={validationResult.success ? 'default' : 'destructive'}>
                        {validationResult.success ? (
                            <Check className="h-4 w-4 text-terminal-green" />
                        ) : (
                            <X className="h-4 w-4" />
                        )}
                        <AlertDescription className="font-mono text-xs">
                            {validationResult.message}
                        </AlertDescription>
                    </Alert>
                )}

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* API Key Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-mono text-sm">
                                <Key className="h-4 w-4 text-terminal-cyan" />
                                API KEY
                            </CardTitle>
                            <CardDescription className="font-mono text-xs">
                                Get your API key from{' '}
                                <a 
                                    href="https://aistudio.google.com/apikey" 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-terminal-cyan hover:underline inline-flex items-center gap-1"
                                >
                                    Google AI Studio
                                    <ExternalLink className="h-3 w-3" />
                                </a>
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Gemini API Key</Label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <Input
                                            type={showApiKey ? 'text' : 'password'}
                                            value={apiKey}
                                            onChange={(e) => setApiKey(e.target.value)}
                                            placeholder={hasExistingKey ? '••••••••••••••••' : 'AIza...'}
                                            className="font-mono text-sm pr-10"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                                            onClick={() => setShowApiKey(!showApiKey)}
                                        >
                                            {showApiKey ? (
                                                <EyeOff className="h-4 w-4 text-muted-foreground" />
                                            ) : (
                                                <Eye className="h-4 w-4 text-muted-foreground" />
                                            )}
                                        </Button>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        onClick={handleValidateKey}
                                        disabled={validating || (!apiKey && !hasExistingKey)}
                                        className="font-mono text-xs"
                                    >
                                        {validating ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            'Test'
                                        )}
                                    </Button>
                                </div>
                                {hasExistingKey && !apiKey && (
                                    <p className="text-xs text-muted-foreground font-mono">
                                        ✓ API key configured. Enter a new key to replace it.
                                    </p>
                                )}
                            </div>

                            <Separator />

                            {/* Status */}
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-xs text-muted-foreground">Status</span>
                                <Badge 
                                    variant={isConfigured ? 'default' : 'secondary'}
                                    className={`font-mono text-xs ${isConfigured ? 'bg-terminal-green/20 text-terminal-green' : ''}`}
                                >
                                    {isConfigured ? 'CONFIGURED' : 'NOT CONFIGURED'}
                                </Badge>
                            </div>
                            {lastValidated && (
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-xs text-muted-foreground">Last Validated</span>
                                    <span className="font-mono text-xs">
                                        {new Date(lastValidated).toLocaleDateString()}
                                    </span>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Model Selection Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-mono text-sm">
                                <Cpu className="h-4 w-4 text-terminal-cyan" />
                                MODEL SELECTION
                            </CardTitle>
                            <CardDescription className="font-mono text-xs">
                                Choose your primary and fallback models
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Primary Model</Label>
                                <Select value={selectedModel} onValueChange={(v) => setSelectedModel(v as GeminiModelId)}>
                                    <SelectTrigger className="font-mono text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {GEMINI_MODELS.map((model) => (
                                            <SelectItem key={model.id} value={model.id}>
                                                <span className="flex items-center gap-2">
                                                    <span>{model.name}</span>
                                                    {model.recommended && (
                                                        <Badge variant="secondary" className="text-[10px] px-1">
                                                            Recommended
                                                        </Badge>
                                                    )}
                                                    {model.tier === 'paid' && (
                                                        <Badge variant="outline" className="text-[10px] px-1 text-yellow-400">
                                                            Paid Only
                                                        </Badge>
                                                    )}
                                                </span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Fallback Model</Label>
                                <Select value={fallbackModel} onValueChange={(v) => setFallbackModel(v as GeminiModelId)}>
                                    <SelectTrigger className="font-mono text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {getFreeTierModels().map((model) => (
                                            <SelectItem key={model.id} value={model.id}>
                                                {model.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-muted-foreground font-mono">
                                    Used when primary model is unavailable
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label className="font-mono text-xs">Reasoning Mode</Label>
                                <Select value={reasoningMode} onValueChange={(v) => setReasoningMode(v as ReasoningMode)}>
                                    <SelectTrigger className="font-mono text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {REASONING_MODE_OPTIONS.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-muted-foreground font-mono">
                                    {REASONING_MODE_OPTIONS.find((option) => option.value === reasoningMode)?.description}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Selected Model Info Card */}
                {modelInfo && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-mono text-sm">
                                <Sparkles className="h-4 w-4 text-terminal-cyan" />
                                {modelInfo.name}
                                {modelInfo.recommended && (
                                    <Badge className="bg-terminal-green/20 text-terminal-green font-mono text-xs">
                                        RECOMMENDED
                                    </Badge>
                                )}
                            </CardTitle>
                            <CardDescription className="font-mono text-xs">
                                {modelInfo.description}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                                        <Zap className="h-3 w-3" />
                                        Context Window
                                    </div>
                                    <p className="font-mono text-sm font-medium">{modelInfo.contextWindow}</p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                                        <DollarSign className="h-3 w-3" />
                                        Input Price (1M tokens)
                                    </div>
                                    <p className="font-mono text-sm font-medium text-terminal-green">{modelInfo.inputPrice}</p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                                        <DollarSign className="h-3 w-3" />
                                        Output Price (1M tokens)
                                    </div>
                                    <p className="font-mono text-sm font-medium text-yellow-400">{modelInfo.outputPrice}</p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                                        <Info className="h-3 w-3" />
                                        Tier
                                    </div>
                                    <Badge 
                                        variant="outline" 
                                        className={`font-mono text-xs ${modelInfo.tier === 'free' ? 'text-terminal-green' : 'text-yellow-400'}`}
                                    >
                                        {modelInfo.tier === 'free' ? 'FREE TIER AVAILABLE' : 'PAID ONLY'}
                                    </Badge>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                                        <Sparkles className="h-3 w-3" />
                                        Reasoning
                                    </div>
                                    <Badge variant="outline" className="font-mono text-xs">
                                        {modelInfo.reasoningSupport.toUpperCase()}
                                    </Badge>
                                </div>
                            </div>
                            <Separator className="my-4" />
                            <div className="space-y-2">
                                <p className="font-mono text-xs text-muted-foreground">Capabilities</p>
                                <div className="flex flex-wrap gap-2">
                                    {modelInfo.capabilities.map((cap) => (
                                        <Badge key={cap} variant="secondary" className="font-mono text-xs">
                                            {cap}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                            <div className="mt-4 grid gap-2 sm:grid-cols-3">
                                <div className="rounded border border-border p-2">
                                    <p className="font-mono text-[10px] text-muted-foreground">Speed</p>
                                    <p className="font-mono text-sm">{modelInfo.efficiency.speed}/5</p>
                                </div>
                                <div className="rounded border border-border p-2">
                                    <p className="font-mono text-[10px] text-muted-foreground">Cost Efficiency</p>
                                    <p className="font-mono text-sm">{modelInfo.efficiency.cost}/5</p>
                                </div>
                                <div className="rounded border border-border p-2">
                                    <p className="font-mono text-[10px] text-muted-foreground">Quality</p>
                                    <p className="font-mono text-sm">{modelInfo.efficiency.quality}/5</p>
                                </div>
                            </div>
                            <p className="mt-3 text-xs text-muted-foreground font-mono">
                                Recommended use: {modelInfo.recommendedUse}
                            </p>
                        </CardContent>
                    </Card>
                )}

                {/* Generation Parameters Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-mono text-sm">
                            <Settings className="h-4 w-4 text-terminal-cyan" />
                            GENERATION PARAMETERS
                        </CardTitle>
                        <CardDescription className="font-mono text-xs">
                            Fine-tune how the AI generates responses
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-6 sm:grid-cols-2">
                            {/* Temperature */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <Label className="font-mono text-xs flex items-center gap-1">
                                        Temperature
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Info className="h-3 w-3 text-muted-foreground" />
                                            </TooltipTrigger>
                                            <TooltipContent className="max-w-xs">
                                                <p className="font-mono text-xs">
                                                    Controls randomness. Lower = more focused, Higher = more creative.
                                                </p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </Label>
                                    <span className="font-mono text-xs text-terminal-cyan">{temperature.toFixed(2)}</span>
                                </div>
                                <Slider
                                    value={[temperature]}
                                    onValueChange={([v]: number[]) => setTemperature(v)}
                                    min={0}
                                    max={2}
                                    step={0.1}
                                    className="w-full"
                                />
                                <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                                    <span>Focused</span>
                                    <span>Creative</span>
                                </div>
                            </div>

                            {/* Top P */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <Label className="font-mono text-xs flex items-center gap-1">
                                        Top P
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Info className="h-3 w-3 text-muted-foreground" />
                                            </TooltipTrigger>
                                            <TooltipContent className="max-w-xs">
                                                <p className="font-mono text-xs">
                                                    Nucleus sampling. Lower = more deterministic.
                                                </p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </Label>
                                    <span className="font-mono text-xs text-terminal-cyan">{topP.toFixed(2)}</span>
                                </div>
                                <Slider
                                    value={[topP]}
                                    onValueChange={([v]: number[]) => setTopP(v)}
                                    min={0}
                                    max={1}
                                    step={0.05}
                                    className="w-full"
                                />
                            </div>

                            {/* Top K */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <Label className="font-mono text-xs flex items-center gap-1">
                                        Top K
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Info className="h-3 w-3 text-muted-foreground" />
                                            </TooltipTrigger>
                                            <TooltipContent className="max-w-xs">
                                                <p className="font-mono text-xs">
                                                    Limits vocabulary to top K tokens per step.
                                                </p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </Label>
                                    <span className="font-mono text-xs text-terminal-cyan">{topK}</span>
                                </div>
                                <Slider
                                    value={[topK]}
                                    onValueChange={([v]: number[]) => setTopK(v)}
                                    min={1}
                                    max={100}
                                    step={1}
                                    className="w-full"
                                />
                            </div>

                            {/* Max Output Tokens */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <Label className="font-mono text-xs flex items-center gap-1">
                                        Max Output Tokens
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Info className="h-3 w-3 text-muted-foreground" />
                                            </TooltipTrigger>
                                            <TooltipContent className="max-w-xs">
                                                <p className="font-mono text-xs">
                                                    Maximum length of generated response.
                                                </p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </Label>
                                    <span className="font-mono text-xs text-terminal-cyan">{maxOutputTokens}</span>
                                </div>
                                <Slider
                                    value={[maxOutputTokens]}
                                    onValueChange={([v]: number[]) => setMaxOutputTokens(v)}
                                    min={256}
                                    max={8192}
                                    step={256}
                                    className="w-full"
                                />
                                <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                                    <span>256</span>
                                    <span>8192</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* AI Monitoring Dashboard */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-mono text-sm">
                            <DollarSign className="h-4 w-4 text-terminal-cyan" />
                            AI USAGE MONITORING
                        </CardTitle>
                        <CardDescription className="font-mono text-xs">
                            Monitoring-only analytics by course. No request blocking is applied.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <Select value={analyticsCourseFilter} onValueChange={setAnalyticsCourseFilter}>
                                <SelectTrigger className="w-full sm:w-[220px] font-mono text-xs">
                                    <SelectValue placeholder="Filter by course" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All courses</SelectItem>
                                    {availableAnalyticsCourses.map((courseId) => (
                                        <SelectItem key={courseId} value={courseId}>
                                            {courseId}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button
                                variant="outline"
                                onClick={loadAnalytics}
                                disabled={analyticsLoading}
                                className="font-mono text-xs"
                            >
                                {analyticsLoading ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                )}
                                Refresh Metrics
                            </Button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="rounded border border-border p-3">
                                <p className="font-mono text-[10px] text-muted-foreground">Total Requests</p>
                                <p className="font-mono text-lg text-terminal-cyan">{formatInt(totals.totalRequests)}</p>
                            </div>
                            <div className="rounded border border-border p-3">
                                <p className="font-mono text-[10px] text-muted-foreground">Success Rate</p>
                                <p className="font-mono text-lg text-terminal-green">{successRate.toFixed(1)}%</p>
                            </div>
                            <div className="rounded border border-border p-3">
                                <p className="font-mono text-[10px] text-muted-foreground">Estimated Cost</p>
                                <p className="font-mono text-lg text-yellow-400">{formatUsd(totals.estimatedCostUsd)}</p>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-2">
                            <p className="font-mono text-xs text-muted-foreground">Monthly Metrics</p>
                            <div className="overflow-x-auto">
                                <table className="w-full font-mono text-xs">
                                    <thead>
                                        <tr className="border-b border-border">
                                            <th className="py-2 px-2 text-left">Course</th>
                                            <th className="py-2 px-2 text-left">Month</th>
                                            <th className="py-2 px-2 text-left">Requests</th>
                                            <th className="py-2 px-2 text-left">Success</th>
                                            <th className="py-2 px-2 text-left">Cost</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredMonthlyMetrics.slice(0, 12).map((metric) => (
                                            <tr key={metric.id} className="border-b border-border/50">
                                                <td className="py-2 px-2">{metric.courseId}</td>
                                                <td className="py-2 px-2 text-muted-foreground">{metric.month}</td>
                                                <td className="py-2 px-2">{formatInt(Number(metric.totalRequests || 0))}</td>
                                                <td className="py-2 px-2 text-terminal-green">
                                                    {formatInt(Number(metric.successfulRequests || 0))}
                                                </td>
                                                <td className="py-2 px-2 text-yellow-400">
                                                    {formatUsd(Number(metric.estimatedCostUsd || 0))}
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredMonthlyMetrics.length === 0 && (
                                            <tr>
                                                <td className="py-3 px-2 text-muted-foreground" colSpan={5}>
                                                    No analytics data yet. Generate content to start tracking usage.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-2">
                            <p className="font-mono text-xs text-muted-foreground">Recent Requests</p>
                            <div className="space-y-2">
                                {filteredRequestLogs.slice(0, 8).map((log) => (
                                    <div key={log.id} className="rounded border border-border p-2">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge variant="outline" className="font-mono text-[10px]">
                                                    {log.courseId}
                                                </Badge>
                                                <Badge
                                                    variant="outline"
                                                    className={`font-mono text-[10px] ${log.status === 'success' ? 'text-terminal-green' : 'text-red-400'}`}
                                                >
                                                    {log.status.toUpperCase()}
                                                </Badge>
                                                <span className="font-mono text-[10px] text-muted-foreground">
                                                    {log.requestType}
                                                </span>
                                            </div>
                                            <span className="font-mono text-[10px] text-yellow-400">
                                                {formatUsd(Number(log.estimatedCostUsd || 0))}
                                            </span>
                                        </div>
                                        <div className="mt-1 flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground font-mono">
                                            <span>model: {log.modelId}</span>
                                            <span>duration: {Math.round(Number(log.durationMs || 0))}ms</span>
                                            <span>input: {formatInt(Number(log.inputTokensEstimate || 0))}</span>
                                            <span>output: {formatInt(Number(log.outputTokensEstimate || 0))}</span>
                                        </div>
                                    </div>
                                ))}
                                {filteredRequestLogs.length === 0 && (
                                    <p className="font-mono text-xs text-muted-foreground">
                                        No request logs found for this filter.
                                    </p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* All Models Reference */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-mono text-sm">
                            <Cpu className="h-4 w-4 text-terminal-cyan" />
                            ALL AVAILABLE MODELS
                        </CardTitle>
                        <CardDescription className="font-mono text-xs">
                            Gemini API models with pricing (per 1M tokens) - March 2026
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full font-mono text-xs">
                                <thead>
                                    <tr className="border-b border-border">
                                        <th className="text-left py-2 px-2">Model</th>
                                        <th className="text-left py-2 px-2">Context</th>
                                        <th className="text-left py-2 px-2">Input</th>
                                        <th className="text-left py-2 px-2">Output</th>
                                        <th className="text-left py-2 px-2">Tier</th>
                                        <th className="text-left py-2 px-2">Reasoning</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {GEMINI_MODELS.map((model) => (
                                        <tr 
                                            key={model.id} 
                                            className={`border-b border-border/50 hover:bg-muted/50 cursor-pointer transition-colors ${
                                                model.id === selectedModel ? 'bg-terminal-cyan/10' : ''
                                            }`}
                                            onClick={() => setSelectedModel(model.id)}
                                        >
                                            <td className="py-2 px-2">
                                                <div className="flex items-center gap-2">
                                                    <span className={model.id === selectedModel ? 'text-terminal-cyan font-bold' : ''}>
                                                        {model.name}
                                                    </span>
                                                    {model.recommended && (
                                                        <Sparkles className="h-3 w-3 text-yellow-400" />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-2 px-2 text-muted-foreground">{model.contextWindow}</td>
                                            <td className="py-2 px-2 text-terminal-green">{model.inputPrice}</td>
                                            <td className="py-2 px-2 text-yellow-400">{model.outputPrice}</td>
                                            <td className="py-2 px-2">
                                                <Badge 
                                                    variant="outline" 
                                                    className={`text-[10px] ${model.tier === 'free' ? 'text-terminal-green' : 'text-yellow-400'}`}
                                                >
                                                    {model.tier.toUpperCase()}
                                                </Badge>
                                            </td>
                                            <td className="py-2 px-2">
                                                <Badge variant="secondary" className="text-[10px]">
                                                    {model.reasoningSupport.toUpperCase()}
                                                </Badge>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="mt-4 text-xs text-muted-foreground font-mono">
                            * Free tier has rate limits. Paid tier required for production use.{' '}
                            <a 
                                href="https://ai.google.dev/gemini-api/docs/pricing" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-terminal-cyan hover:underline inline-flex items-center gap-1"
                            >
                                View full pricing
                                <ExternalLink className="h-3 w-3" />
                            </a>
                        </p>
                    </CardContent>
                </Card>
            </div>
        </TooltipProvider>
    );
}
