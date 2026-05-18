"use client";

import { useState, useMemo, useCallback, ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Filter,
  Search,
  X,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FilterConfig {
  id: string;
  label: string;
  placeholder: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  dependsOn?: string; // ID of parent filter
}

export interface AdminFiltersProps {
  // Search
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  showSearch?: boolean;

  // Filters
  filters: FilterConfig[];

  // Callbacks
  onClearAll?: () => void;

  // UI Options
  title?: string;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  showActiveCount?: boolean;
  className?: string;
  compact?: boolean;

  // Additional actions
  actions?: ReactNode;
}

export function AdminFilters({
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  showSearch = true,
  filters,
  onClearAll,
  title = "FILTERS",
  collapsible = true,
  defaultExpanded = true,
  showActiveCount = true,
  className,
  compact = false,
  actions,
}: AdminFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // Count active filters (excluding 'all' values)
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchValue.trim()) count++;
    filters.forEach((filter) => {
      if (filter.value && filter.value !== "all") count++;
    });
    return count;
  }, [searchValue, filters]);

  // Check if any filter is active
  const hasActiveFilters = activeFilterCount > 0;

  // Get active filter labels for badges
  const activeFilterBadges = useMemo(() => {
    const badges: { id: string; label: string; value: string }[] = [];

    if (searchValue.trim()) {
      badges.push({
        id: "search",
        label: "Search",
        value: searchValue.length > 20 ? `${searchValue.slice(0, 20)}...` : searchValue,
      });
    }

    filters.forEach((filter) => {
      if (filter.value && filter.value !== "all") {
        const option = filter.options.find((o) => o.value === filter.value);
        if (option) {
          badges.push({
            id: filter.id,
            label: filter.label,
            value: option.label.length > 25 ? `${option.label.slice(0, 25)}...` : option.label,
          });
        }
      }
    });

    return badges;
  }, [searchValue, filters]);

  // Handle clearing a single filter
  const handleClearFilter = useCallback(
    (filterId: string) => {
      if (filterId === "search" && onSearchChange) {
        onSearchChange("");
        return;
      }

      const filter = filters.find((f) => f.id === filterId);
      if (filter) {
        filter.onChange("all");

        // Clear dependent filters
        filters.forEach((f) => {
          if (f.dependsOn === filterId) {
            f.onChange("all");
          }
        });
      }
    },
    [filters, onSearchChange]
  );

  // Handle clear all
  const handleClearAll = useCallback(() => {
    if (onSearchChange) {
      onSearchChange("");
    }

    // Clear all filters in reverse order to handle dependencies
    [...filters].reverse().forEach((filter) => {
      filter.onChange("all");
    });

    if (onClearAll) {
      onClearAll();
    }
  }, [filters, onSearchChange, onClearAll]);

  const filterContent = (
    <div className="space-y-4">
      {/* Search and Main Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {showSearch && onSearchChange && (
          <div className="relative flex-1 min-w-0 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 pr-8 font-mono text-sm h-9"
            />
            {searchValue && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 hover:bg-transparent"
                onClick={() => onSearchChange("")}
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </Button>
            )}
          </div>
        )}

        {/* Filter Dropdowns */}
        <div
          className={cn(
            "grid gap-2 flex-1",
            compact
              ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
              : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5"
          )}
        >
          {filters.map((filter) => (
            <Select
              key={filter.id}
              value={filter.value}
              onValueChange={filter.onChange}
              disabled={filter.disabled}
            >
              <SelectTrigger
                className={cn(
                  "font-mono text-sm w-full",
                  compact ? "h-8 text-xs" : "h-9",
                  filter.value !== "all" && "border-terminal-cyan/50 bg-terminal-cyan/5"
                )}
              >
                <SelectValue placeholder={filter.placeholder} />
              </SelectTrigger>
              <SelectContent className="max-h-60">
                <SelectItem value="all" className="font-mono text-sm">
                  {filter.placeholder}
                </SelectItem>
                {filter.options.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className="font-mono text-sm"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ))}
        </div>

        {/* Additional Actions */}
        {actions && <div className="flex gap-2 shrink-0">{actions}</div>}
      </div>

      {/* Active Filter Badges */}
      {hasActiveFilters && activeFilterBadges.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground">
            Active:
          </span>
          {activeFilterBadges.map((badge) => (
            <Badge
              key={badge.id}
              variant="secondary"
              className="font-mono text-xs py-0.5 px-2 gap-1 bg-terminal-cyan/10 text-terminal-cyan border-terminal-cyan/30 hover:bg-terminal-cyan/20 cursor-pointer group"
              onClick={() => handleClearFilter(badge.id)}
            >
              <span className="text-muted-foreground">{badge.label}:</span>
              <span className="truncate max-w-[120px]">{badge.value}</span>
              <X className="h-3 w-3 ml-1 opacity-50 group-hover:opacity-100" />
            </Badge>
          ))}
        </div>
      )}
    </div>
  );

  if (collapsible) {
    return (
      <Card className={className}>
        <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="p-0 h-auto hover:bg-transparent gap-2"
                >
                  <CardTitle className="flex items-center gap-2 font-mono text-sm cursor-pointer">
                    <Filter className="h-4 w-4" />
                    {title}
                    {showActiveCount && activeFilterCount > 0 && (
                      <Badge
                        variant="secondary"
                        className="font-mono text-xs h-5 px-1.5 bg-terminal-cyan/20 text-terminal-cyan"
                      >
                        {activeFilterCount}
                      </Badge>
                    )}
                  </CardTitle>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </CollapsibleTrigger>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                className={cn(
                  "font-mono text-xs h-7 px-2 gap-1",
                  hasActiveFilters
                    ? "text-terminal-red hover:text-terminal-red hover:bg-terminal-red/10"
                    : "text-muted-foreground"
                )}
                onClick={handleClearAll}
                disabled={!hasActiveFilters}
              >
                <RotateCcw className="h-3 w-3" />
                Clear All
              </Button>
            </div>
          </CardHeader>
          <CollapsibleContent>
            <CardContent className="pt-0">{filterContent}</CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 font-mono text-sm">
            <Filter className="h-4 w-4" />
            {title}
            {showActiveCount && activeFilterCount > 0 && (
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
            className={cn(
              "font-mono text-xs h-7 px-2 gap-1",
              hasActiveFilters
                ? "text-terminal-red hover:text-terminal-red hover:bg-terminal-red/10"
                : "text-muted-foreground"
            )}
            onClick={handleClearAll}
            disabled={!hasActiveFilters}
          >
            <RotateCcw className="h-3 w-3" />
            Clear All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">{filterContent}</CardContent>
    </Card>
  );
}

// Quick filter presets component
export interface FilterPreset {
  id: string;
  label: string;
  icon?: ReactNode;
  filters: Record<string, string>;
}

interface QuickFiltersProps {
  presets: FilterPreset[];
  onApply: (filters: Record<string, string>) => void;
  activePresetId?: string;
  className?: string;
}

export function QuickFilters({
  presets,
  onApply,
  activePresetId,
  className,
}: QuickFiltersProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      <span className="font-mono text-xs text-muted-foreground self-center">
        Quick:
      </span>
      {presets.map((preset) => (
        <Button
          key={preset.id}
          variant={activePresetId === preset.id ? "secondary" : "outline"}
          size="sm"
          className={cn(
            "font-mono text-xs h-7 px-2 gap-1",
            activePresetId === preset.id &&
              "bg-terminal-cyan/20 text-terminal-cyan border-terminal-cyan/50"
          )}
          onClick={() => onApply(preset.filters)}
        >
          {preset.icon}
          {preset.label}
        </Button>
      ))}
    </div>
  );
}

// Stats bar component for showing filter results
interface FilterStatsProps {
  total: number;
  filtered: number;
  label?: string;
  className?: string;
}

export function FilterStats({
  total,
  filtered,
  label = "items",
  className,
}: FilterStatsProps) {
  const isFiltered = filtered !== total;

  return (
    <div
      className={cn(
        "flex items-center gap-2 font-mono text-xs text-muted-foreground",
        className
      )}
    >
      {isFiltered ? (
        <>
          <span className="text-terminal-cyan font-medium">{filtered}</span>
          <span>of</span>
          <span>{total}</span>
          <span>{label}</span>
        </>
      ) : (
        <>
          <span className="text-foreground font-medium">{total}</span>
          <span>{label}</span>
        </>
      )}
    </div>
  );
}

// Export a hook for managing filter state
export function useFilters<T extends Record<string, string>>(
  initialState: T,
  onFilterChange?: (filters: T) => void
) {
  const [filters, setFilters] = useState<T>(initialState);

  const updateFilter = useCallback(
    (key: keyof T, value: string) => {
      setFilters((prev) => {
        const newFilters = { ...prev, [key]: value };
        if (onFilterChange) {
          onFilterChange(newFilters);
        }
        return newFilters;
      });
    },
    [onFilterChange]
  );

  const clearFilters = useCallback(() => {
    const cleared = Object.keys(initialState).reduce(
      (acc, key) => ({ ...acc, [key]: "all" }),
      {} as T
    );
    setFilters(cleared);
    if (onFilterChange) {
      onFilterChange(cleared);
    }
  }, [initialState, onFilterChange]);

  const hasActiveFilters = useMemo(() => {
    return Object.values(filters).some((v) => v && v !== "all");
  }, [filters]);

  return {
    filters,
    updateFilter,
    clearFilters,
    hasActiveFilters,
    setFilters,
  };
}
