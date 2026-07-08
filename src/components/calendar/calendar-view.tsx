"use client";

import { memo, useCallback, useRef, useMemo } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import type {
  EventClickArg,
  EventDropArg,
  DateSelectArg,
  EventContentArg,
} from "@fullcalendar/core";
import type { EventResizeDoneArg } from "@fullcalendar/interaction";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateEvent } from "@/lib/api";
import { EVENT_TYPE_CONFIG, STATUS_CONFIG, PRIORITY_CONFIG } from "@/lib/constants";
import type { CompanyEvent, EventType, Priority } from "@/types";

interface CalendarViewProps {
  events: CompanyEvent[];
  isLoading: boolean;
  onEventClick: (event: CompanyEvent) => void;
  onDateSelect: (start: Date, end: Date) => void;
}

function EventContent({ eventInfo }: { eventInfo: EventContentArg }) {
  const type = eventInfo.event.extendedProps.type as EventType;
  const priority = eventInfo.event.extendedProps.priority as Priority;
  const typeConfig = EVENT_TYPE_CONFIG[type];
  const priorityConfig = PRIORITY_CONFIG[priority];

  return (
    <div className="fc-event-main-frame overflow-hidden px-1 py-0.5">
      <div className="flex items-center gap-1">
        <span
          className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: priorityConfig.color }}
        />
        <span className="truncate text-[11px] font-medium leading-tight">
          {eventInfo.event.title}
        </span>
      </div>
      {eventInfo.view.type !== "dayGridMonth" && (
        <span className="text-[10px] opacity-80 truncate block">
          {typeConfig.label}
        </span>
      )}
    </div>
  );
}

function CalendarViewComponent({
  events,
  isLoading,
  onEventClick,
  onDateSelect,
}: CalendarViewProps) {
  const calendarRef = useRef<FullCalendar>(null);
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      updateEvent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Событие обновлено");
    },
    onError: (error: Error) => {
      toast.error(error.message);
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });

  const calendarEvents = useMemo(
    () =>
      events.map((event) => {
        const typeConfig = EVENT_TYPE_CONFIG[event.type];
        const statusConfig = STATUS_CONFIG[event.status];
        const priorityConfig = PRIORITY_CONFIG[event.priority];

        return {
          id: event.id,
          title: event.title,
          start: event.startTime,
          end: event.endTime,
          backgroundColor: typeConfig.color,
          borderColor: priorityConfig.borderColor,
          textColor: "#ffffff",
          extendedProps: {
            type: event.type,
            priority: event.priority,
            status: event.status,
            fullEvent: event,
          },
          classNames: [
            event.status === "COMPLETED" ? "fc-event-completed" : "",
            event.status === "CANCELLED" ? "fc-event-cancelled" : "",
          ].filter(Boolean),
          opacity: statusConfig.opacity,
        };
      }),
    [events]
  );

  const handleEventClick = useCallback(
    (info: EventClickArg) => {
      const fullEvent = info.event.extendedProps.fullEvent as CompanyEvent;
      onEventClick(fullEvent);
    },
    [onEventClick]
  );

  const handleDateSelect = useCallback(
    (info: DateSelectArg) => {
      onDateSelect(info.start, info.end);
    },
    [onDateSelect]
  );

  const handleEventDrop = useCallback(
    async (info: EventDropArg) => {
      try {
        await updateMutation.mutateAsync({
          id: info.event.id,
          data: {
            startTime: info.event.start?.toISOString(),
            endTime: info.event.end?.toISOString(),
          },
        });
      } catch {
        info.revert();
      }
    },
    [updateMutation]
  );

  const handleEventResize = useCallback(
    async (info: EventResizeDoneArg) => {
      try {
        await updateMutation.mutateAsync({
          id: info.event.id,
          data: {
            startTime: info.event.start?.toISOString(),
            endTime: info.event.end?.toISOString(),
          },
        });
      } catch {
        info.revert();
      }
    },
    [updateMutation]
  );

  return (
    <div className={`calendar-wrapper h-full ${isLoading ? "opacity-50" : ""}`}>
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
        initialView="timeGridWeek"
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "timeGridDay,timeGridWeek,dayGridMonth",
        }}
        buttonText={{
          today: "Сегодня",
          day: "День",
          week: "Неделя",
          month: "Месяц",
        }}
        locale="ru"
        firstDay={1}
        slotMinTime="07:00:00"
        slotMaxTime="22:00:00"
        allDaySlot={false}
        nowIndicator
        editable
        selectable
        selectMirror
        dayMaxEvents={3}
        weekends
        events={calendarEvents}
        eventClick={handleEventClick}
        select={handleDateSelect}
        eventDrop={handleEventDrop}
        eventResize={handleEventResize}
        eventContent={(info) => <EventContent eventInfo={info} />}
        height="100%"
        slotLabelFormat={{ hour: "2-digit", minute: "2-digit", hour12: false }}
        eventTimeFormat={{ hour: "2-digit", minute: "2-digit", hour12: false }}
      />
    </div>
  );
}

export const CalendarView = memo(CalendarViewComponent);
