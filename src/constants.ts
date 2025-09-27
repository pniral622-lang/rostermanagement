import { Employee, Shift, ShiftStatus, NotificationType } from './types';

export const EMPLOYEES: Employee[] = [
  { id: 1, name: 'Alice Johnson', position: 'Senior Nurse', notificationPreference: NotificationType.EMAIL },
  { id: 2, name: 'Bob Williams', position: 'Junior Nurse', notificationPreference: NotificationType.SMS },
  { id: 3, name: 'Charlie Brown', position: 'Ward Clerk', notificationPreference: NotificationType.EMAIL },
  { id: 4, name: 'Diana Prince', position: 'Senior Nurse', notificationPreference: NotificationType.SMS },
  { id: 5, name: 'Ethan Hunt', position: 'Junior Nurse', notificationPreference: NotificationType.EMAIL },
];

// Get today's date and calculate dates for the current week
const today = new Date();
const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
const startDate = new Date(today);
startDate.setDate(today.getDate() - currentDay + (currentDay === 0 ? -6 : 1)); // Start from Monday

// Helper function to get date for a specific day of the week
const getDateForDay = (dayOffset: number) => {
  const date = new Date(startDate);
  date.setDate(startDate.getDate() + dayOffset);
  return date;
};

export const INITIAL_SHIFTS: Shift[] = [
  // Monday
  { id: 1, employeeId: 1, day: 'Monday', startTime: '07:00', endTime: '15:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(0) },
  { id: 2, employeeId: 2, day: 'Monday', startTime: '15:00', endTime: '23:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(0) },
  { id: 3, employeeId: null, day: 'Monday', startTime: '23:00', endTime: '07:00', status: ShiftStatus.AVAILABLE, date: getDateForDay(0) },
  // Tuesday
  { id: 4, employeeId: 4, day: 'Tuesday', startTime: '07:00', endTime: '15:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(1) },
  { id: 5, employeeId: 5, day: 'Tuesday', startTime: '15:00', endTime: '23:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(1) },
  { id: 6, employeeId: 1, day: 'Tuesday', startTime: '23:00', endTime: '07:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(1) },
  // Wednesday
  { id: 7, employeeId: 2, day: 'Wednesday', startTime: '07:00', endTime: '15:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(2) },
  { id: 8, employeeId: 3, day: 'Wednesday', startTime: '09:00', endTime: '17:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(2) },
  { id: 9, employeeId: 4, day: 'Wednesday', startTime: '15:00', endTime: '23:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(2) },
  // Thursday
  { id: 10, employeeId: 5, day: 'Thursday', startTime: '07:00', endTime: '15:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(3) },
  { id: 11, employeeId: 1, day: 'Thursday', startTime: '15:00', endTime: '23:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(3) },
  { id: 12, employeeId: null, day: 'Thursday', startTime: '23:00', endTime: '07:00', status: ShiftStatus.EMERGENCY, date: getDateForDay(3) },
  // Friday
  { id: 13, employeeId: 3, day: 'Friday', startTime: '09:00', endTime: '17:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(4) },
  { id: 14, employeeId: 4, day: 'Friday', startTime: '15:00', endTime: '23:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(4) },
  { id: 15, employeeId: 2, day: 'Friday', startTime: '23:00', endTime: '07:00', status: ShiftStatus.ASSIGNED, date: getDateForDay(4) },
];

export const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
