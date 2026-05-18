"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  User,
  Users,
  Shield,
  Star,
  Filter,
  Crown,
  Activity,
  Calendar,
  Target,
  TrendingUp,
  Search,
  X,
  RotateCcw,
} from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTable, createSortableHeader } from "@/components/admin/data-table";
import { useAuth } from "@/lib/firebase/auth";
import { getUsers, updateUserRole } from "@/lib/firebase/admin";
import type { AppUser, UserRole, CEFRLevel } from "@/types";

const cefrColors: Record<CEFRLevel, string> = {
  A0: "text-gray-400",
  A1: "text-green-400",
  A2: "text-emerald-400",
  B1: "text-blue-400",
  B2: "text-indigo-400",
  C1: "text-purple-400",
  C2: "text-terminal-cyan",
};

function formatDate(date?: Date): string {
  if (!date) return "Never";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatRelativeTime(date?: Date): string {
  if (!date) return "Never";
  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return formatDate(date);
}

export default function UsersPage() {
  const { appUser: currentUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<AppUser[]>([]);

  // Filters
  const [filterRole, setFilterRole] = useState<string>("all");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Check if any filter is active
  const hasActiveFilters =
    filterRole !== "all" || filterLevel !== "all" || searchQuery.trim() !== "";

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filterRole !== "all") count++;
    if (filterLevel !== "all") count++;
    if (searchQuery.trim()) count++;
    return count;
  }, [filterRole, filterLevel, searchQuery]);

  // Clear all filters
  const clearAllFilters = useCallback(() => {
    setFilterRole("all");
    setFilterLevel("all");
    setSearchQuery("");
  }, []);

  // Filter users based on search and filters
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          user.displayName?.toLowerCase().includes(query) ||
          user.email?.toLowerCase().includes(query) ||
          user.id?.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Role filter
      if (filterRole !== "all" && user.role !== filterRole) return false;

      // Level filter
      if (filterLevel !== "all" && user.cefrLevel !== filterLevel) return false;

      return true;
    });
  }, [users, searchQuery, filterRole, filterLevel]);

  // Dialogs
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [roleChangeTarget, setRoleChangeTarget] = useState<AppUser | null>(
    null,
  );
  const [newRole, setNewRole] = useState<UserRole>("RECRUIT");
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getUsers({
        role: filterRole !== "all" ? (filterRole as UserRole) : undefined,
        cefrLevel:
          filterLevel !== "all" ? (filterLevel as CEFRLevel) : undefined,
      });
      setUsers(data);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoading(false);
    }
  }, [filterRole, filterLevel]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRoleChange = async () => {
    if (!roleChangeTarget || !currentUser) return;
    await updateUserRole(roleChangeTarget.id, newRole, currentUser.id);
    setRoleDialogOpen(false);
    setRoleChangeTarget(null);
    loadData();
  };

  const openRoleDialog = (user: AppUser) => {
    setRoleChangeTarget(user);
    setNewRole(user.role);
    setRoleDialogOpen(true);
  };

  const openProfileDialog = (user: AppUser) => {
    setSelectedUser(user);
    setProfileDialogOpen(true);
  };

  // Stats
  const totalUsers = users.length;
  const recruits = users.filter((u) => u.role === "RECRUIT").length;
  const commanders = users.filter((u) => u.role === "COMMANDER").length;
  const activeToday = users.filter((u) => {
    if (!u.lastSeen) return false;
    const today = new Date();
    const lastSeen = new Date(u.lastSeen);
    return (
      lastSeen.getDate() === today.getDate() &&
      lastSeen.getMonth() === today.getMonth() &&
      lastSeen.getFullYear() === today.getFullYear()
    );
  }).length;

  // Level distribution
  const levelDistribution = users.reduce(
    (acc, u) => {
      const level = u.cefrLevel || "A0";
      acc[level] = (acc[level] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const columns: ColumnDef<AppUser>[] = [
    {
      accessorKey: "name",
      header: createSortableHeader("User"),
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={row.original.photoURL || undefined} />
            <AvatarFallback className="bg-terminal-cyan/20 text-terminal-cyan">
              {row.original.name?.charAt(0) ||
                row.original.email?.charAt(0) ||
                "?"}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{row.original.name || "Unknown"}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => {
        const isCommander = row.original.role === "COMMANDER";
        return (
          <Badge
            variant="outline"
            className={`font-mono text-xs ${
              isCommander ? "text-terminal-red" : "text-terminal-green"
            }`}
          >
            {isCommander ? (
              <Shield className="mr-1 h-3 w-3" />
            ) : (
              <User className="mr-1 h-3 w-3" />
            )}
            {row.original.role}
          </Badge>
        );
      },
    },
    {
      accessorKey: "cefrLevel",
      header: "Level",
      cell: ({ row }) => {
        const level = row.original.cefrLevel || "A0";
        return (
          <Badge
            variant="secondary"
            className={`font-mono text-xs ${cefrColors[level]}`}
          >
            {level}
          </Badge>
        );
      },
    },
    {
      accessorKey: "currentVolume",
      header: "Volume",
      cell: ({ row }) => (
        <span className="font-mono text-sm">
          {row.original.currentVolume ?? 0}
        </span>
      ),
    },
    {
      accessorKey: "totalXP",
      header: "XP",
      cell: ({ row }) => (
        <span className="font-mono text-sm text-terminal-cyan">
          {(row.original.totalXP ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: "streak",
      header: "Streak",
      cell: ({ row }) => (
        <span className="font-mono text-sm">
          🔥 {row.original.streak?.current ?? 0}
        </span>
      ),
    },
    {
      accessorKey: "lastSeen",
      header: "Last Seen",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {formatRelativeTime(row.original.lastSeen)}
        </span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Joined",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {formatDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm">
              •••
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => openProfileDialog(row.original)}>
              <User className="mr-2 h-4 w-4" />
              View Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => openRoleDialog(row.original)}>
              <Shield className="mr-2 h-4 w-4" />
              Change Role
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-mono text-xl sm:text-2xl font-bold text-terminal-cyan">
          USER MANAGEMENT
        </h1>
        <p className="font-mono text-xs sm:text-sm text-muted-foreground">
          Manage recruits and assign roles
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-terminal-cyan/10">
              <Users className="h-6 w-6 text-terminal-cyan" />
            </div>
            <div>
              <p className="font-mono text-2xl font-bold">{totalUsers}</p>
              <p className="font-mono text-xs text-muted-foreground">
                Total Users
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-terminal-green/10">
              <User className="h-6 w-6 text-terminal-green" />
            </div>
            <div>
              <p className="font-mono text-2xl font-bold">{recruits}</p>
              <p className="font-mono text-xs text-muted-foreground">
                Recruits
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-terminal-red/10">
              <Shield className="h-6 w-6 text-terminal-red" />
            </div>
            <div>
              <p className="font-mono text-2xl font-bold">{commanders}</p>
              <p className="font-mono text-xs text-muted-foreground">
                Commanders
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10">
              <Activity className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="font-mono text-2xl font-bold">{activeToday}</p>
              <p className="font-mono text-xs text-muted-foreground">
                Active Today
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Level Distribution */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 font-mono text-sm">
            <Target className="h-4 w-4" />
            CEFR LEVEL DISTRIBUTION
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-7">
            {(["A0", "A1", "A2", "B1", "B2", "C1", "C2"] as CEFRLevel[]).map(
              (level) => {
                const count = levelDistribution[level] || 0;
                const percentage =
                  totalUsers > 0 ? (count / totalUsers) * 100 : 0;
                return (
                  <div key={level} className="text-center">
                    <p
                      className={`font-mono text-lg font-bold ${cefrColors[level]}`}
                    >
                      {count}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {level}
                    </p>
                    <Progress value={percentage} className="mt-2 h-1" />
                  </div>
                );
              },
            )}
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 font-mono text-sm">
              <Filter className="h-4 w-4" />
              FILTERS
              {activeFilterCount > 0 && (
                <Badge
                  variant="secondary"
                  className="font-mono text-xs h-5 px-1.5 bg-terminal-cyan/20 text-terminal-cyan"
                >
                  {activeFilterCount}
                </Badge>
              )}
            </CardTitle>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={`font-mono text-xs h-7 px-2 gap-1 ${
                hasActiveFilters
                  ? "text-terminal-red hover:text-terminal-red hover:bg-terminal-red/10"
                  : "text-muted-foreground"
              }`}
              onClick={clearAllFilters}
              disabled={!hasActiveFilters}
            >
              <RotateCcw className="h-3 w-3" />
              Clear All
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filters Row */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-8 font-mono text-sm h-9"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 hover:bg-transparent"
                  onClick={() => setSearchQuery("")}
                >
                  <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                </Button>
              )}
            </div>

            {/* Filter Dropdowns */}
            <div className="grid grid-cols-2 gap-2 flex-1 sm:max-w-md">
              <Select value={filterRole} onValueChange={setFilterRole}>
                <SelectTrigger
                  className={`font-mono text-sm w-full h-9 ${
                    filterRole !== "all"
                      ? "border-terminal-cyan/50 bg-terminal-cyan/5"
                      : ""
                  }`}
                >
                  <SelectValue placeholder="All Roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="RECRUIT">
                    <span className="flex items-center gap-2">
                      <User className="h-3 w-3 text-terminal-green" />
                      Recruits
                    </span>
                  </SelectItem>
                  <SelectItem value="COMMANDER">
                    <span className="flex items-center gap-2">
                      <Shield className="h-3 w-3 text-terminal-red" />
                      Commanders
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterLevel} onValueChange={setFilterLevel}>
                <SelectTrigger
                  className={`font-mono text-sm w-full h-9 ${
                    filterLevel !== "all"
                      ? "border-terminal-cyan/50 bg-terminal-cyan/5"
                      : ""
                  }`}
                >
                  <SelectValue placeholder="All Levels" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  {(
                    ["A0", "A1", "A2", "B1", "B2", "C1", "C2"] as CEFRLevel[]
                  ).map((level) => (
                    <SelectItem key={level} value={level}>
                      <span className={cefrColors[level]}>{level}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filter Badges */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">
                Active:
              </span>
              {searchQuery.trim() && (
                <Badge
                  variant="secondary"
                  className="font-mono text-xs py-0.5 px-2 gap-1 bg-terminal-cyan/10 text-terminal-cyan border-terminal-cyan/30 hover:bg-terminal-cyan/20 cursor-pointer group"
                  onClick={() => setSearchQuery("")}
                >
                  <span className="text-muted-foreground">Search:</span>
                  <span className="truncate max-w-[100px]">
                    {searchQuery.length > 15
                      ? `${searchQuery.slice(0, 15)}...`
                      : searchQuery}
                  </span>
                  <X className="h-3 w-3 ml-1 opacity-50 group-hover:opacity-100" />
                </Badge>
              )}
              {filterRole !== "all" && (
                <Badge
                  variant="secondary"
                  className="font-mono text-xs py-0.5 px-2 gap-1 bg-terminal-cyan/10 text-terminal-cyan border-terminal-cyan/30 hover:bg-terminal-cyan/20 cursor-pointer group"
                  onClick={() => setFilterRole("all")}
                >
                  <span className="text-muted-foreground">Role:</span>
                  <span>
                    {filterRole === "RECRUIT" ? "Recruits" : "Commanders"}
                  </span>
                  <X className="h-3 w-3 ml-1 opacity-50 group-hover:opacity-100" />
                </Badge>
              )}
              {filterLevel !== "all" && (
                <Badge
                  variant="secondary"
                  className="font-mono text-xs py-0.5 px-2 gap-1 bg-terminal-cyan/10 text-terminal-cyan border-terminal-cyan/30 hover:bg-terminal-cyan/20 cursor-pointer group"
                  onClick={() => setFilterLevel("all")}
                >
                  <span className="text-muted-foreground">Level:</span>
                  <span className={cefrColors[filterLevel as CEFRLevel]}>
                    {filterLevel}
                  </span>
                  <X className="h-3 w-3 ml-1 opacity-50 group-hover:opacity-100" />
                </Badge>
              )}
            </div>
          )}

          {/* Results count */}
          <div className="flex items-center justify-between text-xs font-mono text-muted-foreground border-t border-border pt-3">
            <span>
              {filteredUsers.length === users.length ? (
                <>{users.length} users</>
              ) : (
                <>
                  <span className="text-terminal-cyan font-medium">
                    {filteredUsers.length}
                  </span>{" "}
                  of {users.length} users
                </>
              )}
            </span>
            {hasActiveFilters && (
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-xs text-muted-foreground hover:text-terminal-cyan"
                onClick={clearAllFilters}
              >
                Show all
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardContent className="pt-6">
          <DataTable
            columns={columns}
            data={filteredUsers}
            searchKey="name"
            searchPlaceholder="Search in table..."
          />
        </CardContent>
      </Card>

      {/* Role Change Dialog */}
      <AlertDialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-mono text-terminal-cyan">
              CHANGE USER ROLE
            </AlertDialogTitle>
            <AlertDialogDescription className="font-mono text-sm">
              Change role for{" "}
              <span className="font-bold">
                {roleChangeTarget?.name || roleChangeTarget?.email}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Select
              value={newRole}
              onValueChange={(v) => setNewRole(v as UserRole)}
            >
              <SelectTrigger className="font-mono text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="RECRUIT">
                  <span className="flex items-center gap-2">
                    <User className="h-4 w-4 text-terminal-green" />
                    RECRUIT
                  </span>
                </SelectItem>
                <SelectItem value="COMMANDER">
                  <span className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-terminal-red" />
                    COMMANDER
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-mono text-xs">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRoleChange}
              className="font-mono text-xs"
            >
              Save Changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* User Profile Dialog */}
      <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono text-terminal-cyan">
              USER PROFILE
            </DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-6">
              {/* Avatar & Basic Info */}
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedUser.photoURL || undefined} />
                  <AvatarFallback className="bg-terminal-cyan/20 text-xl text-terminal-cyan">
                    {selectedUser.name?.charAt(0) || "?"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-mono text-lg font-bold">
                    {selectedUser.name || "Unknown"}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedUser.email}
                  </p>
                  <Badge
                    variant="outline"
                    className={`mt-1 font-mono text-xs ${
                      selectedUser.role === "COMMANDER"
                        ? "text-terminal-red"
                        : "text-terminal-green"
                    }`}
                  >
                    {selectedUser.role}
                  </Badge>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Target className="h-4 w-4" />
                    <span className="font-mono text-xs">Level</span>
                  </div>
                  <p
                    className={`mt-1 font-mono text-lg font-bold ${cefrColors[selectedUser.cefrLevel || "A0"]}`}
                  >
                    {selectedUser.cefrLevel || "A0"}
                  </p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Star className="h-4 w-4" />
                    <span className="font-mono text-xs">Total XP</span>
                  </div>
                  <p className="mt-1 font-mono text-lg font-bold text-terminal-cyan">
                    {(selectedUser.totalXP ?? 0).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <TrendingUp className="h-4 w-4" />
                    <span className="font-mono text-xs">Current Streak</span>
                  </div>
                  <p className="mt-1 font-mono text-lg font-bold">
                    🔥 {selectedUser.streak?.current ?? 0}
                  </p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Crown className="h-4 w-4" />
                    <span className="font-mono text-xs">Max Streak</span>
                  </div>
                  <p className="mt-1 font-mono text-lg font-bold">
                    ⚡ {selectedUser.streak?.longest ?? 0}
                  </p>
                </div>
              </div>

              {/* Additional Info */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current Volume</span>
                  <span className="font-mono">
                    {selectedUser.currentVolume ?? 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Joined</span>
                  <span className="font-mono">
                    {formatDate(selectedUser.createdAt)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Seen</span>
                  <span className="font-mono">
                    {formatRelativeTime(selectedUser.lastSeen)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
