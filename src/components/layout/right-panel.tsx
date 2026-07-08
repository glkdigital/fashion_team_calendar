"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchStats } from "@/lib/api";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Clock, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { EVENT_TYPE_CONFIG, PRIORITY_CONFIG } from "@/lib/constants";
import type { DashboardStats, CompanyEvent } from "@/types";

function EventMiniCard({ event }: { event: CompanyEvent }) {
  const typeConfig = EVENT_TYPE_CONFIG[event.type];
  const priorityConfig = PRIORITY_CONFIG[event.priority];

  return (
    <div className="p-3 rounded-lg border bg-card hover:shadow-sm transition-shadow">
      <div className="flex items-start gap-2">
        <div
          className="w-1 h-full min-h-[40px] rounded-full shrink-0"
          style={{ backgroundColor: typeConfig.color }}
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">{event.title}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {format(new Date(event.startTime), "HH:mm", { locale: ru })} –{" "}
            {format(new Date(event.endTime), "HH:mm", { locale: ru })}
          </p>
          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
            <Badge
              variant="outline"
              className="text-[10px] h-5"
              style={{ borderColor: typeConfig.color, color: typeConfig.color }}
            >
              {typeConfig.label}
            </Badge>
            <Badge
              variant="outline"
              className="text-[10px] h-5"
              style={{
                borderColor: priorityConfig.borderColor,
                color: priorityConfig.color,
              }}
            >
              {priorityConfig.label}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RightPanel() {
  const { data, isLoading } = useQuery<DashboardStats>({
    queryKey: ["stats"],
    queryFn: fetchStats,
    refetchInterval: 60_000,
  });

  return (
    <aside className="flex flex-col h-full border-l bg-background">
      <div className="p-4 border-b">
        <h2 className="text-sm font-medium">Обзор дня</h2>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-blue-500" />
              <h3 className="text-sm font-medium">Сегодня</h3>
            </div>
            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-lg" />
                ))}
              </div>
            ) : data?.upcomingToday.length ? (
              <div className="space-y-2">
                {data.upcomingToday.map((event) => (
                  <EventMiniCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">
                Нет событий на сегодня
              </p>
            )}
          </div>

          <Separator />

          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <h3 className="text-sm font-medium">Просрочено</h3>
              {data && data.overdueCount > 0 && (
                <Badge variant="destructive" className="text-[10px] h-5">
                  {data.overdueCount}
                </Badge>
              )}
            </div>
            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 2 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-lg" />
                ))}
              </div>
            ) : data?.overdueEvents.length ? (
              <div className="space-y-2">
                {data.overdueEvents.map((event) => (
                  <EventMiniCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                Всё в порядке ✓
              </p>
            )}
          </div>
        </div>
      </ScrollArea>
    </aside>
  );
}
