import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateEventSchema, validateUpdateTimeRange } from "@/lib/validations/event";
import { checkParticipantConflicts } from "@/lib/services/conflicts";
import { addEventHistory } from "@/lib/services/history";

const eventInclude = {
  responsible: { include: { department: true } },
  collection: true,
  participants: { include: { employee: { include: { department: true } } } },
  history: { orderBy: { createdAt: "desc" as const } },
};

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const data = updateEventSchema.parse(body);

    const existing = await prisma.companyEvent.findUnique({
      where: { id },
      include: { participants: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Событие не найдено" }, { status: 404 });
    }

    const startTime = data.startTime ?? existing.startTime;
    const endTime = data.endTime ?? existing.endTime;

    const timeError = validateUpdateTimeRange(startTime, endTime);
    if (timeError) {
      return NextResponse.json({ error: timeError }, { status: 400 });
    }

    const participantIds =
      data.participantIds ?? existing.participants.map((p) => p.employeeId);

    const conflict = await checkParticipantConflicts({
      participantIds,
      startTime,
      endTime,
      excludeEventId: id,
    });

    if (conflict) {
      return NextResponse.json({ error: conflict }, { status: 409 });
    }

    const changes: string[] = [];
    if (data.title && data.title !== existing.title) changes.push("название");
    if (data.startTime || data.endTime) changes.push("время");
    if (data.status && data.status !== existing.status) changes.push("статус");
    if (data.priority && data.priority !== existing.priority)
      changes.push("приоритет");

    const event = await prisma.$transaction(async (tx) => {
      if (data.participantIds) {
        await tx.eventParticipant.deleteMany({ where: { eventId: id } });
        await tx.eventParticipant.createMany({
          data: data.participantIds.map((employeeId) => ({
            eventId: id,
            employeeId,
          })),
        });
      }

      return tx.companyEvent.update({
        where: { id },
        data: {
          title: data.title,
          description: data.description,
          type: data.type,
          priority: data.priority,
          status: data.status,
          startTime: data.startTime,
          endTime: data.endTime,
          responsibleId: data.responsibleId,
          collectionId: data.collectionId,
        },
        include: eventInclude,
      });
    });

    if (changes.length > 0) {
      await addEventHistory(
        id,
        "Обновлено",
        `Изменено: ${changes.join(", ")}`
      );
    }

    const fullEvent = await prisma.companyEvent.findUnique({
      where: { id: event.id },
      include: eventInclude,
    });

    return NextResponse.json(fullEvent);
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Ошибка валидации", details: error },
        { status: 400 }
      );
    }
    console.error("PATCH /api/events/[id] error:", error);
    return NextResponse.json(
      { error: "Не удалось обновить событие" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    const existing = await prisma.companyEvent.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Событие не найдено" }, { status: 404 });
    }

    await prisma.companyEvent.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/events/[id] error:", error);
    return NextResponse.json(
      { error: "Не удалось удалить событие" },
      { status: 500 }
    );
  }
}
