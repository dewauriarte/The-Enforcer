"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { AdminMobileNav } from "./admin-mobile-nav";
import { CommandPalette } from "./command-palette";
import { NotificationPanel } from "./notification-panel";
import { AnnouncementsDialog } from "./announcements-dialog";
import {
  Shield,
  LogOut,
  ChevronDown,
  Cpu,
  Settings,
  User,
  Sparkles,
  Search,
  Check
} from "lucide-react";
import { getAISettings, updateAISettings } from "@/lib/firebase/admin";
import { getCourses } from "@/lib/firebase";
import type { Course, GeminiModelId } from "@/types";
import { DEFAULT_PRIMARY_MODEL, GEMINI_MODELS } from "@/lib/ai/models";
import { toast } from "sonner";
import { AdminCourseSelector } from "@/components/admin/admin-course-selector";
import { useAdminCourseStore } from "@/stores/admin-course-store";

const QUICK_MODELS: {
  id: GeminiModelId;
  name: string;
  short: string;
  recommended?: boolean;
  paid?: boolean;
}[] = GEMINI_MODELS.map((model) => ({
  id: model.id,
  name: model.name,
  short: model.shortName,
  recommended: model.recommended,
  paid: model.tier === "paid",
}));

interface AdminTopBarProps {
  user: {
    displayName?: string;
    email?: string;
    id?: string;
  };
  onSignOut: () => void;
}

export function AdminTopBar({ user, onSignOut }: AdminTopBarProps) {
  const { selectedCourseId, setSelectedCourseId } = useAdminCourseStore();
  const pathname = usePathname();
  const [commandOpen, setCommandOpen] = useState(false);
  const [currentModel, setCurrentModel] =
    useState<GeminiModelId>(DEFAULT_PRIMARY_MODEL);
  const [modelLoading, setModelLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setCoursesLoading(true);
        const data = await getCourses();

        if (data.length > 0) {
          setCourses(data);
          return;
        }

        setCourses([
          {
            id: "en",
            name: "English",
            targetLanguage: "en",
            nativeName: "English",
            flag: "🇺🇸",
            description: "English course",
            status: "active",
            order: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ]);
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setCoursesLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Load current AI model on mount
  useEffect(() => {
    const loadModel = async () => {
      try {
        const settings = await getAISettings();
        setCurrentModel(settings.selectedModel);
      } catch (error) {
        console.error("Error loading AI model:", error);
      } finally {
        setModelLoading(false);
      }
    };
    loadModel();
  }, []);

  // Keyboard shortcut for command palette
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  // Handle model change
  const handleModelChange = async (modelId: string) => {
    if (!user.id) return;

    const previousModel = currentModel;
    setCurrentModel(modelId as GeminiModelId);

    try {
      await updateAISettings(
        { selectedModel: modelId as GeminiModelId },
        user.id,
      );
      toast.success(
        `AI model changed to ${QUICK_MODELS.find((m) => m.id === modelId)?.name || modelId}`,
      );
    } catch (error) {
      console.error("Error updating AI model:", error);
      setCurrentModel(previousModel);
      toast.error("Failed to update AI model");
    }
  };

  // Generate breadcrumbs
  const getBreadcrumbs = () => {
    if (pathname === "/admin") return [{ label: "Dashboard", href: "/admin", active: true }];

    const segments = pathname.split("/").filter(Boolean);
    // segments[0] is 'admin'

    const hiddenIdParents = new Set(["volumes", "chapters", "lessons"]);

    return segments.flatMap((segment, index) => {
      const previousSegment = segments[index - 1];
      const isCurriculumDynamicId =
        segments[0] === "admin" &&
        segments[1] === "curriculum" &&
        previousSegment &&
        hiddenIdParents.has(previousSegment) &&
        segment.length >= 12;

      if (isCurriculumDynamicId) return [];

      const href = `/${segments.slice(0, index + 1).join("/")}`;
      const isLast = index === segments.length - 1;

      // Format segment label
      let label = segment.charAt(0).toUpperCase() + segment.slice(1);
      if (segment === "admin") label = "Admin";

      return [{
        label,
        href,
        active: isLast
      }];
    });
  };

  return (
    <TooltipProvider>
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex h-14 sm:h-16 items-center justify-between px-2 sm:px-4 md:px-6">
          {/* Left Section */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            {/* Mobile Menu */}
            <AdminMobileNav user={user} onSignOut={onSignOut} />

            {/* Logo - Mobile only (sidebar has it on desktop) */}
            <Link href="/admin" className="flex items-center gap-2 md:hidden group relative">
              <div className="relative">
                <Shield className="h-5 w-5 text-[#00f3ff] transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(0,243,255,0.8)]" />
              </div>
            </Link>

            {/* Breadcrumb / Page Title */}
            <div className="hidden md:flex items-center gap-1.5 text-sm font-mono overflow-hidden min-w-0">
              {getBreadcrumbs().map((crumb, index) => (
                <div key={crumb.href} className="flex items-center gap-1.5 min-w-0">
                  {index > 0 && <span className="text-zinc-700">/</span>}
                  <Link
                    href={crumb.href}
                    className={cn(
                      "transition-colors truncate max-w-[150px]",
                      crumb.active
                        ? "text-[#00f3ff] font-medium tracking-wide drop-shadow-[0_0_3px_rgba(0,243,255,0.3)] pointer-events-none"
                        : "text-zinc-500 hover:text-zinc-300"
                    )}
                  >
                    {crumb.label}
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-0.5 sm:gap-1 md:gap-2 min-w-0">
            {/* Search / Command Palette */}
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <div
                  className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-md border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 hover:border-[#00f3ff]/30 transition-all duration-300 cursor-pointer group relative overflow-hidden"
                  onClick={() => setCommandOpen(true)}
                >
                  <Search className="h-3.5 w-3.5 text-zinc-500 group-hover:text-[#00f3ff] transition-all duration-300 group-hover:scale-110" />
                  <span className="text-xs font-mono text-zinc-500 group-hover:text-zinc-300 transition-colors">Search...</span>
                  <div className="flex items-center gap-0.5 ml-2">
                    <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1 rounded border border-zinc-700 group-hover:border-zinc-600 transition-colors">⌘</span>
                    <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1 rounded border border-zinc-700 group-hover:border-zinc-600 transition-colors">K</span>
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                className="bg-zinc-950/95 backdrop-blur border-zinc-800 p-3 shadow-xl"
                sideOffset={10}
              >
                <div className="flex flex-col gap-1">
                  <p className="font-mono text-xs font-bold text-[#00f3ff] tracking-wide">
                    COMMAND PALETTE
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Quick access to all tools
                  </p>
                </div>
              </TooltipContent>
            </Tooltip>

            {/* Compact Search Icon */}
            <Button
              variant="ghost"
              size="icon"
              className="hidden sm:flex xl:hidden h-8 w-8"
              onClick={() => setCommandOpen(true)}
            >
              <Search className="h-4 w-4 text-zinc-400" />
            </Button>

            <div className="h-4 w-px bg-zinc-800 mx-1 hidden sm:block" />

            {/* Announcements Trigger */}
            <AnnouncementsDialog />

            {/* Notification Panel */}
            <NotificationPanel />

            {/* Course Selector */}
            <div className="hidden xl:flex items-center">
              <AdminCourseSelector
                value={selectedCourseId}
                onValueChange={setSelectedCourseId}
                className="w-auto min-w-[110px] max-w-[170px] h-8 font-mono text-xs border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 hover:border-[#00f3ff]/30 focus:ring-1 focus:ring-[#00f3ff] focus:border-[#00f3ff] transition-all px-2"
              />
            </div>

            <div className="h-4 w-px bg-zinc-800 mx-1 hidden sm:block" />

            {/* AI Model Quick Selector */}
            <div className="flex items-center">
              <Select
                value={currentModel}
                onValueChange={handleModelChange}
                disabled={modelLoading}
              >
                <SelectTrigger className="w-auto min-w-[60px] max-w-[100px] sm:max-w-[140px] h-7 sm:h-8 font-mono text-[10px] sm:text-xs border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 hover:border-[#00f3ff]/30 focus:ring-1 focus:ring-[#00f3ff] focus:border-[#00f3ff] transition-all px-1.5 sm:px-2">
                  <div className="flex items-center gap-2 truncate">
                    <Cpu className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#00f3ff] shrink-0" />
                    <SelectValue placeholder="Model" />
                  </div>
                </SelectTrigger>
                <SelectContent
                  className="font-mono bg-zinc-950 border-zinc-800 z-[100]"
                  position="popper"
                  sideOffset={4}
                >
                  {QUICK_MODELS.map((model) => (
                    <SelectItem
                      key={model.id}
                      value={model.id}
                      className="text-xs focus:bg-zinc-900 focus:text-white cursor-pointer py-2"
                    >
                      <div className="flex items-center justify-between w-full gap-4">
                        <span className={cn(model.recommended && "text-[#00f3ff]")}>{model.short}</span>
                        <div className="flex items-center gap-1.5">
                          {model.recommended && (
                            <Tooltip>
                              <TooltipTrigger>
                                <Sparkles className="h-3 w-3 text-[#00f3ff]" />
                              </TooltipTrigger>
                              <TooltipContent>Recommended</TooltipContent>
                            </Tooltip>
                          )}
                          {model.paid && (
                            <span className="text-[9px] bg-green-500/10 text-green-500 border border-green-500/20 px-1 rounded">
                              PRO
                            </span>
                          )}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="h-4 w-px bg-zinc-800 mx-1 hidden sm:block" />

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-1 sm:gap-3 px-1 sm:px-2 sm:pl-3 hover:bg-zinc-800/50 rounded-full sm:rounded-md transition-all"
                >
                  <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#00f3ff]/20 to-[#00f3ff]/5 border border-[#00f3ff]/30 relative shadow-[0_0_10px_-3px_#00f3ff]">
                    <span className="font-mono text-xs font-bold text-[#00f3ff]">
                      {user.displayName?.[0]?.toUpperCase() || "C"}
                    </span>
                    <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-zinc-950 ring-2 ring-zinc-950">
                      <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_1px_rgba(34,197,94,0.5)]" />
                    </span>
                  </div>
                  <div className="hidden md:flex flex-col items-start min-w-[80px]">
                    <span className="text-xs font-medium text-zinc-200 truncate max-w-[120px]">
                      {user.displayName?.split(" ")[0]?.toUpperCase() ||
                        "COMMANDER"}
                    </span>
                    <span className="text-[9px] text-[#00f3ff]/80 tracking-wider">
                      LEVEL 5
                    </span>
                  </div>
                  <ChevronDown className="h-3 w-3 text-zinc-500 hidden md:block opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56 sm:w-64 bg-zinc-950/95 backdrop-blur-xl border-zinc-800 shadow-2xl shadow-black/50 p-2"
              >
                <DropdownMenuLabel className="font-mono px-2 py-3">
                  <div className="flex flex-col space-y-1.5">
                    <p className="text-sm font-medium text-zinc-100">
                      {user.displayName || "COMMANDER"}
                    </p>
                    {user.email && (
                      <p className="text-xs text-zinc-500 truncate">
                        {user.email}
                      </p>
                    )}
                    <div className="pt-2">
                      <Badge
                        variant="outline"
                        className="w-fit text-[10px] font-normal tracking-widest text-[#00f3ff] border-[#00f3ff]/20 bg-[#00f3ff]/5"
                      >
                        COMMANDER CLEARANCE
                      </Badge>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-zinc-800/50" />
                <DropdownMenuGroup className="p-1">
                  <DropdownMenuLabel className="lg:hidden px-2 py-2 text-[10px] text-zinc-500 tracking-[0.25em]">
                    COURSE
                  </DropdownMenuLabel>
                  {coursesLoading ? (
                    <DropdownMenuItem
                      disabled
                      className="lg:hidden cursor-default focus:bg-transparent focus:text-inherit rounded-md"
                    >
                      <span className="text-zinc-500">Loading...</span>
                    </DropdownMenuItem>
                  ) : courses.length === 0 ? (
                    <DropdownMenuItem
                      disabled
                      className="lg:hidden cursor-default focus:bg-transparent focus:text-inherit rounded-md"
                    >
                      <span className="text-zinc-500">No courses</span>
                    </DropdownMenuItem>
                  ) : (
                    courses.map((course) => (
                      <DropdownMenuItem
                        key={course.id}
                        onClick={() => {
                          if (course.status === "active") {
                            setSelectedCourseId(course.id);
                          }
                        }}
                        disabled={course.status !== "active"}
                        className="lg:hidden cursor-pointer focus:bg-zinc-900 focus:text-[#00f3ff] rounded-md"
                      >
                        <span className="w-7 text-[10px] text-zinc-500">
                          {(course.targetLanguage || course.id).slice(0, 2).toUpperCase()}
                        </span>
                        <span className={cn("flex-1 truncate", selectedCourseId === course.id && "text-[#00f3ff]")}>
                          {course.name.toUpperCase()}
                        </span>
                        {selectedCourseId === course.id && (
                          <Check className="ml-2 h-4 w-4 text-[#00f3ff]" />
                        )}
                        {course.status === "coming_soon" && (
                          <span className="ml-2 text-[9px] bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-1 rounded">
                            SOON
                          </span>
                        )}
                      </DropdownMenuItem>
                    ))
                  )}

                  <DropdownMenuSeparator className="lg:hidden bg-zinc-800/50" />

                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer focus:bg-zinc-900 focus:text-[#00f3ff] rounded-md"
                  >
                    <Link
                      href="/admin/settings"
                      className="flex items-center text-zinc-400"
                    >
                      <Settings className="mr-3 h-4 w-4" />
                      <span>AI Configuration</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer focus:bg-zinc-900 focus:text-[#00f3ff] rounded-md"
                  >
                    <Link
                      href="/admin/users"
                      className="flex items-center text-zinc-400"
                    >
                      <User className="mr-3 h-4 w-4" />
                      <span>Recruit Management</span>
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator className="bg-zinc-800/50" />
                <div className="p-1">
                  <DropdownMenuItem
                    className="text-[#ff0033] focus:bg-[#ff0033]/10 focus:text-[#ff0033] cursor-pointer rounded-md"
                    onClick={onSignOut}
                  >
                    <LogOut className="mr-3 h-4 w-4" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Command Palette */}
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </TooltipProvider>
  );
}
