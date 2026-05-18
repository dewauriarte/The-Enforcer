"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Activity,
  User,
  BookOpen,
  FileText,
  HelpCircle,
  Image,
  Link2,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import { ScrollArea } from "@/components/ui/scroll-area";
import { AdminFilters, FilterConfig } from "@/components/admin/admin-filters";
import { getAdminActivityLog } from "@/lib/firebase/admin";
import type { AdminActivityLog } from "@/types";

type ActivityAction = AdminActivityLog["action"];

const actionColors: Record<string, string> = {
  create: "text-terminal-green",
  update: "text-terminal-cyan",
  delete: "text-terminal-red",
  publish: "text-purple-400",
  archive: "text-yellow-400",
  upload: "text-blue-400",
  role_change: "text-orange-400",
};

const entityIcons: Record<string, React.ReactNode> = {
  volume: <BookOpen className="h-4 w-4" />,
  chapter: <FileText className="h-4 w-4" />,
  lesson: <FileText className="h-4 w-4" />,
  drill: <Activity className="h-4 w-4" />,
  quiz: <HelpCircle className="h-4 w-4" />,
  media: <Image className="h-4 w-4" />,
  resource: <Link2 className="h-4 w-4" />,
  user: <User className="h-4 w-4" />,
};

const actionVerbs: Record<string, string> = {
  create: "created",
  update: "updated",
  delete: "deleted",
  publish: "published",
  archive: "archived",
  upload: "uploaded",
  role_change: "changed role for",
};

function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatRelativeDate(date: Date): string {
  const now = new Date();
  const then = new Date(date);
  const diffDays = Math.floor(
    (now.getTime() - then.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return formatDate(date);
}

interface GroupedActivities {
  date: string;
  activities: AdminActivityLog[];
}

export default function ActivityPage() {
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<AdminActivityLog[]>([]);
  const [groupedActivities, setGroupedActivities] = useState<
    GroupedActivities[]
  >([]);

  // Filters
  const [filterAction, setFilterAction] = useState<string>("all");
  const [filterEntity, setFilterEntity] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const clearAllFilters = () => {
    setFilterAction("all");
    setFilterEntity("all");
    setSearchQuery("");
  };

  const filterConfigs: FilterConfig[] = [
    {
      id: "action",
      label: "Action",
      placeholder: "All Actions",
      options: Object.keys(actionVerbs).map((a) => ({
        value: a,
        label: a.charAt(0).toUpperCase() + a.slice(1).replace("_", " "),
      })),
      value: filterAction,
      onChange: setFilterAction,
    },
    {
      id: "entity",
      label: "Entity",
      placeholder: "All Entities",
      options: Object.keys(entityIcons).map((e) => ({
        value: e,
        label: e.charAt(0).toUpperCase() + e.slice(1),
      })),
      value: filterEntity,
      onChange: setFilterEntity,
    },
  ];

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAdminActivityLog({
        action:
          filterAction !== "all" ? (filterAction as ActivityAction) : undefined,
        entityType: filterEntity !== "all" ? filterEntity : undefined,
        limit: 500, // Load more for pagination
      });
      setActivities(data);
    } catch (error) {
      console.error("Error loading activity log:", error);
    } finally {
      setLoading(false);
    }
  }, [filterAction, filterEntity]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Filter and group activities
  useEffect(() => {
    let filtered = activities;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.entityId?.toLowerCase().includes(query) ||
          a.details?.toLowerCase().includes(query) ||
          a.userId?.toLowerCase().includes(query),
      );
    }

    // Group by date
    const groups: Record<string, AdminActivityLog[]> = {};
    filtered.forEach((activity) => {
      const dateKey = formatRelativeDate(activity.timestamp);
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(activity);
    });

    const grouped = Object.entries(groups).map(([date, acts]) => ({
      date,
      activities: acts,
    }));

    setGroupedActivities(grouped);
  }, [activities, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(
    groupedActivities.reduce((sum, g) => sum + g.activities.length, 0) /
      itemsPerPage,
  );

  // Stats
  const stats = {
    total: activities.length,
    creates: activities.filter((a) => a.action === "create").length,
    updates: activities.filter((a) => a.action === "update").length,
    deletes: activities.filter((a) => a.action === "delete").length,
  };

  const renderActivityItem = (activity: AdminActivityLog) => (
    <div
      key={activity.id}
      className="flex items-start gap-4 border-b border-border/50 p-4 hover:bg-muted/30"
    >
      {/* Icon */}
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-lg bg-muted ${
          actionColors[activity.action] || "text-muted-foreground"
        }`}
      >
        {entityIcons[activity.entityType] || <Activity className="h-4 w-4" />}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm">
          <span className="font-medium">User</span>{" "}
          <span
            className={actionColors[activity.action] || "text-muted-foreground"}
          >
            {actionVerbs[activity.action] || activity.action}
          </span>{" "}
          <Badge variant="secondary" className="mx-1 font-mono text-xs">
            {activity.entityType}
          </Badge>
          {activity.entityId && (
            <span className="font-mono text-xs text-muted-foreground">
              #{activity.entityId.slice(0, 8)}
            </span>
          )}
        </p>
        {activity.details && (
          <p className="mt-1 text-xs text-muted-foreground">
            {activity.details}
          </p>
        )}
      </div>

      {/* Time */}
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <Clock className="h-3 w-3" />
        {formatTime(activity.timestamp)}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan">
          ACTIVITY LOG
        </h1>
        <p className="font-mono text-xs sm:text-sm text-muted-foreground">
          Track all administrative actions
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-terminal-cyan/10">
              <Activity className="h-6 w-6 text-terminal-cyan" />
            </div>
            <div>
              <p className="font-mono text-2xl font-bold">{stats.total}</p>
              <p className="font-mono text-xs text-muted-foreground">
                Total Actions
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-terminal-green/10">
              <Activity className="h-6 w-6 text-terminal-green" />
            </div>
            <div>
              <p className="font-mono text-2xl font-bold">{stats.creates}</p>
              <p className="font-mono text-xs text-muted-foreground">Creates</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-terminal-cyan/10">
              <Activity className="h-6 w-6 text-terminal-cyan" />
            </div>
            <div>
              <p className="font-mono text-2xl font-bold">{stats.updates}</p>
              <p className="font-mono text-xs text-muted-foreground">Updates</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-terminal-red/10">
              <Activity className="h-6 w-6 text-terminal-red" />
            </div>
            <div>
              <p className="font-mono text-2xl font-bold">{stats.deletes}</p>
              <p className="font-mono text-xs text-muted-foreground">Deletes</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <AdminFilters
        filters={filterConfigs}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onClearAll={clearAllFilters}
        searchPlaceholder="Search activities..."
      />

      {/* Activity List */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <p className="font-mono text-muted-foreground">
                Loading activities...
              </p>
            </div>
          ) : groupedActivities.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center gap-4">
              <Activity className="h-16 w-16 text-muted-foreground" />
              <p className="font-mono text-muted-foreground">
                No activity found
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              {groupedActivities.map((group) => (
                <div key={group.date}>
                  {/* Date Header */}
                  <div className="sticky top-0 z-10 bg-background px-4 py-2 border-b border-border">
                    <p className="font-mono text-sm font-medium text-terminal-cyan">
                      {group.date}
                    </p>
                  </div>
                  {/* Activities */}
                  {group.activities.map(renderActivityItem)}
                </div>
              ))}
            </ScrollArea>
          )}
        </CardContent>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border p-4">
            <p className="font-mono text-xs text-muted-foreground">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="font-mono text-xs"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="font-mono text-xs"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
