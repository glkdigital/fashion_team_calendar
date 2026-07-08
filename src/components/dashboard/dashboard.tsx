"use client";

import { useState, useCallback, useMemo, lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchEvents } from "@/lib/api";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { RightPanel } from "@/components/layout/right-panel";
import { DashboardStats } from "@/components/dashboard/stats-cards";
import { EventFiltersBar } from "@/components/filters/event-filters";
import { EventFormSheet } from "@/components/events/event-form-sheet";
import { EventDetailSheet } from "@/components/events/event-detail-sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Calendar, GitBranch } from "lucide-react";
import type { CompanyEvent, EventFilters, ViewMode } from "@/types";

const CalendarView = lazy(() =>
  import("@/components/calendar/calendar-view").then((m) => ({
    default: m.CalendarView,
  }))
);

const TimelineView = lazy(() =>
  import("@/components/timeline/timeline-view").then((m) => ({
    default: m.TimelineView,
  }))
);

function CalendarSkeleton() {
  return <Skeleton className="h-full w-full rounded-lg" />;
}

export function Dashboard() {
  const [viewMode, setViewMode] = useState<ViewMode>("calendar");
  const [filters, setFilters] = useState<EventFilters>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CompanyEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<CompanyEvent | null>(null);
  const [defaultStart, setDefaultStart] = useState<Date | undefined>();
  const [defaultEnd, setDefaultEnd] = useState<Date | undefined>();

  const queryParams = useMemo(() => {
    const params: Record<string, string> = {};
    if (filters.employeeId) params.employeeId = filters.employeeId;
    if (filters.departmentId) params.departmentId = filters.departmentId;
    if (filters.type) params.type = filters.type;
    if (filters.collectionId) params.collectionId = filters.collectionId;
    if (filters.status) params.status = filters.status;
    if (filters.priority) params.priority = filters.priority;
    if (filters.search) params.search = filters.search;
    return params;
  }, [filters]);

  const { data: events = [], isLoading } = useQuery<CompanyEvent[]>({
    queryKey: ["events", queryParams],
    queryFn: () => fetchEvents(queryParams),
  });

  const handleEventClick = useCallback((event: CompanyEvent) => {
    setSelectedEvent(event);
    setDetailOpen(true);
  }, []);

  const handleDateSelect = useCallback((start: Date, end: Date) => {
    setEditingEvent(null);
    setDefaultStart(start);
    setDefaultEnd(end);
    setFormOpen(true);
  }, []);

  const handleCreateClick = useCallback(() => {
    setEditingEvent(null);
    setDefaultStart(undefined);
    setDefaultEnd(undefined);
    setFormOpen(true);
  }, []);

  const handleEdit = useCallback((event: CompanyEvent) => {
    setEditingEvent(event);
    setFormOpen(true);
  }, []);

  const handleDepartmentSelect = useCallback((id: string | undefined) => {
    setFilters((prev) => ({
      ...prev,
      departmentId: id,
      employeeId: undefined,
    }));
  }, []);

  const handleEmployeeSelect = useCallback((id: string | undefined) => {
    setFilters((prev) => ({ ...prev, employeeId: id }));
  }, []);

  return (
    <div className="flex flex-col h-dvh overflow-hidden">
      <Header
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onMenuClick={() => setSidebarOpen(true)}
      />

      <div className="px-3 sm:px-4 py-3 border-b">
        <DashboardStats />
      </div>

      <div className="flex items-center gap-2 px-3 sm:px-4 py-2 border-b lg:hidden">
        <Tabs
          value={viewMode}
          onValueChange={(v) => setViewMode(v as ViewMode)}
          className="flex-1"
        >
          <TabsList className="w-full h-10">
            <TabsTrigger value="calendar" className="flex-1 gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Календарь
            </TabsTrigger>
            <TabsTrigger value="timeline" className="flex-1 gap-1.5">
              <GitBranch className="h-3.5 w-3.5" />
              Timeline
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <EventFiltersBar
          filters={filters}
          onFiltersChange={setFilters}
          onOpenMobile={() => setFiltersOpen(true)}
          compact
        />
      </div>

      <div className="hidden lg:block">
        <EventFiltersBar filters={filters} onFiltersChange={setFilters} />
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <div className="hidden lg:block w-64 xl:w-72 shrink-0">
          <Sidebar
            selectedDepartmentId={filters.departmentId}
            selectedEmployeeId={filters.employeeId}
            onDepartmentSelect={handleDepartmentSelect}
            onEmployeeSelect={handleEmployeeSelect}
          />
        </div>

        <main className="flex-1 min-w-0 overflow-hidden p-2 sm:p-3">
          <Suspense fallback={<CalendarSkeleton />}>
            {viewMode === "calendar" ? (
              <CalendarView
                events={events}
                isLoading={isLoading}
                onEventClick={handleEventClick}
                onDateSelect={handleDateSelect}
              />
            ) : (
              <TimelineView collectionId={filters.collectionId} />
            )}
          </Suspense>
        </main>

        <div className="hidden xl:block w-72 shrink-0">
          <RightPanel />
        </div>
      </div>

      <Button
        onClick={handleCreateClick}
        className="fixed bottom-6 right-4 sm:right-6 h-14 w-14 rounded-full shadow-lg z-50 lg:hidden"
        size="icon"
      >
        <Plus className="h-6 w-6" />
      </Button>

      <Button
        onClick={handleCreateClick}
        className="hidden lg:flex fixed bottom-6 right-6 shadow-lg z-50 gap-2"
      >
        <Plus className="h-4 w-4" />
        Создать событие
      </Button>

      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="w-[280px] p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle>Навигация</SheetTitle>
          </SheetHeader>
          <Sidebar
            selectedDepartmentId={filters.departmentId}
            selectedEmployeeId={filters.employeeId}
            onDepartmentSelect={(id) => {
              handleDepartmentSelect(id);
              setSidebarOpen(false);
            }}
            onEmployeeSelect={(id) => {
              handleEmployeeSelect(id);
              setSidebarOpen(false);
            }}
          />
        </SheetContent>
      </Sheet>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="bottom" className="h-auto max-h-[80vh] rounded-t-xl">
          <SheetHeader className="pb-4">
            <SheetTitle>Фильтры</SheetTitle>
          </SheetHeader>
          <EventFiltersBar
            filters={filters}
            onFiltersChange={(f) => {
              setFilters(f);
            }}
          />
          <Button
            className="w-full mt-4 h-11"
            onClick={() => setFiltersOpen(false)}
          >
            Применить
          </Button>
        </SheetContent>
      </Sheet>

      <EventFormSheet
        open={formOpen}
        onOpenChange={setFormOpen}
        event={editingEvent}
        defaultStart={defaultStart}
        defaultEnd={defaultEnd}
      />

      <EventDetailSheet
        event={selectedEvent}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onEdit={handleEdit}
      />
    </div>
  );
}
