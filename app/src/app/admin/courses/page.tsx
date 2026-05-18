'use client';

import { useCallback, useEffect, useState } from 'react';
import {
    Globe,
    Plus,
    Pencil,
    Trash2,
    Flag,
    Check,
    X,
    ArrowUpDown,
    RefreshCw,
    AlertCircle,
    MoreHorizontal,
    Copy,
    Eye,
    ToggleLeft,
    Archive,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { getCourses, createCourse, updateCourse, deleteCourse, seedEnglishCourse, ENGLISH_COURSE } from '@/lib/firebase/courses';
import type { Course, CourseStatus } from '@/types';
import { toast } from 'sonner';

const STATUS_CONFIG: Record<CourseStatus, { label: string; color: string }> = {
    active: { label: 'Active', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
    coming_soon: { label: 'Coming Soon', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
    archived: { label: 'Archived', color: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30' },
};

const COMMON_FLAGS = ['🇺🇸', '🇬🇧', '🇫🇷', '🇩🇪', '🇪🇸', '🇮🇹', '🇵🇹', '🇷🇺', '🇨🇳', '🇯🇵', '🇰🇷', '🇸🇦', '🇮🇳', '🇧🇷', '🇹🇷', '🇳🇱', '🇵🇱', '🇸🇪', '🇬🇷', '🇺🇦'];

const LANGUAGE_PRESETS: Record<string, { name: string; nativeName: string; flag: string; targetLanguage: string }> = {
    en: { name: 'English', nativeName: 'English', flag: '🇺🇸', targetLanguage: 'en' },
    fr: { name: 'French', nativeName: 'Français', flag: '🇫🇷', targetLanguage: 'fr' },
    de: { name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', targetLanguage: 'de' },
    es: { name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', targetLanguage: 'es' },
    it: { name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', targetLanguage: 'it' },
    pt: { name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', targetLanguage: 'pt' },
    ru: { name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', targetLanguage: 'ru' },
    zh: { name: 'Chinese', nativeName: '中文', flag: '🇨🇳', targetLanguage: 'zh' },
    ja: { name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', targetLanguage: 'ja' },
    ko: { name: 'Korean', nativeName: '한국어', flag: '🇰🇷', targetLanguage: 'ko' },
    ar: { name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', targetLanguage: 'ar' },
    tr: { name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷', targetLanguage: 'tr' },
    nl: { name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', targetLanguage: 'nl' },
    pl: { name: 'Polish', nativeName: 'Polski', flag: '🇵🇱', targetLanguage: 'pl' },
    sv: { name: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪', targetLanguage: 'sv' },
    el: { name: 'Greek', nativeName: 'Ελληνικά', flag: '🇬🇷', targetLanguage: 'el' },
    uk: { name: 'Ukrainian', nativeName: 'Українська', flag: '🇺🇦', targetLanguage: 'uk' },
    hi: { name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', targetLanguage: 'hi' },
};

type CourseFormData = {
    id: string;
    name: string;
    targetLanguage: string;
    nativeName: string;
    flag: string;
    description: string;
    status: CourseStatus;
    order: number;
};

const EMPTY_FORM: CourseFormData = {
    id: '',
    name: '',
    targetLanguage: '',
    nativeName: '',
    flag: '🇺🇸',
    description: '',
    status: 'coming_soon',
    order: 99,
};

export default function CoursesPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
    const [formData, setFormData] = useState<CourseFormData>(EMPTY_FORM);

    const loadCourses = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getCourses();
            setCourses(data);
        } catch (error) {
            console.error('Error loading courses:', error);
            toast.error('Failed to load courses');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadCourses();
    }, [loadCourses]);

    const openCreateDialog = () => {
        setEditingCourse(null);
        setFormData({
            ...EMPTY_FORM,
            order: courses.length + 1,
        });
        setDialogOpen(true);
    };

    const openEditDialog = (course: Course) => {
        setEditingCourse(course);
        setFormData({
            id: course.id,
            name: course.name,
            targetLanguage: course.targetLanguage,
            nativeName: course.nativeName,
            flag: course.flag,
            description: course.description,
            status: course.status,
            order: course.order,
        });
        setDialogOpen(true);
    };

    const openDeleteDialog = (course: Course) => {
        setCourseToDelete(course);
        setDeleteDialogOpen(true);
    };

    const handleDuplicate = (course: Course) => {
        setEditingCourse(null);
        setFormData({
            id: `${course.id}_copy`,
            name: `${course.name} (Copy)`,
            targetLanguage: course.targetLanguage,
            nativeName: course.nativeName,
            flag: course.flag,
            description: course.description,
            status: 'coming_soon',
            order: courses.length + 1,
        });
        setDialogOpen(true);
    };

    const handleToggleStatus = async (course: Course) => {
        const nextStatus: Record<CourseStatus, CourseStatus> = {
            active: 'archived',
            coming_soon: 'active',
            archived: 'coming_soon',
        };
        try {
            await updateCourse(course.id, { status: nextStatus[course.status] });
            toast.success(`Course status changed to ${STATUS_CONFIG[nextStatus[course.status]].label}`);
            loadCourses();
        } catch (error) {
            console.error('Error updating course status:', error);
            toast.error('Failed to update course status');
        }
    };

    const handlePresetSelect = (presetId: string) => {
        const preset = LANGUAGE_PRESETS[presetId];
        if (preset) {
            setFormData(prev => ({
                ...prev,
                id: presetId,
                name: preset.name,
                nativeName: preset.nativeName,
                flag: preset.flag,
                targetLanguage: preset.targetLanguage,
            }));
        }
    };

    const handleSave = async () => {
        if (!formData.id || !formData.name || !formData.targetLanguage) {
            toast.error('Please fill in all required fields');
            return;
        }

        setSaving(true);
        try {
            if (editingCourse) {
                // Update existing course
                await updateCourse(editingCourse.id, {
                    name: formData.name,
                    targetLanguage: formData.targetLanguage,
                    nativeName: formData.nativeName,
                    flag: formData.flag,
                    description: formData.description,
                    status: formData.status,
                    order: formData.order,
                });
                toast.success('Course updated successfully');
            } else {
                // Create new course
                await createCourse({
                    id: formData.id.toLowerCase().replace(/[^a-z0-9]/g, ''),
                    name: formData.name,
                    targetLanguage: formData.targetLanguage,
                    nativeName: formData.nativeName,
                    flag: formData.flag,
                    description: formData.description,
                    status: formData.status,
                    order: formData.order,
                });
                toast.success('Course created successfully');
            }

            setDialogOpen(false);
            loadCourses();
        } catch (error) {
            console.error('Error saving course:', error);
            toast.error('Failed to save course');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!courseToDelete) return;

        setSaving(true);
        try {
            await deleteCourse(courseToDelete.id);
            toast.success('Course deleted successfully');
            setDeleteDialogOpen(false);
            setCourseToDelete(null);
            loadCourses();
        } catch (error) {
            console.error('Error deleting course:', error);
            toast.error('Failed to delete course');
        } finally {
            setSaving(false);
        }
    };

    const handleSeedEnglish = async () => {
        setSaving(true);
        try {
            await seedEnglishCourse();
            toast.success('English course created successfully!');
            loadCourses();
        } catch (error) {
            console.error('Error seeding English course:', error);
            toast.error('Failed to create English course. Check Firebase permissions.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan flex items-center gap-2">
                        <Globe className="h-6 w-6" />
                        COURSE MANAGEMENT
                    </h1>
                    <p className="font-mono text-xs sm:text-sm text-muted-foreground">
                        Create, edit, and manage language courses
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        className="font-mono text-xs"
                        onClick={loadCourses}
                        disabled={loading}
                    >
                        <RefreshCw className="mr-2 h-3 w-3" />
                        Refresh
                    </Button>
                    <Button
                        size="sm"
                        className="font-mono text-xs bg-terminal-cyan text-black hover:bg-terminal-cyan/80"
                        onClick={openCreateDialog}
                    >
                        <Plus className="mr-2 h-3 w-3" />
                        New Course
                    </Button>
                </div>
            </div>

            {/* Courses Table */}
            <Card className="bg-zinc-950 border-zinc-900">
                <CardHeader>
                    <CardTitle className="font-mono text-sm text-zinc-100">Available Courses</CardTitle>
                    <CardDescription className="font-mono text-xs text-zinc-500">
                        {courses.length} course{courses.length !== 1 ? 's' : ''} configured
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map((i) => (
                                <Skeleton key={i} className="h-12 w-full bg-zinc-900" />
                            ))}
                        </div>
                    ) : courses.length === 0 ? (
                        <div className="text-center py-12">
                            <Globe className="h-12 w-12 text-zinc-700 mx-auto mb-4" />
                            <p className="font-mono text-sm text-zinc-500 mb-2">No courses configured</p>
                            <p className="font-mono text-xs text-zinc-600 mb-6 max-w-md mx-auto">
                                Courses are needed for content organization. Click "Seed English" to create the default English course, or create a custom one.
                            </p>
                            <div className="flex items-center justify-center gap-3">
                                <Button
                                    size="sm"
                                    className="font-mono text-xs bg-terminal-cyan text-black hover:bg-terminal-cyan/80"
                                    onClick={handleSeedEnglish}
                                    disabled={saving}
                                >
                                    🇺🇸 Seed English Course
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="font-mono text-xs"
                                    onClick={openCreateDialog}
                                >
                                    <Plus className="mr-2 h-3 w-3" />
                                    Create Custom
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow className="border-zinc-800 hover:bg-transparent">
                                    <TableHead className="font-mono text-xs text-zinc-500 w-12">
                                        <ArrowUpDown className="h-3 w-3" />
                                    </TableHead>
                                    <TableHead className="font-mono text-xs text-zinc-500">Course</TableHead>
                                    <TableHead className="font-mono text-xs text-zinc-500">ID</TableHead>
                                    <TableHead className="font-mono text-xs text-zinc-500">Target Language</TableHead>
                                    <TableHead className="font-mono text-xs text-zinc-500">Status</TableHead>
                                    <TableHead className="font-mono text-xs text-zinc-500 text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {courses.map((course) => (
                                    <TableRow key={course.id} className="border-zinc-800 hover:bg-zinc-900/50">
                                        <TableCell className="font-mono text-xs text-zinc-500">
                                            {course.order}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{course.flag}</span>
                                                <div>
                                                    <p className="font-mono text-sm font-bold text-zinc-100">
                                                        {course.name}
                                                    </p>
                                                    <p className="font-mono text-xs text-zinc-500">
                                                        {course.nativeName}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <code className="font-mono text-xs bg-zinc-900 px-2 py-1 rounded text-terminal-cyan">
                                                {course.id}
                                            </code>
                                        </TableCell>
                                        <TableCell>
                                            <code className="font-mono text-xs text-zinc-400">
                                                {course.targetLanguage}
                                            </code>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={`font-mono text-[10px] ${STATUS_CONFIG[course.status].color}`}
                                            >
                                                {STATUS_CONFIG[course.status].label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500 hover:text-zinc-100">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                        <span className="sr-only">Actions</span>
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="bg-zinc-950 border-zinc-800">
                                                    <DropdownMenuItem onClick={() => openEditDialog(course)} className="font-mono text-xs">
                                                        <Pencil className="mr-2 h-4 w-4" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleDuplicate(course)} className="font-mono text-xs">
                                                        <Copy className="mr-2 h-4 w-4" />
                                                        Duplicate
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleToggleStatus(course)} className="font-mono text-xs">
                                                        <ToggleLeft className="mr-2 h-4 w-4" />
                                                        {course.status === 'active' ? 'Archive' : course.status === 'coming_soon' ? 'Activate' : 'Reopen'}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator className="bg-zinc-800" />
                                                    <DropdownMenuItem
                                                        onClick={() => openDeleteDialog(course)}
                                                        className="font-mono text-xs text-red-400 focus:text-red-400"
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Create/Edit Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="bg-zinc-950 border-zinc-800 max-w-xl">
                    <DialogHeader>
                        <DialogTitle className="font-mono text-terminal-cyan">
                            {editingCourse ? 'Edit Course' : 'Create New Course'}
                        </DialogTitle>
                        <DialogDescription className="font-mono text-xs text-zinc-500">
                            {editingCourse
                                ? 'Update the course information below'
                                : 'Select a language preset or fill in manually'}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-2">
                        {/* Quick Select Presets (only for new courses) */}
                        {!editingCourse && (
                            <div className="space-y-2">
                                <Label className="font-mono text-xs text-zinc-400">Quick Select</Label>
                                <div className="flex flex-wrap gap-1.5">
                                    {Object.entries(LANGUAGE_PRESETS).map(([id, preset]) => (
                                        <button
                                            key={id}
                                            type="button"
                                            onClick={() => handlePresetSelect(id)}
                                            className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-mono border transition-all ${
                                                formData.id === id
                                                    ? 'bg-terminal-cyan/20 border-terminal-cyan/50 text-terminal-cyan'
                                                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                                            }`}
                                        >
                                            <span>{preset.flag}</span>
                                            <span>{preset.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Preview Card */}
                        {(formData.name || formData.flag) && (
                            <div className="flex items-center gap-3 p-3 bg-zinc-900/50 border border-zinc-800 rounded-lg">
                                <span className="text-3xl">{formData.flag || '🏳️'}</span>
                                <div className="min-w-0 flex-1">
                                    <p className="font-mono text-sm font-bold text-zinc-100 truncate">
                                        {formData.name || 'Course Name'}
                                    </p>
                                    <p className="font-mono text-xs text-zinc-500 truncate">
                                        {formData.nativeName || '—'}
                                    </p>
                                </div>
                                {formData.id && (
                                    <code className="font-mono text-[10px] bg-zinc-800 px-2 py-0.5 rounded text-terminal-cyan flex-shrink-0">
                                        /{formData.id}/
                                    </code>
                                )}
                                {formData.status && (
                                    <Badge
                                        variant="outline"
                                        className={`font-mono text-[10px] flex-shrink-0 ${STATUS_CONFIG[formData.status]?.color || ''}`}
                                    >
                                        {STATUS_CONFIG[formData.status]?.label || formData.status}
                                    </Badge>
                                )}
                            </div>
                        )}

                        {/* Course ID (only for new courses) */}
                        {!editingCourse && (
                            <div className="space-y-2">
                                <Label htmlFor="id" className="font-mono text-xs text-zinc-400">
                                    Course ID *
                                </Label>
                                <Input
                                    id="id"
                                    value={formData.id}
                                    onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                                    placeholder="en, fr, de..."
                                    className="font-mono bg-zinc-900 border-zinc-800 text-zinc-100"
                                />
                                <p className="font-mono text-[10px] text-zinc-600">
                                    Used in URLs (e.g., /en/, /fr/). Cannot be changed later.
                                </p>
                            </div>
                        )}

                        {/* Name and Native Name */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="font-mono text-xs text-zinc-400">
                                    Name *
                                </Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="English"
                                    className="font-mono bg-zinc-900 border-zinc-800 text-zinc-100"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="nativeName" className="font-mono text-xs text-zinc-400">
                                    Native Name
                                </Label>
                                <Input
                                    id="nativeName"
                                    value={formData.nativeName}
                                    onChange={(e) => setFormData({ ...formData, nativeName: e.target.value })}
                                    placeholder="English, Français..."
                                    className="font-mono bg-zinc-900 border-zinc-800 text-zinc-100"
                                />
                            </div>
                        </div>

                        {/* Target Language and Flag */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="targetLanguage" className="font-mono text-xs text-zinc-400">
                                    Target Language Code *
                                </Label>
                                <Input
                                    id="targetLanguage"
                                    value={formData.targetLanguage}
                                    onChange={(e) => setFormData({ ...formData, targetLanguage: e.target.value })}
                                    placeholder="en, fr, de..."
                                    className="font-mono bg-zinc-900 border-zinc-800 text-zinc-100"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-mono text-xs text-zinc-400">Flag</Label>
                                <Select
                                    value={formData.flag}
                                    onValueChange={(value) => setFormData({ ...formData, flag: value })}
                                >
                                    <SelectTrigger className="font-mono bg-zinc-900 border-zinc-800 text-zinc-100">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-zinc-900 border-zinc-800">
                                        {COMMON_FLAGS.map((flag) => (
                                            <SelectItem key={flag} value={flag} className="font-mono">
                                                <span className="text-xl">{flag}</span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Status and Order */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="font-mono text-xs text-zinc-400">Status</Label>
                                <Select
                                    value={formData.status}
                                    onValueChange={(value: CourseStatus) => setFormData({ ...formData, status: value })}
                                >
                                    <SelectTrigger className="font-mono bg-zinc-900 border-zinc-800 text-zinc-100">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-zinc-900 border-zinc-800">
                                        {Object.entries(STATUS_CONFIG).map(([status, config]) => (
                                            <SelectItem key={status} value={status} className="font-mono">
                                                {config.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="order" className="font-mono text-xs text-zinc-400">
                                    Display Order
                                </Label>
                                <Input
                                    id="order"
                                    type="number"
                                    value={formData.order}
                                    onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 1 })}
                                    className="font-mono bg-zinc-900 border-zinc-800 text-zinc-100"
                                />
                            </div>
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <Label htmlFor="description" className="font-mono text-xs text-zinc-400">
                                Description
                            </Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Course description..."
                                rows={3}
                                className="font-mono bg-zinc-900 border-zinc-800 text-zinc-100 resize-none"
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDialogOpen(false)}
                            className="font-mono text-xs"
                            disabled={saving}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSave}
                            className="font-mono text-xs bg-terminal-cyan text-black hover:bg-terminal-cyan/80"
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : editingCourse ? 'Update Course' : 'Create Course'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="bg-zinc-950 border-zinc-800 max-w-md">
                    <DialogHeader>
                        <DialogTitle className="font-mono text-red-500 flex items-center gap-2">
                            <AlertCircle className="h-5 w-5" />
                            Delete Course
                        </DialogTitle>
                        <DialogDescription className="font-mono text-xs text-zinc-500">
                            Are you sure you want to delete the course "{courseToDelete?.name}"?
                            This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-4">
                        <div className="flex items-center gap-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                            <span className="text-2xl">{courseToDelete?.flag}</span>
                            <div>
                                <p className="font-mono text-sm font-bold text-zinc-100">
                                    {courseToDelete?.name}
                                </p>
                                <code className="font-mono text-xs text-zinc-500">
                                    ID: {courseToDelete?.id}
                                </code>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteDialogOpen(false)}
                            className="font-mono text-xs"
                            disabled={saving}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDelete}
                            variant="destructive"
                            className="font-mono text-xs"
                            disabled={saving}
                        >
                            {saving ? 'Deleting...' : 'Delete Course'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
