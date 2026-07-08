"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchStats } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  CalendarDays,
  AlertTriangle,
  Camera,
  ShoppingBag,
  Package,
  Factory,
} from "lucide-react";
import type { DashboardStats } from "@/types";

const statCards = [
  { key: "todayCount" as const, label: "Сегодня событий", icon: Calendar, color: "text-blue-500" },
  { key: "weekCount" as const, label: "На этой неделе", icon: CalendarDays, color: "text-indigo-500" },
  { key: "overdueCount" as const, label: "Просрочено", icon: AlertTriangle, color: "text-red-500" },
  { key: "photoshootCount" as const, label: "Фотосессий", icon: Camera, color: "text-purple-500" },
  { key: "wbLaunchCount" as const, label: "Запусков WB", icon: ShoppingBag, color: "text-pink-500" },
  { key: "ozonLaunchCount" as const, label: "Запусков Ozon", icon: Package, color: "text-blue-600" },
  { key: "productionCount" as const, label: "Производственных", icon: Factory, color: "text-amber-500" },
];

export function DashboardStats() {
  const { data, isLoading } = useQuery<DashboardStats>({
    queryKey: ["stats"],
    queryFn: fetchStats,
    refetchInterval: 60_000,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2 sm:gap-3">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} className="h-20 sm:h-24 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2 sm:gap-3">
      {statCards.map(({ key, label, icon: Icon, color }) => (
        <Card
          key={key}
          className="border-border/60 hover:shadow-md transition-shadow duration-200"
        >
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between mb-1">
              <Icon className={`h-4 w-4 ${color}`} />
              <span className="text-xl sm:text-2xl font-bold tabular-nums">
                {data?.[key] ?? 0}
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground leading-tight">
              {label}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
