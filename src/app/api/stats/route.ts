import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  isBefore,
} from "date-fns";

export async function GET() {
  try {
    const now = new Date();
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

    const [
      todayCount,
      weekCount,
      overdueCount,
      photoshootCount,
      wbLaunchCount,
      ozonLaunchCount,
      productionCount,
    ] = await Promise.all([
      prisma.companyEvent.count({
        where: {
          startTime: { gte: todayStart, lte: todayEnd },
          status: { notIn: ["CANCELLED"] },
        },
      }),
      prisma.companyEvent.count({
        where: {
          startTime: { gte: weekStart, lte: weekEnd },
          status: { notIn: ["CANCELLED"] },
        },
      }),
      prisma.companyEvent.count({
        where: {
          endTime: { lt: now },
          status: { in: ["PLANNED", "IN_PROGRESS"] },
        },
      }),
      prisma.companyEvent.count({
        where: {
          type: "PHOTOSHOOT",
          startTime: { gte: weekStart, lte: weekEnd },
          status: { notIn: ["CANCELLED"] },
        },
      }),
      prisma.companyEvent.count({
        where: {
          type: { in: ["WB_CARDS_CREATION", "WB_DELIVERY", "NEW_MODEL_LAUNCH"] },
          startTime: { gte: weekStart, lte: weekEnd },
          status: { notIn: ["CANCELLED"] },
        },
      }),
      prisma.companyEvent.count({
        where: {
          type: { in: ["OZON_CARDS_CREATION", "OZON_DELIVERY"] },
          startTime: { gte: weekStart, lte: weekEnd },
          status: { notIn: ["CANCELLED"] },
        },
      }),
      prisma.companyEvent.count({
        where: {
          type: "PRODUCTION",
          startTime: { gte: weekStart, lte: weekEnd },
          status: { notIn: ["CANCELLED"] },
        },
      }),
    ]);

    const upcomingToday = await prisma.companyEvent.findMany({
      where: {
        startTime: { gte: todayStart, lte: todayEnd },
        status: { notIn: ["CANCELLED", "COMPLETED"] },
      },
      include: {
        responsible: true,
        collection: true,
      },
      orderBy: { startTime: "asc" },
      take: 5,
    });

    const overdueEvents = await prisma.companyEvent.findMany({
      where: {
        endTime: { lt: now },
        status: { in: ["PLANNED", "IN_PROGRESS"] },
      },
      include: { responsible: true },
      orderBy: { endTime: "asc" },
      take: 5,
    });

    return NextResponse.json({
      todayCount,
      weekCount,
      overdueCount,
      photoshootCount,
      wbLaunchCount,
      ozonLaunchCount,
      productionCount,
      upcomingToday,
      overdueEvents: overdueEvents.filter((e) => isBefore(e.endTime, now)),
    });
  } catch (error) {
    console.error("GET /api/stats error:", error);
    return NextResponse.json(
      { error: "Не удалось загрузить статистику" },
      { status: 500 }
    );
  }
}
