"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchEvents } from "@/lib/api";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TIMELINE_STAGES, EVENT_TYPE_CONFIG } from "@/lib/constants";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { ChevronDown } from "lucide-react";
import type { CompanyEvent } from "@/types";

interface TimelineViewProps {
  collectionId?: string;
}

export function TimelineView({ collectionId }: TimelineViewProps) {
  const { data: events, isLoading } = useQuery<CompanyEvent[]>({
    queryKey: ["events", { collectionId }],
    queryFn: () =>
      fetchEvents(collectionId ? { collectionId } : undefined),
  });

  const eventsByType = (type: string) =>
    events?.filter((e) => e.type === type) ?? [];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-4 p-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full max-w-md rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-4 sm:p-8 max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-xl font-semibold">Fashion Timeline</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Жизненный цикл запуска модели
          </p>
        </div>

        <div className="relative">
          {TIMELINE_STAGES.map((stage, index) => {
            const stageEvents = eventsByType(stage.type);
            const Icon = stage.icon;
            const typeConfig = EVENT_TYPE_CONFIG[stage.type];
            const isLast = index === TIMELINE_STAGES.length - 1;

            return (
              <div key={`${stage.type}-${index}`} className="relative">
                <div className="flex gap-4 sm:gap-6">
                  <div className="flex flex-col items-center">
                    <div
                      className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full shadow-md z-10"
                      style={{ backgroundColor: typeConfig.color }}
                    >
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                    </div>
                    {!isLast && (
                      <div className="w-0.5 flex-1 min-h-[40px] bg-border my-1" />
                    )}
                  </div>

                  <div className="flex-1 pb-6 sm:pb-8 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-medium text-sm sm:text-base">
                        {stage.label}
                      </h3>
                      {stageEvents.length > 0 && (
                        <Badge variant="secondary" className="text-[10px]">
                          {stageEvents.length}
                        </Badge>
                      )}
                    </div>

                    {stageEvents.length > 0 ? (
                      <div className="space-y-2">
                        {stageEvents.map((event) => (
                          <div
                            key={event.id}
                            className="p-3 rounded-lg border bg-card hover:shadow-sm transition-all duration-200"
                          >
                            <p className="text-sm font-medium truncate">
                              {event.title}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {format(
                                new Date(event.startTime),
                                "d MMM yyyy, HH:mm",
                                { locale: ru }
                              )}
                            </p>
                            {event.collection && (
                              <Badge
                                variant="outline"
                                className="mt-2 text-[10px]"
                              >
                                {event.collection.name}
                              </Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Нет событий на этом этапе
                      </p>
                    )}
                  </div>
                </div>

                {!isLast && (
                  <div className="absolute left-5 sm:left-6 -bottom-1 z-0">
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </ScrollArea>
  );
}
