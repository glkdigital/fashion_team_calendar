import { prisma } from "@/lib/prisma";
import { EVENT_TYPE_CONFIG } from "@/lib/constants";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import type { EventType } from "@/generated/prisma/client";

interface ConflictCheckParams {
  participantIds: string[];
  startTime: Date;
  endTime: Date;
  excludeEventId?: string;
}

export async function checkParticipantConflicts({
  participantIds,
  startTime,
  endTime,
  excludeEventId,
}: ConflictCheckParams): Promise<string | null> {
  const conflictingEvents = await prisma.companyEvent.findMany({
    where: {
      id: excludeEventId ? { not: excludeEventId } : undefined,
      status: { notIn: ["CANCELLED", "COMPLETED"] },
      startTime: { lt: endTime },
      endTime: { gt: startTime },
      participants: {
        some: {
          employeeId: { in: participantIds },
        },
      },
    },
    include: {
      participants: {
        include: { employee: true },
        where: {
          employeeId: { in: participantIds },
        },
      },
    },
  });

  if (conflictingEvents.length === 0) return null;

  const conflict = conflictingEvents[0];
  const employee = conflict.participants[0]?.employee;
  if (!employee) return "Обнаружен конфликт расписания";

  const typeLabel = EVENT_TYPE_CONFIG[conflict.type as EventType].label;
  const timeRange = `${format(conflict.startTime, "HH:mm", { locale: ru })}–${format(conflict.endTime, "HH:mm", { locale: ru })}`;

  return `${employee.name} уже участвует в «${typeLabel}» ${timeRange}`;
}
