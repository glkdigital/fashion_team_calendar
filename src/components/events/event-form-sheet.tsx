"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  createEvent,
  updateEvent,
  fetchEmployees,
  fetchCollections,
} from "@/lib/api";
import {
  EVENT_TYPE_CONFIG,
  PRIORITY_CONFIG,
  STATUS_CONFIG,
  EVENT_TYPES,
  PRIORITIES,
  STATUSES,
} from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { CompanyEvent, Employee, Collection } from "@/types";

const formSchema = z
  .object({
    title: z.string().min(1, "Название обязательно"),
    description: z.string().optional(),
    type: z.string().min(1, "Тип обязателен"),
    priority: z.string(),
    status: z.string(),
    date: z.string().min(1),
    startTime: z.string().min(1),
    endTime: z.string().min(1),
    responsibleId: z.string().min(1, "Ответственный обязателен"),
    collectionId: z.string().optional(),
    participantIds: z.array(z.string()).min(1, "Хотя бы один участник"),
  })
  .refine(
    (data) => {
      const start = new Date(`${data.date}T${data.startTime}`);
      const end = new Date(`${data.date}T${data.endTime}`);
      return end > start;
    },
    { message: "Конец должен быть позже начала", path: ["endTime"] }
  )
  .refine(
    (data) => {
      const start = new Date(`${data.date}T${data.startTime}`);
      const end = new Date(`${data.date}T${data.endTime}`);
      const diffMs = end.getTime() - start.getTime();
      return diffMs <= 12 * 60 * 60 * 1000;
    },
    { message: "Максимум 12 часов", path: ["endTime"] }
  );

type FormData = z.infer<typeof formSchema>;

interface EventFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event?: CompanyEvent | null;
  defaultStart?: Date;
  defaultEnd?: Date;
}

export function EventFormSheet({
  open,
  onOpenChange,
  event,
  defaultStart,
  defaultEnd,
}: EventFormSheetProps) {
  const queryClient = useQueryClient();
  const isEditing = !!event;

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["employees"],
    queryFn: fetchEmployees,
  });

  const { data: collections } = useQuery<Collection[]>({
    queryKey: ["collections"],
    queryFn: fetchCollections,
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      type: "MEETING",
      priority: "MEDIUM",
      status: "PLANNED",
      date: format(new Date(), "yyyy-MM-dd"),
      startTime: "10:00",
      endTime: "11:00",
      responsibleId: "",
      collectionId: "",
      participantIds: [],
    },
  });

  useEffect(() => {
    if (open) {
      if (event) {
        const start = new Date(event.startTime);
        const end = new Date(event.endTime);
        form.reset({
          title: event.title,
          description: event.description ?? "",
          type: event.type,
          priority: event.priority,
          status: event.status,
          date: format(start, "yyyy-MM-dd"),
          startTime: format(start, "HH:mm"),
          endTime: format(end, "HH:mm"),
          responsibleId: event.responsibleId,
          collectionId: event.collectionId ?? "",
          participantIds: event.participants.map((p) => p.employeeId),
        });
      } else {
        const start = defaultStart ?? new Date();
        const end = defaultEnd ?? new Date(start.getTime() + 60 * 60 * 1000);
        form.reset({
          title: "",
          description: "",
          type: "MEETING",
          priority: "MEDIUM",
          status: "PLANNED",
          date: format(start, "yyyy-MM-dd"),
          startTime: format(start, "HH:mm"),
          endTime: format(end, "HH:mm"),
          responsibleId: "",
          collectionId: "",
          participantIds: [],
        });
      }
    }
  }, [open, event, defaultStart, defaultEnd, form]);

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      const payload = {
        title: data.title,
        description: data.description || null,
        type: data.type,
        priority: data.priority,
        status: data.status,
        startTime: new Date(`${data.date}T${data.startTime}`).toISOString(),
        endTime: new Date(`${data.date}T${data.endTime}`).toISOString(),
        responsibleId: data.responsibleId,
        collectionId: data.collectionId || null,
        participantIds: data.participantIds,
      };

      if (isEditing && event) {
        return updateEvent(event.id, payload);
      }
      return createEvent(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success(isEditing ? "Событие обновлено" : "Событие создано");
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const participantIds = form.watch("participantIds");

  const toggleParticipant = (employeeId: string) => {
    const current = form.getValues("participantIds");
    if (current.includes(employeeId)) {
      form.setValue(
        "participantIds",
        current.filter((id) => id !== employeeId),
        { shouldValidate: true }
      );
    } else {
      form.setValue("participantIds", [...current, employeeId], {
        shouldValidate: true,
      });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg p-0 flex flex-col"
      >
        <SheetHeader className="p-4 sm:p-6 border-b">
          <SheetTitle>
            {isEditing ? "Редактировать событие" : "Новое событие"}
          </SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Измените данные события"
              : "Заполните форму для создания события"}
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <form
            onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
            className="p-4 sm:p-6 space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="title">Название *</Label>
              <Input id="title" {...form.register("title")} className="h-11" />
              {form.formState.errors.title && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Тип *</Label>
              <Select
                value={form.watch("type")}
                onValueChange={(v) => v && form.setValue("type", v)}
              >
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {EVENT_TYPE_CONFIG[type].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-2">
                <Label>Дата *</Label>
                <Input
                  type="date"
                  {...form.register("date")}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label>Начало *</Label>
                <Input
                  type="time"
                  {...form.register("startTime")}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label>Конец *</Label>
                <Input
                  type="time"
                  {...form.register("endTime")}
                  className="h-11"
                />
                {form.formState.errors.endTime && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.endTime.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Ответственный *</Label>
              <Select
                value={form.watch("responsibleId")}
                onValueChange={(v) => v && form.setValue("responsibleId", v)}
              >
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Выберите" />
                </SelectTrigger>
                <SelectContent>
                  {employees?.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.responsibleId && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.responsibleId.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Участники *</Label>
              <div className="grid grid-cols-1 gap-1.5 max-h-40 overflow-y-auto border rounded-lg p-2">
                {employees?.map((emp) => (
                  <label
                    key={emp.id}
                    className="flex items-center gap-2 p-2 rounded-md hover:bg-muted cursor-pointer min-h-[44px]"
                  >
                    <Checkbox
                      checked={participantIds.includes(emp.id)}
                      onCheckedChange={() => toggleParticipant(emp.id)}
                    />
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: emp.color }}
                    />
                    <span className="text-sm truncate">{emp.name}</span>
                  </label>
                ))}
              </div>
              {form.formState.errors.participantIds && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.participantIds.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label>Коллекция</Label>
                <Select
                  value={form.watch("collectionId") || "none"}
                  onValueChange={(v) =>
                    v && form.setValue("collectionId", v === "none" ? "" : v)
                  }
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Не выбрана" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Не выбрана</SelectItem>
                    {collections?.map((col) => (
                      <SelectItem key={col.id} value={col.id}>
                        {col.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Приоритет</Label>
                <Select
                  value={form.watch("priority")}
                  onValueChange={(v) => v && form.setValue("priority", v)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p} value={p}>
                        {PRIORITY_CONFIG[p].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isEditing && (
              <div className="space-y-2">
                <Label>Статус</Label>
                <Select
                  value={form.watch("status")}
                  onValueChange={(v) => v && form.setValue("status", v)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {STATUS_CONFIG[s].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>Описание</Label>
              <Textarea
                {...form.register("description")}
                rows={3}
                placeholder="Дополнительная информация..."
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11"
              disabled={mutation.isPending}
            >
              {mutation.isPending
                ? "Сохранение..."
                : isEditing
                  ? "Сохранить"
                  : "Создать событие"}
            </Button>
          </form>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
