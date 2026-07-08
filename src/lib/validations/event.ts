import { z } from "zod";

const eventTypeEnum = z.enum([
  "MEETING",
  "PRODUCTION",
  "DESIGN_APPROVAL",
  "PHOTOSHOOT",
  "VIDEO_SHOOT",
  "PHOTO_PROCESSING",
  "WB_CARDS_CREATION",
  "OZON_CARDS_CREATION",
  "WB_DELIVERY",
  "OZON_DELIVERY",
  "AD_LAUNCH",
  "NEW_MODEL_LAUNCH",
  "SALES_ANALYSIS",
]);

const priorityEnum = z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]);

const statusEnum = z.enum([
  "PLANNED",
  "IN_PROGRESS",
  "RESCHEDULED",
  "COMPLETED",
  "CANCELLED",
]);

const baseFieldsSchema = z.object({
  title: z.string().min(1, "Название обязательно").max(200),
  description: z.string().max(2000).optional().nullable(),
  type: eventTypeEnum,
  priority: priorityEnum.default("MEDIUM"),
  status: statusEnum.default("PLANNED"),
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
  responsibleId: z.string().min(1, "Ответственный обязателен"),
  collectionId: z.string().optional().nullable(),
  participantIds: z
    .array(z.string())
    .min(1, "Хотя бы один участник обязателен"),
});

function validateTimeRange(startTime: Date, endTime: Date) {
  if (endTime <= startTime) {
    return "Конец должен быть позже начала";
  }
  const diffMs = endTime.getTime() - startTime.getTime();
  if (diffMs > 12 * 60 * 60 * 1000) {
    return "Максимальная длительность события — 12 часов";
  }
  return null;
}

export const createEventSchema = baseFieldsSchema.superRefine((data, ctx) => {
  const error = validateTimeRange(data.startTime, data.endTime);
  if (error) {
    ctx.addIssue({ code: "custom", message: error, path: ["endTime"] });
  }
});

export const updateEventSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional().nullable(),
  type: eventTypeEnum.optional(),
  priority: priorityEnum.optional(),
  status: statusEnum.optional(),
  startTime: z.coerce.date().optional(),
  endTime: z.coerce.date().optional(),
  responsibleId: z.string().min(1).optional(),
  collectionId: z.string().optional().nullable(),
  participantIds: z.array(z.string()).min(1).optional(),
});

export function validateUpdateTimeRange(
  startTime: Date,
  endTime: Date
): string | null {
  return validateTimeRange(startTime, endTime);
}

export const eventFiltersSchema = z.object({
  employeeId: z.string().optional(),
  departmentId: z.string().optional(),
  type: eventTypeEnum.optional(),
  collectionId: z.string().optional(),
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  search: z.string().optional(),
  start: z.coerce.date().optional(),
  end: z.coerce.date().optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventFiltersInput = z.infer<typeof eventFiltersSchema>;
