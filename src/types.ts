import React from 'react';
export enum ShiftStatus {
  ASSIGNED = 'Assigned',
  AVAILABLE = 'Available',
  EMERGENCY = 'Emergency',
}

export enum NotificationType {
  EMAIL = 'email',
  SMS = 'sms',
}

export enum NotificationUrgency {
  ROUTINE = 'Routine',
  CRITICAL = 'Critical',
}

export enum HistoryStatus {
  PRESENT = 'Present',
  LATE = 'Late',
  ABSENT = 'Absent',
  EARLY_DEPARTURE = 'Early Departure',
  ON_TIME = 'On Time',
}

// Base interface for MongoDB documents
interface BaseDocument {
  _id: string | number;
  id: string | number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Employee extends BaseDocument {
  name: string;
  position: string;
  notificationPreference: NotificationType;
  email?: string;
  phone?: string;
}

// Union type for employeeId field - can be a simple ID or populated Employee object
export type EmployeeReference = number | string | Employee | null;

export interface Shift extends BaseDocument {
  employeeId: EmployeeReference;
  listedBy?: EmployeeReference;
  day: string;
  date?: string | Date;
  startTime: string;
  endTime: string;
  status: ShiftStatus;
}

export enum NotificationActionType {
  ASSIGNED = 'assigned',
  AVAILABLE = 'available',
  EMERGENCY = 'emergency',
  RELEASED = 'released',
  CLAIMED = 'claimed',
  OTHER = 'other',
}

export interface Notification extends BaseDocument {
  message: string;
  urgency: NotificationUrgency;
  type: NotificationType;
  timestamp: Date;
  read: boolean;
  recipientId?: number | string | Employee;
  recipientName?: string;
  // Shift-related fields
  shiftId?: number | string;
  shiftDay?: string;
  shiftTime?: string;
  notificationType?: NotificationActionType | string;
  // Email-specific fields
  subject?: string;
  sender?: string;
  detailedBody?: string;
  attachments?: string[];
}

export interface History extends BaseDocument {
  employeeId: EmployeeReference;
  shiftId: number | string;
  date: Date;
  checkInTime: Date;
  checkOutTime?: Date;
  status: HistoryStatus;
  hoursWorked: number;
  notes: string;
  verifiedBy?: EmployeeReference;
}

export interface HistorySummary {
  totalRecords: number;
  present: number;
  late: number;
  absent: number;
  earlyDeparture: number;
  onTime: number;
  totalHours: number;
  records: History[];
}
