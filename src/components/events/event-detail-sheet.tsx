"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { toast } from "sonner";
import { deleteEvent } from "@/lib/api";
import {
  EVENT_TYPE_CONFIG,
  PRIORITY_CONFIG,
  STATUS_CONFIG,
} from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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
import { Pencil, Trash2, Clock, Users, History } from "lucide-react";
import type { CompanyEvent } from "@/types";

interface EventDetailSheetProps {
  event: CompanyEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (event: CompanyEvent) => void;
}

export function EventDetailSheet({
  event,
  open,
  onOpenChange,
  onEdit,
}: EventDetailSheetProps) {
  const queryClient = useQueryClient();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () => deleteEvent(event!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Событие удалено");
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  if (!event) return null;

  const typeConfig = EVENT_TYPE_CONFIG[event.type];
  const priorityConfig = PRIORITY_CONFIG[event.priority];
  const statusConfig = STATUS_CONFIG[event.status];
  const TypeIcon = typeConfig.icon;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md p-0 flex flex-col"
      >
        <SheetHeader className="p-4 sm:p-6 border-b">
          <div className="flex items-start gap-3">
            <div
              className="flex items-center justify-center w-10 h-10 rounded-lg shrink-0"
              style={{ backgroundColor: typeConfig.color }}
            >
              <TypeIcon className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <SheetTitle className="text-left leading-tight">
                {event.title}
              </SheetTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {typeConfig.label}
              </p>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap gap-2">
              <Badge
                variant="outline"
                style={{
                  borderColor: priorityConfig.borderColor,
                  color: priorityConfig.color,
                }}
              >
                {priorityConfig.label}
              </Badge>
              <Badge variant="secondary">{statusConfig.label}</Badge>
              {event.collection && (
                <Badge variant="outline">{event.collection.name}</Badge>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
              <span>
                {format(new Date(event.startTime), "d MMMM yyyy, HH:mm", {
                  locale: ru,
                })}{" "}
                – {format(new Date(event.endTime), "HH:mm", { locale: ru })}
              </span>
            </div>

            {event.description && (
              <div>
                <h4 className="text-sm font-medium mb-1">Описание</h4>
                <p className="text-sm text-muted-foreground">
                  {event.description}
                </p>
              </div>
            )}

            <div>
              <h4 className="text-sm font-medium mb-2">Ответственный</h4>
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: event.responsible.color }}
                />
                <span className="text-sm">{event.responsible.name}</span>
                <span className="text-xs text-muted-foreground">
                  {event.responsible.position}
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <h4 className="text-sm font-medium">
                  Участники ({event.participants.length})
                </h4>
              </div>
              <div className="space-y-2">
                {event.participants.map((p) => (
                  <div key={p.id} className="flex items-center gap-2 text-sm">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: p.employee.color }}
                    />
                    <span>{p.employee.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {p.employee.department.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {event.history.length > 0 && (
              <>
                <Separator />
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <History className="h-4 w-4 text-muted-foreground" />
                    <h4 className="text-sm font-medium">История изменений</h4>
                  </div>
                  <div className="space-y-2">
                    {event.history.map((h) => (
                      <div
                        key={h.id}
                        className="text-xs border-l-2 border-muted pl-3 py-1"
                      >
                        <p className="font-medium">{h.action}</p>
                        {h.details && (
                          <p className="text-muted-foreground">{h.details}</p>
                        )}
                        <p className="text-muted-foreground mt-0.5">
                          {format(new Date(h.createdAt), "d MMM, HH:mm", {
                            locale: ru,
                          })}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </ScrollArea>

        <div className="p-4 border-t flex gap-2">
          <Button
            variant="outline"
            className="flex-1 h-11"
            onClick={() => {
              onOpenChange(false);
              onEdit(event);
            }}
          >
            <Pencil className="h-4 w-4 mr-2" />
            Редактировать
          </Button>

          <Button
            variant="destructive"
            className="h-11 px-4"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>

          <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Удалить событие?</AlertDialogTitle>
                <AlertDialogDescription>
                  Это действие нельзя отменить. Событие «{event.title}» будет
                  удалено навсегда.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Отмена</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteMutation.mutate()}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Удалить
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </SheetContent>
    </Sheet>
  );
}
