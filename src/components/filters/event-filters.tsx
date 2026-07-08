"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchCollections } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X, SlidersHorizontal } from "lucide-react";
import {
  EVENT_TYPE_CONFIG,
  PRIORITY_CONFIG,
  STATUS_CONFIG,
  EVENT_TYPES,
  PRIORITIES,
  STATUSES,
} from "@/lib/constants";
import type { EventFilters, EventType, Priority, EventStatus } from "@/types";
import type { Collection } from "@/types";

interface EventFiltersBarProps {
  filters: EventFilters;
  onFiltersChange: (filters: EventFilters) => void;
  onOpenMobile?: () => void;
  compact?: boolean;
}

export function EventFiltersBar({
  filters,
  onFiltersChange,
  onOpenMobile,
  compact = false,
}: EventFiltersBarProps) {
  const { data: collections } = useQuery<Collection[]>({
    queryKey: ["collections"],
    queryFn: fetchCollections,
  });

  const updateFilter = (key: keyof EventFilters, value: string | undefined) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilters = () => onFiltersChange({});

  const hasFilters = Object.values(filters).some(Boolean);

  if (compact) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="h-10 gap-2"
        onClick={onOpenMobile}
      >
        <SlidersHorizontal className="h-4 w-4" />
        Фильтры
        {hasFilters && (
          <span className="h-2 w-2 rounded-full bg-primary" />
        )}
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 p-3 border-b bg-muted/30">
      <div className="relative flex-1 min-w-[160px] max-w-xs">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Поиск..."
          value={filters.search ?? ""}
          onChange={(e) => updateFilter("search", e.target.value || undefined)}
          className="pl-8 h-9"
        />
      </div>

      <Select
        value={filters.type ?? "all"}
        onValueChange={(v) =>
          updateFilter("type", !v || v === "all" ? undefined : (v as EventType))
        }
      >
        <SelectTrigger className="w-[150px] h-9">
          <SelectValue placeholder="Тип" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Все типы</SelectItem>
          {EVENT_TYPES.map((type) => (
            <SelectItem key={type} value={type}>
              {EVENT_TYPE_CONFIG[type].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.collectionId ?? "all"}
        onValueChange={(v) =>
          updateFilter("collectionId", !v || v === "all" ? undefined : v)
        }
      >
        <SelectTrigger className="w-[150px] h-9">
          <SelectValue placeholder="Коллекция" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Все коллекции</SelectItem>
          {collections?.map((col) => (
            <SelectItem key={col.id} value={col.id}>
              {col.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.status ?? "all"}
        onValueChange={(v) =>
          updateFilter("status", !v || v === "all" ? undefined : (v as EventStatus))
        }
      >
        <SelectTrigger className="w-[140px] h-9">
          <SelectValue placeholder="Статус" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Все статусы</SelectItem>
          {STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {STATUS_CONFIG[status].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.priority ?? "all"}
        onValueChange={(v) =>
          updateFilter("priority", !v || v === "all" ? undefined : (v as Priority))
        }
      >
        <SelectTrigger className="w-[140px] h-9">
          <SelectValue placeholder="Приоритет" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Все приоритеты</SelectItem>
          {PRIORITIES.map((priority) => (
            <SelectItem key={priority} value={priority}>
              {PRIORITY_CONFIG[priority].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button variant="ghost" size="sm" className="h-9" onClick={clearFilters}>
          <X className="h-4 w-4 mr-1" />
          Сбросить
        </Button>
      )}
    </div>
  );
}
