import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  addDays,
  addHours,
  setHours,
  setMinutes,
  startOfWeek,
  subDays,
} from "date-fns";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
  connectionTimeoutMillis: 5_000,
  idleTimeoutMillis: 300_000,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  await prisma.eventHistory.deleteMany();
  await prisma.eventParticipant.deleteMany();
  await prisma.companyEvent.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.department.deleteMany();

  const departments = await Promise.all(
    [
      "Дизайн",
      "Закупки",
      "Производство",
      "Контент",
      "Маркетинг",
      "Wildberries",
      "Ozon",
      "Руководство",
    ].map((name) => prisma.department.create({ data: { name } }))
  );

  const deptMap = Object.fromEntries(departments.map((d) => [d.name, d.id]));

  const employeesData = [
    { name: "Анна Петрова", position: "Арт-директор", department: "Дизайн", color: "#ec4899" },
    { name: "Мария Соколова", position: "Дизайнер", department: "Дизайн", color: "#f472b6" },
    { name: "Елена Кузнецова", position: "Технолог", department: "Дизайн", color: "#db2777" },
    { name: "Ольга Морозова", position: "Менеджер закупок", department: "Закупки", color: "#f59e0b" },
    { name: "Ирина Волкова", position: "Закупщик", department: "Закупки", color: "#d97706" },
    { name: "Светлана Новикова", position: "Начальник производства", department: "Производство", color: "#ea580c" },
    { name: "Наталья Федорова", position: "Технолог производства", department: "Производство", color: "#c2410c" },
    { name: "Алина Белова", position: "Контент-менеджер", department: "Контент", color: "#8b5cf6" },
    { name: "Дарья Козлова", position: "Фотограф", department: "Контент", color: "#7c3aed" },
    { name: "Виктория Орлова", position: "Ретушёр", department: "Контент", color: "#6d28d9" },
    { name: "Юлия Смирнова", position: "Маркетолог", department: "Маркетинг", color: "#ef4444" },
    { name: "Екатерина Лебедева", position: "SMM-менеджер", department: "Маркетинг", color: "#dc2626" },
    { name: "Татьяна Павлова", position: "Менеджер WB", department: "Wildberries", color: "#cb11ab" },
    { name: "Анастасия Романова", position: "Менеджер Ozon", department: "Ozon", color: "#005bff" },
    { name: "Елена Васильева", position: "CEO", department: "Руководство", color: "#1e293b" },
    { name: "Ксения Михайлова", position: "Операционный директор", department: "Руководство", color: "#334155" },
  ];

  const employees = await Promise.all(
    employeesData.map((e) =>
      prisma.employee.create({
        data: {
          name: e.name,
          position: e.position,
          color: e.color,
          departmentId: deptMap[e.department],
        },
      })
    )
  );

  const emp = Object.fromEntries(employees.map((e) => [e.name, e]));

  const collections = await Promise.all(
    [
      "Summer 2026",
      "Autumn 2026",
      "Winter 2026",
      "Basic",
      "Premium",
      "Capsule",
    ].map((name) => prisma.collection.create({ data: { name } }))
  );

  const col = Object.fromEntries(collections.map((c) => [c.name, c]));

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });

  function makeTime(dayOffset: number, hour: number, minute = 0) {
    return setMinutes(setHours(addDays(weekStart, dayOffset), hour), minute);
  }

  const eventsData = [
    {
      title: "Утверждение эскизов Summer 2026",
      type: "DESIGN_APPROVAL" as const,
      priority: "HIGH" as const,
      status: "PLANNED" as const,
      start: makeTime(0, 10, 0),
      duration: 2,
      responsible: "Анна Петрова",
      participants: ["Анна Петрова", "Мария Соколова", "Елена Кузнецова"],
      collection: "Summer 2026",
    },
    {
      title: "Фотосессия Premium коллекции",
      type: "PHOTOSHOOT" as const,
      priority: "CRITICAL" as const,
      status: "IN_PROGRESS" as const,
      start: makeTime(1, 9, 0),
      duration: 4,
      responsible: "Дарья Козлова",
      participants: ["Дарья Козлова", "Алина Белова", "Виктория Орлова"],
      collection: "Premium",
    },
    {
      title: "Запуск производства Basic линейки",
      type: "PRODUCTION" as const,
      priority: "HIGH" as const,
      status: "PLANNED" as const,
      start: makeTime(1, 8, 0),
      duration: 8,
      responsible: "Светлана Новикова",
      participants: ["Светлана Новикова", "Наталья Федорова"],
      collection: "Basic",
    },
    {
      title: "Создание карточек WB — Autumn 2026",
      type: "WB_CARDS_CREATION" as const,
      priority: "HIGH" as const,
      status: "PLANNED" as const,
      start: makeTime(2, 11, 0),
      duration: 3,
      responsible: "Татьяна Павлова",
      participants: ["Татьяна Павлова", "Алина Белова", "Виктория Орлова"],
      collection: "Autumn 2026",
    },
    {
      title: "Создание карточек Ozon — Capsule",
      type: "OZON_CARDS_CREATION" as const,
      priority: "MEDIUM" as const,
      status: "PLANNED" as const,
      start: makeTime(2, 14, 0),
      duration: 3,
      responsible: "Анастасия Романова",
      participants: ["Анастасия Романова", "Алина Белова"],
      collection: "Capsule",
    },
    {
      title: "Поставка WB — Winter 2026",
      type: "WB_DELIVERY" as const,
      priority: "CRITICAL" as const,
      status: "PLANNED" as const,
      start: makeTime(3, 10, 0),
      duration: 2,
      responsible: "Татьяна Павлова",
      participants: ["Татьяна Павлова", "Ольга Морозова"],
      collection: "Winter 2026",
    },
    {
      title: "Запуск рекламы Premium",
      type: "AD_LAUNCH" as const,
      priority: "HIGH" as const,
      status: "PLANNED" as const,
      start: makeTime(3, 15, 0),
      duration: 1,
      responsible: "Юлия Смирнова",
      participants: ["Юлия Смирнова", "Екатерина Лебедева", "Татьяна Павлова"],
      collection: "Premium",
    },
    {
      title: "Встреча с поставщиком ткани",
      type: "MEETING" as const,
      priority: "MEDIUM" as const,
      status: "PLANNED" as const,
      start: makeTime(4, 11, 0),
      duration: 1,
      responsible: "Ольга Морозова",
      participants: ["Ольга Морозова", "Ирина Волкова", "Светлана Новикова"],
      collection: "Basic",
    },
    {
      title: "Обработка фото Summer 2026",
      type: "PHOTO_PROCESSING" as const,
      priority: "MEDIUM" as const,
      status: "PLANNED" as const,
      start: makeTime(2, 9, 0),
      duration: 4,
      responsible: "Виктория Орлова",
      participants: ["Виктория Орлова", "Алина Белова"],
      collection: "Summer 2026",
    },
    {
      title: "Запуск новой модели — Capsule",
      type: "NEW_MODEL_LAUNCH" as const,
      priority: "CRITICAL" as const,
      status: "PLANNED" as const,
      start: makeTime(4, 14, 0),
      duration: 2,
      responsible: "Елена Васильева",
      participants: ["Елена Васильева", "Ксения Михайлова", "Татьяна Павлова", "Анастасия Романова"],
      collection: "Capsule",
    },
    {
      title: "Анализ продаж Q2",
      type: "SALES_ANALYSIS" as const,
      priority: "MEDIUM" as const,
      status: "PLANNED" as const,
      start: makeTime(5, 10, 0),
      duration: 2,
      responsible: "Ксения Михайлова",
      participants: ["Ксения Михайлова", "Юлия Смирнова", "Татьяна Павлова", "Анастасия Романова"],
      collection: null,
    },
    {
      title: "Съёмка видео для WB",
      type: "VIDEO_SHOOT" as const,
      priority: "HIGH" as const,
      status: "PLANNED" as const,
      start: makeTime(5, 13, 0),
      duration: 3,
      responsible: "Дарья Козлова",
      participants: ["Дарья Козлова", "Алина Белова", "Екатерина Лебедева"],
      collection: "Premium",
    },
    {
      title: "Поставка Ozon — Autumn 2026",
      type: "OZON_DELIVERY" as const,
      priority: "HIGH" as const,
      status: "PLANNED" as const,
      start: makeTime(6, 11, 0),
      duration: 2,
      responsible: "Анастасия Романова",
      participants: ["Анастасия Романова", "Ольга Морозова"],
      collection: "Autumn 2026",
    },
    {
      title: "Еженедельная планёрка",
      type: "MEETING" as const,
      priority: "HIGH" as const,
      status: "COMPLETED" as const,
      start: subDays(makeTime(0, 10, 0), 7),
      duration: 1,
      responsible: "Елена Васильева",
      participants: ["Елена Васильева", "Ксения Михайлова", "Анна Петрова", "Светлана Новикова"],
      collection: null,
    },
    {
      title: "Просроченная задача — утверждение",
      type: "DESIGN_APPROVAL" as const,
      priority: "CRITICAL" as const,
      status: "IN_PROGRESS" as const,
      start: subDays(makeTime(0, 9, 0), 3),
      duration: 2,
      responsible: "Мария Соколова",
      participants: ["Мария Соколова", "Анна Петрова"],
      collection: "Winter 2026",
    },
  ];

  for (const event of eventsData) {
    const startTime = event.start;
    const endTime = addHours(startTime, event.duration);
    const responsible = emp[event.responsible];

    const created = await prisma.companyEvent.create({
      data: {
        title: event.title,
        type: event.type,
        priority: event.priority,
        status: event.status,
        startTime,
        endTime,
        responsibleId: responsible.id,
        collectionId: event.collection ? col[event.collection].id : null,
        description: `Операционное событие: ${event.title}`,
        participants: {
          create: event.participants.map((name) => ({
            employeeId: emp[name].id,
          })),
        },
      },
    });

    await prisma.eventHistory.create({
      data: {
        eventId: created.id,
        action: "Создано",
        details: `Событие «${event.title}» создано при seed`,
      },
    });
  }

  console.log("✅ Seed completed!");
  console.log(`   Departments: ${departments.length}`);
  console.log(`   Employees: ${employees.length}`);
  console.log(`   Collections: ${collections.length}`);
  console.log(`   Events: ${eventsData.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
