"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchDepartments, fetchEmployees } from "@/lib/api";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Building2 } from "lucide-react";
import type { Department, Employee } from "@/types";

interface SidebarProps {
  selectedDepartmentId?: string;
  selectedEmployeeId?: string;
  onDepartmentSelect: (id: string | undefined) => void;
  onEmployeeSelect: (id: string | undefined) => void;
}

export function Sidebar({
  selectedDepartmentId,
  selectedEmployeeId,
  onDepartmentSelect,
  onEmployeeSelect,
}: SidebarProps) {
  const { data: departments, isLoading: deptLoading } = useQuery<Department[]>({
    queryKey: ["departments"],
    queryFn: fetchDepartments,
  });

  const { data: employees, isLoading: empLoading } = useQuery<Employee[]>({
    queryKey: ["employees"],
    queryFn: fetchEmployees,
  });

  const filteredEmployees = selectedDepartmentId
    ? employees?.filter((e) => e.departmentId === selectedDepartmentId)
    : employees;

  return (
    <aside className="flex flex-col h-full border-r bg-sidebar">
      <div className="p-4 border-b">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          Отделы
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-1">
          {deptLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full rounded-md" />
            ))
          ) : (
            <>
              <button
                onClick={() => onDepartmentSelect(undefined)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors hover:bg-sidebar-accent ${
                  !selectedDepartmentId ? "bg-sidebar-accent font-medium" : ""
                }`}
              >
                Все отделы
              </button>
              {departments?.map((dept) => (
                <button
                  key={dept.id}
                  onClick={() =>
                    onDepartmentSelect(
                      selectedDepartmentId === dept.id ? undefined : dept.id
                    )
                  }
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors hover:bg-sidebar-accent flex items-center justify-between ${
                    selectedDepartmentId === dept.id
                      ? "bg-sidebar-accent font-medium"
                      : ""
                  }`}
                >
                  <span>{dept.name}</span>
                  <Badge variant="secondary" className="text-[10px] h-5">
                    {dept._count?.employees ?? 0}
                  </Badge>
                </button>
              ))}
            </>
          )}
        </div>

        <div className="p-4 border-t">
          <div className="flex items-center gap-2 text-sm font-medium mb-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            Сотрудники
          </div>
          <div className="space-y-1">
            {empLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-9 w-full rounded-md" />
              ))
            ) : (
              filteredEmployees?.map((emp) => (
                <button
                  key={emp.id}
                  onClick={() =>
                    onEmployeeSelect(
                      selectedEmployeeId === emp.id ? undefined : emp.id
                    )
                  }
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors hover:bg-sidebar-accent flex items-center gap-2 ${
                    selectedEmployeeId === emp.id
                      ? "bg-sidebar-accent font-medium"
                      : ""
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: emp.color }}
                  />
                  <div className="min-w-0">
                    <p className="truncate">{emp.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">
                      {emp.position}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </ScrollArea>
    </aside>
  );
}
