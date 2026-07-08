export type EventType =
  | "MEETING"
  | "PRODUCTION"
  | "DESIGN_APPROVAL"
  | "PHOTOSHOOT"
  | "VIDEO_SHOOT"
  | "PHOTO_PROCESSING"
  | "WB_CARDS_CREATION"
  | "OZON_CARDS_CREATION"
  | "WB_DELIVERY"
  | "OZON_DELIVERY"
  | "AD_LAUNCH"
  | "NEW_MODEL_LAUNCH"
  | "SALES_ANALYSIS";

export type Priority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
export type EventStatus =
  | "PLANNED"
  | "IN_PROGRESS"
  | "RESCHEDULED"
  | "COMPLETED"
  | "CANCELLED";

export interface Department {
  id: string;
  name: string;
  _count?: { employees: number };
}

export interface Employee {
  id: string;
  name: string;
  position: string;
  color: string;
  departmentId: string;
  department: Department;
}

export interface Collection {
  id: string;
  name: string;
  _count?: { events: number };
}

export interface EventParticipant {
  id: string;
  employeeId: string;
  employee: Employee;
}

export interface EventHistory {
  id: string;
  action: string;
  details: string | null;
  createdAt: string;
}

export interface CompanyEvent {
  id: string;
  title: string;
  description: string | null;
  type: EventType;
  priority: Priority;
  status: EventStatus;
  startTime: string;
  endTime: string;
  responsibleId: string;
  collectionId: string | null;
  responsible: Employee;
  collection: Collection | null;
  participants: EventParticipant[];
  history: EventHistory[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  todayCount: number;
  weekCount: number;
  overdueCount: number;
  photoshootCount: number;
  wbLaunchCount: number;
  ozonLaunchCount: number;
  productionCount: number;
  upcomingToday: CompanyEvent[];
  overdueEvents: CompanyEvent[];
}

export interface EventFilters {
  employeeId?: string;
  departmentId?: string;
  type?: EventType;
  collectionId?: string;
  status?: EventStatus;
  priority?: Priority;
  search?: string;
}

export type ViewMode = "calendar" | "timeline";
