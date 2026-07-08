# Fashion Team Calendar

Внутренний операционный календарь fashion-команды. Управление встречами, фотосессиями, поставками WB/Ozon, производством и запусками моделей.

## Стек

- **Frontend:** Next.js 16 (App Router), TypeScript, TailwindCSS, shadcn/ui, TanStack Query, React Hook Form, Zod, FullCalendar
- **Backend:** Next.js API Routes
- **БД:** Supabase PostgreSQL + Prisma ORM 7

## Быстрый старт

### 1. Клонирование и установка

```bash
git clone <repository-url>
cd fashion_team_calendar
npm install
```

### 2. Настройка окружения

```bash
cp .env.example .env
```

Заполните `DATABASE_URL` строкой подключения к Supabase PostgreSQL:

```
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
```

### 3. База данных

```bash
# Применить схему
npm run db:push

# Заполнить тестовыми данными (8 отделов, 16 сотрудников, 6 коллекций, 15 событий)
npm run db:seed
```

### 4. Запуск

```bash
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000)

## Архитектура проекта

```
fashion_team_calendar/
├── prisma/
│   ├── schema.prisma      # Схема БД (Department, Employee, Collection, CompanyEvent, ...)
│   └── seed.ts            # Начальные данные
├── src/
│   ├── app/
│   │   ├── api/           # REST API endpoints
│   │   │   ├── events/    # GET, POST, PATCH, DELETE
│   │   │   ├── employees/
│   │   │   ├── departments/
│   │   │   ├── collections/
│   │   │   └── stats/     # Dashboard статистика
│   │   ├── layout.tsx     # Providers (Theme, Query, Toast)
│   │   └── page.tsx       # Главная страница
│   ├── components/
│   │   ├── calendar/      # FullCalendar (Drag & Drop, Resize)
│   │   ├── dashboard/     # Stats cards, main layout
│   │   ├── events/        # Форма создания, Drawer просмотра
│   │   ├── filters/       # Поиск и фильтрация
│   │   ├── layout/        # Header, Sidebar, Right Panel
│   │   ├── timeline/      # Fashion Timeline режим
│   │   ├── providers/     # Theme, Query providers
│   │   └── ui/            # shadcn/ui компоненты
│   ├── lib/
│   │   ├── api.ts         # Клиентские fetch-функции
│   │   ├── constants.ts   # Типы событий, приоритеты, статусы
│   │   ├── prisma.ts      # Prisma Client singleton
│   │   ├── services/      # Бизнес-логика (конфликты, история)
│   │   └── validations/   # Zod-схемы
│   ├── generated/prisma/  # Сгенерированный Prisma Client
│   └── types/             # TypeScript типы
└── .env.example
```

## API Endpoints

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/api/events` | Список событий (с фильтрами) |
| POST | `/api/events` | Создание события |
| PATCH | `/api/events/:id` | Обновление события |
| DELETE | `/api/events/:id` | Удаление события |
| GET | `/api/employees` | Список сотрудников |
| GET | `/api/departments` | Список отделов |
| GET | `/api/collections` | Список коллекций |
| GET | `/api/stats` | Статистика Dashboard |

### Фильтры событий (query params)

- `employeeId` — по сотруднику
- `departmentId` — по отделу
- `type` — по типу события
- `collectionId` — по коллекции
- `status` — по статусу
- `priority` — по приоритету
- `search` — текстовый поиск

## Инструкции

### Добавление сотрудников

Через Prisma Studio:

```bash
npm run db:studio
```

Или через SQL/Prisma:

```typescript
await prisma.employee.create({
  data: {
    name: "Имя Фамилия",
    position: "Должность",
    color: "#hex-color",
    departmentId: "<department-id>",
  },
});
```

### Добавление новых типов событий

1. Добавьте значение в enum `EventType` в `prisma/schema.prisma`
2. Добавьте конфигурацию в `src/lib/constants.ts` (`EVENT_TYPE_CONFIG`)
3. Добавьте значение в Zod-схему `src/lib/validations/event.ts`
4. Добавьте тип в `src/types/index.ts`
5. Выполните миграцию: `npm run db:push`

### Добавление новых коллекций

```bash
npm run db:studio
```

Или:

```typescript
await prisma.collection.create({ data: { name: "Spring 2027" } });
```

### Изменение структуры базы данных

1. Отредактируйте `prisma/schema.prisma`
2. Примените изменения: `npm run db:push` (dev) или `npm run db:migrate` (prod)
3. Перегенерируйте клиент: `npm run db:generate`

## Деплой на Vercel

1. Создайте проект на [Supabase](https://supabase.com) и получите `DATABASE_URL`
2. Подключите репозиторий к [Vercel](https://vercel.com)
3. Добавьте переменную окружения `DATABASE_URL` в настройках Vercel
4. После деплоя выполните seed:

```bash
DATABASE_URL="your-production-url" npm run db:push
DATABASE_URL="your-production-url" npm run db:seed
```

## Реализованные функции

- Dashboard со статистикой (сегодня, неделя, просрочено, WB, Ozon, производство)
- FullCalendar с режимами День/Неделя/Месяц
- Drag & Drop и Resize событий с автосохранением
- 13 типов событий с иконками и цветами
- 4 уровня приоритета, 5 статусов
- Создание/редактирование/удаление событий
- Серверная проверка конфликтов расписания участников
- Поиск и фильтрация (сотрудник, отдел, тип, коллекция, статус, приоритет)
- Fashion Timeline — жизненный цикл запуска модели
- История изменений событий
- Тёмная/светлая/системная тема
- Полная мобильная адаптация (320–1024px)
- Skeleton, Toast, Loading, Empty States
- 8 отделов, 16 сотрудников, 6 коллекций в seed

## Скрипты

```bash
npm run dev          # Dev-сервер
npm run build        # Production build
npm run lint         # ESLint
npm run db:generate  # Генерация Prisma Client
npm run db:push      # Применить схему к БД
npm run db:seed      # Заполнить данными
npm run db:studio    # Prisma Studio GUI
```
