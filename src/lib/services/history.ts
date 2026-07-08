import { prisma } from "@/lib/prisma";

export async function addEventHistory(
  eventId: string,
  action: string,
  details?: string
) {
  return prisma.eventHistory.create({
    data: { eventId, action, details },
  });
}
