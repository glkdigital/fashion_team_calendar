import {
  BarChart3,
  Camera,
  Clapperboard,
  Factory,
  Image,
  Megaphone,
  Package,
  Palette,
  Rocket,
  ShoppingBag,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { EventStatus, EventType, Priority } from "@/generated/prisma/client";

export const EVENT_TYPE_CONFIG: Record<
  EventType,
  { label: string; color: string; icon: LucideIcon }
> = {
  MEETING: { label: "Встреча", color: "#6366f1", icon: Users },
  PRODUCTION: { label: "Производство", color: "#f59e0b", icon: Factory },
  DESIGN_APPROVAL: { label: "Утверждение дизайна", color: "#ec4899", icon: Palette },
  PHOTOSHOOT: { label: "Фотосессия", color: "#8b5cf6", icon: Camera },
  VIDEO_SHOOT: { label: "Съёмка видео", color: "#a855f7", icon: Clapperboard },
  PHOTO_PROCESSING: { label: "Обработка фото", color: "#06b6d4", icon: Image },
  WB_CARDS_CREATION: { label: "Создание карточек WB", color: "#cb11ab", icon: ShoppingBag },
  OZON_CARDS_CREATION: { label: "Создание карточек Ozon", color: "#005bff", icon: ShoppingBag },
  WB_DELIVERY: { label: "Поставка WB", color: "#d946ef", icon: Package },
  OZON_DELIVERY: { label: "Поставка Ozon", color: "#3b82f6", icon: Package },
  AD_LAUNCH: { label: "Запуск рекламы", color: "#ef4444", icon: Megaphone },
  NEW_MODEL_LAUNCH: { label: "Запуск новой модели", color: "#10b981", icon: Rocket },
  SALES_ANALYSIS: { label: "Анализ продаж", color: "#64748b", icon: BarChart3 },
};

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; borderColor: string }
> = {
  CRITICAL: { label: "Критичный", color: "#ef4444", borderColor: "#dc2626" },
  HIGH: { label: "Высокий", color: "#f97316", borderColor: "#ea580c" },
  MEDIUM: { label: "Средний", color: "#3b82f6", borderColor: "#2563eb" },
  LOW: { label: "Низкий", color: "#94a3b8", borderColor: "#64748b" },
};

export const STATUS_CONFIG: Record<
  EventStatus,
  { label: string; opacity: number }
> = {
  PLANNED: { label: "Запланировано", opacity: 1 },
  IN_PROGRESS: { label: "В работе", opacity: 1 },
  RESCHEDULED: { label: "Перенесено", opacity: 0.85 },
  COMPLETED: { label: "Завершено", opacity: 0.5 },
  CANCELLED: { label: "Отменено", opacity: 0.35 },
};

export const TIMELINE_STAGES: {
  type: EventType;
  label: string;
  icon: LucideIcon;
}[] = [
  { type: "DESIGN_APPROVAL", label: "Эскиз / Утверждение", icon: Palette },
  { type: "PRODUCTION", label: "Производство", icon: Factory },
  { type: "PRODUCTION", label: "Контроль качества", icon: Sparkles },
  { type: "PHOTOSHOOT", label: "Фотосессия", icon: Camera },
  { type: "PHOTO_PROCESSING", label: "Обработка фото", icon: Image },
  { type: "WB_CARDS_CREATION", label: "Создание карточек", icon: ShoppingBag },
  { type: "WB_DELIVERY", label: "Публикация", icon: Package },
  { type: "AD_LAUNCH", label: "Запуск рекламы", icon: Megaphone },
];

export const EVENT_TYPES = Object.keys(EVENT_TYPE_CONFIG) as EventType[];
export const PRIORITIES = Object.keys(PRIORITY_CONFIG) as Priority[];
export const STATUSES = Object.keys(STATUS_CONFIG) as EventStatus[];
