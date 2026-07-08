import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createEventSchema, eventFiltersSchema } from "@/lib/validations/event";
import { checkParticipantConflicts } from "@/lib/services/conflicts";
import { addEventHistory } from "@/lib/services/history";
import type { Prisma } from "@/generated/prisma/client";

const eventInclude = {
  responsible: { include: { department: true } },
  collection: true,
  participants: { include: { employee: { include: { department: true } } } },
  history: { orderBy: { createdAt: "desc" as const } },
};

function buildWhereClause(
  filters: ReturnType<typeof eventFiltersSchema.parse>
): Prisma.CompanyEventWhereInput {
  const where: Prisma.CompanyEventWhereInput = {};

  if (filters.start || filters.end) {
    where.AND = [];
    if (filters.start) {
      where.AND.push({ endTime: { gte: filters.start } });
    }
    if (filters.end) {
      where.AND.push({ startTime: { lte: filters.end } });
    }
  }

  if (filters.type) where.type = filters.type;
  if (filters.status) where.status = filters.status;
  if (filters.priority) where.priority = filters.priority;
  if (filters.collectionId) where.collectionId = filters.collectionId;

  if (filters.employeeId) {
    where.participants = {
      some: { employeeId: filters.employeeId },
    };
  }

  if (filters.departmentId) {
    where.participants = {
      some: { employee: { departmentId: filters.departmentId } },
    };
  }

  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: "insensitive" } },
      { description: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  return where;
}

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(request.nextUrl.searchParams);
    const filters = eventFiltersSchema.parse(params);

    const events = await prisma.companyEvent.findMany({
      where: buildWhereClause(filters),
      include: eventInclude,
      orderBy: { startTime: "asc" },
    });

    return NextResponse.json(events);
  } catch (error) {
    console.error("GET /api/events error:", error);
    return NextResponse.json(
      { error: "Не удалось загрузить события" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createEventSchema.parse(body);

    const conflict = await checkParticipantConflicts({
      participantIds: data.participantIds,
      startTime: data.startTime,
      endTime: data.endTime,
    });

    if (conflict) {
      return NextResponse.json({ error: conflict }, { status: 409 });
    }

    const event = await prisma.companyEvent.create({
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
        participants: {
          create: data.participantIds.map((employeeId) => ({ employeeId })),
        },
      },
      include: eventInclude,
    });

    await addEventHistory(event.id, "Создано", `Событие «${event.title}» создано`);

    const fullEvent = await prisma.companyEvent.findUnique({
      where: { id: event.id },
      include: eventInclude,
    });

    return NextResponse.json(fullEvent, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Ошибка валидации", details: error },
        { status: 400 }
      );
    }
    console.error("POST /api/events error:", error);
    return NextResponse.json(
      { error: "Не удалось создать событие" },
      { status: 500 }
    );
  }
}
