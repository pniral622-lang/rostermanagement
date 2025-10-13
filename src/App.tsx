import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Employee, Shift, Notification, NotificationType, NotificationUrgency, ShiftStatus } from './types';
import { DAYS_OF_WEEK } from './constants';
import apiService from './apiService';
import History from './components/History';
import WeeklyRosterWithDates from './components/WeeklyRosterWithDates';
import LandingPage from './components/LandingPage';
import LoginModal from './components/LoginModal';

// --- Icon Components ---
const CalendarIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const SwapIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>;
const AlertIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
const BellIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>;
const SettingsIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const DownloadIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;
const UserIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clipRule="evenodd" /></svg>;
const UserPlusIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.5 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>;
const EmailIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
const SmsIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>;
const LogoutIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3H6.75A2.25 2.25 0 004.5 5.25v13.5A2.25 2.25 0 006.75 21h6.75a2.25 2.25 0 002.25-2.25V15" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H9m0 0l3 3m-3-3l3-3" />
  </svg>
);

// --- Roster Logo Component ---
const RosterLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Calendar base */}
    <rect x="6" y="8" width="36" height="32" rx="3" stroke="currentColor" strokeWidth="2" fill="none"/>
    
    {/* Calendar header */}
    <rect x="6" y="8" width="36" height="8" rx="3" fill="currentColor" fillOpacity="0.1"/>
    
    {/* Calendar rings */}
    <circle cx="15" cy="4" r="2" stroke="currentColor" strokeWidth="2" fill="none"/>
    <circle cx="33" cy="4" r="2" stroke="currentColor" strokeWidth="2" fill="none"/>
    
    {/* Calendar grid lines */}
    <line x1="14" y1="20" x2="34" y2="20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="14" y1="26" x2="34" y2="26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="14" y1="32" x2="34" y2="32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    
    {/* Schedule indicators */}
    <circle cx="17" cy="23" r="1.5" fill="#10B981"/>
    <circle cx="24" cy="23" r="1.5" fill="#F59E0B"/>
    <circle cx="31" cy="23" r="1.5" fill="#EF4444"/>
    
    <circle cx="20" cy="29" r="1.5" fill="#10B981"/>
    <circle cx="27" cy="29" r="1.5" fill="#10B981"/>
    
    <circle cx="17" cy="35" r="1.5" fill="#F59E0B"/>
    <circle cx="31" cy="35" r="1.5" fill="#10B981"/>
    
    {/* Clock overlay for time management */}
    <circle cx="35" cy="35" r="8" fill="currentColor" fillOpacity="0.9"/>
    <circle cx="35" cy="35" r="6" fill="none" stroke="white" strokeWidth="1"/>
    
    {/* Clock hands */}
    <line x1="35" y1="35" x2="35" y2="31" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="35" y1="35" x2="38" y2="35" stroke="white" strokeWidth="1" strokeLinecap="round"/>
    <circle cx="35" cy="35" r="1" fill="white"/>
  </svg>
);

// --- Data loading helper ---
const getDefaultNotifications = (): Notification[] => [
  { 
    _id: "const_notif_1",
    id: 1, 
    message: "Welcome to the Roster Management System! You can manage your shifts here.", 
    urgency: NotificationUrgency.ROUTINE, 
    type: NotificationType.EMAIL, 
    timestamp: new Date(Date.now() - 86400000), 
    read: false, 
    recipientId: 1,
    subject: "Welcome to Roster Management System",
    sender: "HR Department <hr@company.com>",
    detailedBody: `Dear Team Member,\n\nWelcome to the Roster Management System! We're excited to have you on board.\n\nThis system will help you:\n• View and manage your assigned shifts\n• Pick up available shifts from the marketplace\n• Receive important notifications about schedule changes\n• Update your notification preferences\n\nTo get started:\n1. Check your current shifts in the Dashboard\n2. Browse available shifts in the Marketplace\n3. Review the Weekly Roster for the complete schedule\n\nIf you have any questions, please don't hesitate to reach out to the HR department.\n\nBest regards,\nHR Team`
  }
];

// --- Helper Functions ---
const doShiftsConflict = (shiftA: Shift, shiftB: Shift): boolean => {
    if (shiftA.day !== shiftB.day) return false;
    
    const startA = parseInt(shiftA.startTime.replace(':', ''), 10);
    const endA = parseInt(shiftA.endTime.replace(':', ''), 10);
    const startB = parseInt(shiftB.startTime.replace(':', ''), 10);
    const endB = parseInt(shiftB.endTime.replace(':', ''), 10);

    // Enhanced logic to properly handle overnight shifts spanning midnight
    const isOvernightA = endA < startA;  // Shift A spans midnight (e.g., 23:00-07:00)
    const isOvernightB = endB < startB;  // Shift B spans midnight
    
    if (isOvernightA && isOvernightB) {
        // Both shifts span midnight - they conflict if they overlap in either time period
        // Check overlap in evening period (before midnight) or morning period (after midnight)
        return (startA <= startB || startA <= endB + 2400) || 
               (endA + 2400 >= startB || endA + 2400 >= endB + 2400);
    } else if (isOvernightA && !isOvernightB) {
        // Only shift A spans midnight - conflict if B overlaps with A's evening or morning period
        return (startB >= startA || startB <= endA) || (endB >= startA || endB <= endA);
    } else if (!isOvernightA && isOvernightB) {
        // Only shift B spans midnight - conflict if A overlaps with B's evening or morning period
        return (startA >= startB || startA <= endB) || (endA >= startB || endA <= endB);
    } else {
        // Neither shift spans midnight - use standard overlap logic
        return startA < endB && startB < endA;
    }
};

// --- Child Components ---

interface NotificationBellProps {
  notifications: Notification[];
  currentUser: Employee;
  onMarkAsRead: (notificationIds: number[]) => void;
}

const NotificationBell: React.FC<NotificationBellProps> = ({ notifications, currentUser, onMarkAsRead }) => {
    const [isOpen, setIsOpen] = useState(false);

    const userNotifications = useMemo(() => {
        return notifications.filter(n => {
            // Show notifications that are either:
            // 1. Critical (broadcast to everyone)
            // 2. Specifically for this user (has recipientId matching current user)
            // 3. General notifications with no recipientId for users who prefer this type
            if (n.urgency === NotificationUrgency.CRITICAL) return true;
            if (n.recipientId && n.recipientId === currentUser.id) return true;
            if (!n.recipientId && 
                ((n.type === NotificationType.EMAIL && currentUser.notificationPreference === NotificationType.EMAIL) ||
                 (n.type === NotificationType.SMS && currentUser.notificationPreference === NotificationType.SMS))) {
                return true;
            }
            
            return false;
        }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); // Explicit sorting by timestamp, newest first
    }, [notifications, currentUser]);
    
    const unreadUserNotifications = useMemo(() => userNotifications.filter(n => !n.read), [userNotifications]);

    const handleClear = () => {
        onMarkAsRead(unreadUserNotifications.map(n => n.id));
        setIsOpen(false);
    }

    return (
        <div className="relative">
            <button onClick={() => setIsOpen(!isOpen)} className="relative text-amber-500 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300">
                <BellIcon className="w-6 h-6" />
                {unreadUserNotifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">{unreadUserNotifications.length}</span>
                )}
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-lg shadow-xl z-20">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-700">
                        <h3 className="font-semibold text-slate-800 dark:text-slate-200">Notifications</h3>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                        {userNotifications.length === 0 ? (
                            <p className="p-4 text-slate-500 text-sm">No new notifications.</p>
                        ) : (
                            userNotifications.map(n => {
                                // Handle different types of recipientId (could be object or ID)
                                const recipientId = typeof n.recipientId === 'object' && n.recipientId !== null 
                                    ? n.recipientId.id || n.recipientId._id 
                                    : n.recipientId;
                                    
                                return (
                                    <div key={n.id} className={`p-3 border-b border-slate-200 dark:border-slate-700 ${n.read ? 'opacity-60' : ''}`}>
                                        <div className="flex items-start">
                                            <div className={`mr-3 mt-1 w-2 h-2 rounded-full ${n.urgency === NotificationUrgency.CRITICAL ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                                            <div>
                                                <p className="text-sm text-slate-700 dark:text-slate-300">{n.message}</p>
                                                <p className="text-xs text-slate-400">{new Date(n.timestamp).toLocaleString()}</p>
                                                <p className={`text-xs font-semibold ${n.type === NotificationType.SMS ? 'text-green-500' : 'text-purple-500'}`}>
                                                    (Via {n.type.toUpperCase()})
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                    {unreadUserNotifications.length > 0 ? (
                      <div className="p-2">
                          <button 
                              onClick={handleClear} 
                              className="w-full text-center text-sm text-blue-500 hover:text-blue-700 hover:underline transition-colors"
                          >
                              Mark All as Read ({unreadUserNotifications.length})
                          </button>
                      </div>
                    ) : (
                      <div className="p-2">
                          <button 
                              disabled 
                              className="w-full text-center text-sm text-gray-400 cursor-not-allowed"
                          >
                              Mark All as Read
                          </button>
                      </div>
                    )}
                </div>
            )}
        </div>
    );
};


 

interface ShiftCardProps {
  shift: Shift;
  onAction: (shiftId: number) => void;
  actionLabel: string;
  employee?: Employee | null;
  disabled?: boolean;
  occurrenceDate?: Date; // explicit date to display for recurring shifts
}

const ShiftCard: React.FC<ShiftCardProps> = ({ shift, onAction, actionLabel, employee, disabled, occurrenceDate }) => {
    const getStatusColor = () => {
        switch (shift.status) {
            case ShiftStatus.AVAILABLE: return "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200";
            case ShiftStatus.EMERGENCY: return "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 animate-pulse";
            default: return "bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200";
        }
    };

    const getNextDateForDay = (dayName: string): Date => {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const today = new Date();
        const currentDayIndex = today.getDay();
        const targetDayIndex = days.indexOf(dayName);
        let daysToAdd = targetDayIndex - currentDayIndex;

        if (daysToAdd <= 0) {
            daysToAdd += 7;
        }

        const result = new Date(today);
        result.setDate(today.getDate() + daysToAdd);
        return result;
    };

    const displayDate = shift.date || occurrenceDate || getNextDateForDay(shift.day);

    return (
        <div className={`p-4 bg-white dark:bg-slate-800 rounded-lg shadow-md flex flex-col justify-between ${disabled ? 'opacity-50' : ''}`}>
            <div>
                <div className="flex justify-between items-center mb-2">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor()}`}>{shift.status}</span>
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300 block">
                      {shift.day} - {new Date(displayDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                </div>
                <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{shift.startTime} - {shift.endTime}</p>
                {employee && shift.status === ShiftStatus.AVAILABLE && (
                    <div className="flex items-center mt-3">
                        <UserIcon className="w-8 h-8 text-slate-400 mr-2" />
                        <div>
                            <p className="text-xs text-slate-500 mb-0.5">Listed by:</p>
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{employee.name}</p>
                            <p className="text-xs text-slate-500">{employee.position}</p>
                        </div>
                    </div>
                )}
                {employee && shift.status !== ShiftStatus.AVAILABLE && (
                    <div className="flex items-center mt-3">
                        <UserIcon className="w-8 h-8 text-slate-400 mr-2" />
                        <div>
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{employee.name}</p>
                            <p className="text-xs text-slate-500">{employee.position}</p>
                        </div>
                    </div>
                )}
            </div>
            <button
                onClick={() => !disabled && onAction(shift.id)}
                disabled={disabled}
                className={`mt-4 w-full px-4 py-2 rounded-md font-semibold text-white transition-colors ${disabled ? 'bg-slate-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
            >
                {actionLabel}
            </button>
        </div>
    );
};

// --- Main Views ---
const MyShifts = ({ shifts: myShiftsInput, currentUser, onListShift, extractEmployeeId }: { shifts: Shift[], currentUser: Employee, onListShift: (shiftId: number) => void, extractEmployeeId: (employeeRef: any) => string | number | null }) => {
  const myShifts = useMemo(() => {
    // Build a 7-day window starting today (local)
    const windowStart = new Date();
    windowStart.setHours(0, 0, 0, 0);
    const windowEnd = new Date(windowStart);
    windowEnd.setDate(windowStart.getDate() + 6); // inclusive: today + 6 days
    windowEnd.setHours(23, 59, 59, 999);

    console.log('DEBUG - MyShifts (next 7 days):');
    console.log('- User:', currentUser.name, '(ID:', currentUser.id, ')');
    console.log('- Window:', windowStart.toDateString(), 'to', windowEnd.toDateString());

    // Helper: next occurrence of a day-of-week from a base date (including base)
    const nextOccurrence = (base: Date, dayName: string) => {
      const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
      const targetIdx = days.indexOf(String(dayName));
      const d = new Date(base);
      d.setHours(0,0,0,0);
      if (targetIdx < 0) return null;
      const diff = (targetIdx - d.getDay() + 7) % 7;
      d.setDate(d.getDate() + diff);
      return d;
    };

    // Overrides within the 7-day window for this user
    const overrideKeys = new Set(
      myShiftsInput
        .filter(s => s.date && (s.status === ShiftStatus.AVAILABLE || s.status === ShiftStatus.EMERGENCY) && (extractEmployeeId(s.listedBy) === currentUser.id))
        .filter(s => {
          const sd = new Date(s.date as any);
          sd.setHours(0,0,0,0);
          return sd >= windowStart && sd <= windowEnd;
        })
        .map(s => {
          const sd = new Date(s.date as any);
          const key = `${sd.getFullYear()}-${sd.getMonth()}-${sd.getDate()}|${s.startTime}|${s.endTime}`;
          return key;
        })
    );

    const filtered = myShiftsInput.filter(s => {
      const employeeId = extractEmployeeId(s.employeeId);
      const isAssignedToUser = employeeId === currentUser.id && s.status === ShiftStatus.ASSIGNED;
      const isListedByUser = (s.status === ShiftStatus.AVAILABLE || s.status === ShiftStatus.EMERGENCY) && (extractEmployeeId(s.listedBy) === currentUser.id);

      if (!isAssignedToUser && !isListedByUser) return false;

      // Check 7-day window
      let inWindow = false;
      let occ: Date | null = null;
      if (s.date) {
        const sd = new Date(s.date);
        sd.setHours(0,0,0,0);
        inWindow = sd >= windowStart && sd <= windowEnd;
        occ = sd;
      } else {
        occ = nextOccurrence(windowStart, s.day as any);
        inWindow = !!occ && occ <= windowEnd;
      }
      if (!inWindow) return false;

      // For assigned recurring shifts, suppress if a dated listing exists for this occurrence this week
      if (!s.date && isAssignedToUser && occ) {
        const key = `${occ.getFullYear()}-${occ.getMonth()}-${occ.getDate()}|${s.startTime}|${s.endTime}`;
        if (overrideKeys.has(key)) return false;
      }

      return true;
    });

    // Sort by actual occurrence date/time
    const sortKey = (s: Shift) => {
      if (s.date) {
        const d = new Date(s.date);
        d.setHours(0,0,0,0);
        return d.getTime();
      }
      const occ = nextOccurrence(windowStart, s.day as any);
      return occ ? occ.getTime() : Number.MAX_SAFE_INTEGER;
    };

    return filtered.sort((a, b) => {
      const ak = sortKey(a);
      const bk = sortKey(b);
      if (ak !== bk) return ak - bk;
      return a.startTime.localeCompare(b.startTime);
    });
  }, [myShiftsInput, currentUser.id, extractEmployeeId]);
  
  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">My Shifts</h2>
      {myShifts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myShifts.map(shift => {
            const isAssigned = shift.status === ShiftStatus.ASSIGNED;
            const label = isAssigned ? 'List on Marketplace' : (shift.status === ShiftStatus.EMERGENCY ? 'Emergency' : 'Listed');
            const disabled = !isAssigned;
            // Compute occurrence date for display consistency within next-7-days window
            const windowStart = new Date(); windowStart.setHours(0,0,0,0);
            const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
            const idx = days.indexOf(String(shift.day));
            const occ = shift.date ? new Date(shift.date) : (() => { const d = new Date(windowStart); d.setDate(windowStart.getDate() + ((idx - d.getDay() + 7) % 7)); return d; })();
            return (
              <ShiftCard
                key={shift.id}
                shift={shift}
                onAction={onListShift}
                actionLabel={label}
                employee={currentUser}
                disabled={disabled}
                occurrenceDate={occ}
              />
            );
          })}
        </div>
      ) : (
        <p className="text-slate-500">No shifts assigned for this week.</p>
      )}
    </div>
  );
};

const ShiftMarketplace = ({ shifts, currentUser, onClaimShift, extractEmployee }: { shifts: Shift[], currentUser: Employee, onClaimShift: (shiftId: number) => void, extractEmployee: (employeeRef: any) => Employee | null }) => {
    const availableShifts = shifts.filter(s => s.status === ShiftStatus.AVAILABLE || s.status === ShiftStatus.EMERGENCY);
    return (
        <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Shift Marketplace</h2>
            {availableShifts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {availableShifts.map(shift => {
                        // Use listedBy instead of employeeId to show who listed the shift
                        const listedByEmployee = extractEmployee(shift.listedBy);
                        return (
                            <ShiftCard
                                key={shift.id}
                                shift={shift}
                                onAction={onClaimShift}
                                actionLabel="Claim Shift"
                                employee={listedByEmployee}
                                disabled={listedByEmployee?.id === currentUser.id}
                            />
                        );
                    })}
                </div>
            ) : (
                <p className="text-slate-500">No shifts are currently available on the marketplace.</p>
            )}
        </div>
    );
};

const EmergencyBoard = ({ shifts, onClaimShift }: { shifts: Shift[], onClaimShift: (shiftId: number) => void }) => {
    // Show only next-7-days emergencies
    const windowStart = new Date(); windowStart.setHours(0,0,0,0);
    const windowEnd = new Date(windowStart); windowEnd.setDate(windowStart.getDate() + 6); windowEnd.setHours(23,59,59,999);
    const inWindow = (s: Shift) => {
        if (s.date) {
            const d = new Date(s.date); d.setHours(0,0,0,0);
            return d >= windowStart && d <= windowEnd;
        }
        // For recurring, include only if next occurrence is within window
        const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
        const idx = days.indexOf(String(s.day));
        const occ = new Date(windowStart); occ.setDate(windowStart.getDate() + ((idx - occ.getDay() + 7) % 7)); occ.setHours(0,0,0,0);
        return occ <= windowEnd;
    };
    const emergencyShifts = shifts.filter(s => s.status === ShiftStatus.EMERGENCY && inWindow(s));
    return (
        <div>
            <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-4 flex items-center">
                <AlertIcon className="w-6 h-6 mr-2" /> Emergency Shifts
            </h2>
             {emergencyShifts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {emergencyShifts.map(shift => (
                        <ShiftCard
                            key={shift.id}
                            shift={shift}
                            onAction={onClaimShift}
                            actionLabel="Accept Emergency Shift"
                        />
                    ))}
                </div>
            ) : (
                 <p className="text-slate-500">No emergency shifts in the next 7 days.</p>
            )}
        </div>
    );
};


const WeeklyRoster = ({ shifts, onExportPDF, extractEmployee }: { shifts: Shift[], onExportPDF: () => void, extractEmployee: (employeeRef: any) => Employee | null }) => {
    const shiftsByDay = DAYS_OF_WEEK.map(day => ({
        day,
        shifts: shifts.filter(s => s.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime)),
    }));

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Weekly Roster</h2>
                <button onClick={onExportPDF} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                    <DownloadIcon className="w-5 h-5 mr-2" />
                    Export as PDF
                </button>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px] text-left">
                        <thead className="border-b border-slate-200 dark:border-slate-700">
                            <tr>
                                {DAYS_OF_WEEK.map(day => (
                                    <th key={day} className="p-3 text-sm font-semibold text-slate-600 dark:text-slate-300">{day}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="align-top">
                                {shiftsByDay.map(({ day, shifts }) => (
                                    <td key={day} className="p-2 border-r border-slate-200 dark:border-slate-700 last:border-r-0">
                                        <div className="space-y-2">
                                        {shifts.map(shift => {
                                            const employee = extractEmployee(shift.employeeId);
                                            const statusColor = {
                                                [ShiftStatus.ASSIGNED]: 'border-indigo-500',
                                                [ShiftStatus.AVAILABLE]: 'border-green-500',
                                                [ShiftStatus.EMERGENCY]: 'border-red-500 animate-pulse',
                                            }[shift.status];
                                            return (
                                                <div key={shift.id} className={`p-2 rounded-md bg-slate-50 dark:bg-slate-700 border-l-4 ${statusColor}`}>
                                                    <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">{shift.startTime} - {shift.endTime}</p>
                                                    {employee ? (
                                                        <div className="flex items-center mt-1">
                                                            <UserIcon className="w-5 h-5 text-slate-400 mr-1.5" />
                                                            <p className="text-xs text-slate-600 dark:text-slate-300">{employee.name}</p>
                                                        </div>
                                                    ) : (
                                                        <p className="text-xs text-slate-500">{shift.status}</p>
                                                    )}
                                                </div>
                                            );
                                        })}
                                        </div>
                                    </td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const Settings = ({
  currentUser,
  onPreferenceChange,
  onResetData,
  isAdmin,
  onChangePassword
}: {
  currentUser: Employee,
  onPreferenceChange: (pref: NotificationType) => void,
  onResetData: () => void,
  isAdmin: boolean,
  onChangePassword?: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; message: string }> | { success: boolean; message: string }
}) => {
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const resetPasswordForm = () => {
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setConfirmPasswordInput('');
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handlePasswordSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!onChangePassword) {
      setPasswordStatus({ type: 'error', message: 'Password updates are unavailable at this time.' });
      return;
    }

    const trimmedNew = newPasswordInput.trim();
    if (trimmedNew.length < 6) {
      setPasswordStatus({ type: 'error', message: 'New password must be at least 6 characters long.' });
      return;
    }

    if (trimmedNew !== confirmPasswordInput.trim()) {
      setPasswordStatus({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }

    const result = await Promise.resolve(onChangePassword(currentPasswordInput, newPasswordInput));
    setPasswordStatus({ type: result.success ? 'success' : 'error', message: result.message });
    if (result.success) {
      resetPasswordForm();
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">Settings</h2>

      {!isAdmin && (
        <div className="space-y-6 max-w-2xl">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">Notification Preferences</h3>
            <p className="text-sm text-slate-500 mb-4">Choose your preferred channel for routine notifications. Critical alerts are always sent via SMS.</p>
            <div className="flex space-x-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="notification"
                  value={NotificationType.EMAIL}
                  checked={currentUser.notificationPreference === NotificationType.EMAIL}
                  onChange={() => onPreferenceChange(NotificationType.EMAIL)}
                  className="form-radio h-4 w-4 text-indigo-600"
                />
                <span className="text-slate-700 dark:text-slate-300">Email</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="notification"
                  value={NotificationType.SMS}
                  checked={currentUser.notificationPreference === NotificationType.SMS}
                  onChange={() => onPreferenceChange(NotificationType.SMS)}
                  className="form-radio h-4 w-4 text-indigo-600"
                />
                <span className="text-slate-700 dark:text-slate-300">SMS</span>
              </label>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-3">Account Information</h3>
            <div className="text-sm text-slate-600 dark:text-slate-300 space-y-1">
              <p><span className="font-semibold">Name:</span> {currentUser.name}</p>
              <p><span className="font-semibold">Employee ID:</span> {currentUser.id}</p>
              <p><span className="font-semibold">Role:</span> {currentUser.position}</p>
              {currentUser.email && <p><span className="font-semibold">Email:</span> {currentUser.email}</p>}
              <p><span className="font-semibold">Notification Preference:</span> {currentUser.notificationPreference.toUpperCase()}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-3">Change Password</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Tip: Default passwords follow the format <code>pass@EmployeeID</code>.</p>
            <form className="space-y-4" onSubmit={handlePasswordSubmit}>
              <div>
                <label htmlFor="settings-current-password" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Current Password</label>
                <div className="relative">
                  <input
                    id="settings-current-password"
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPasswordInput}
                    onChange={(e) => setCurrentPasswordInput(e.target.value)}
                    className="w-full px-3 py-2 pr-16 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter current password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(prev => !prev)}
                    className="absolute inset-y-0 right-0 px-3 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300 dark:hover:text-indigo-100"
                  >
                    {showCurrentPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="settings-new-password" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">New Password</label>
                <div className="relative">
                  <input
                    id="settings-new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    className="w-full px-3 py-2 pr-16 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter new password"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(prev => !prev)}
                    className="absolute inset-y-0 right-0 px-3 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300 dark:hover:text-indigo-100"
                  >
                    {showNewPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="settings-confirm-password" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Confirm Password</label>
                <div className="relative">
                  <input
                    id="settings-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    className="w-full px-3 py-2 pr-16 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Re-enter new password"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(prev => !prev)}
                    className="absolute inset-y-0 right-0 px-3 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300 dark:hover:text-indigo-100"
                  >
                    {showConfirmPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              {passwordStatus && (
                <p className={`text-xs ${passwordStatus.type === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {passwordStatus.message}
                </p>
              )}
              <div className="flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={resetPasswordForm}
                  className="px-3 py-1.5 text-sm rounded-md border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  Clear
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-sm rounded-md bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAdmin && (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 max-w-md">
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">Data Management</h3>
          <p className="text-sm text-slate-500 mb-4">Manage your application data and reset to defaults if needed.</p>
          <div className="space-y-3">
            <div className="text-sm text-slate-600 dark:text-slate-400">
              <p className="mb-2"><strong>Data Persistence:</strong> Your data is automatically saved to browser storage.</p>
              <p className="mb-2"><strong>Backup:</strong> All users, shifts, and notifications are preserved between sessions.</p>
              <p><strong>Reset:</strong> Use the button below to restore original sample data.</p>
            </div>
            <button
              onClick={onResetData}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
            >
              Reset All Data to Defaults
            </button>
            <p className="text-xs text-slate-500 italic">
              This will permanently delete all added users, custom shifts, and notifications.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

const AddUser = ({ onAddUser }: { onAddUser: (employeeId: number, name: string, position: string, password: string, preference: NotificationType) => void }) => {
    const [employeeId, setEmployeeId] = useState<string>('');
    const [name, setName] = useState('');
    const [position, setPosition] = useState('');
    const [password, setPassword] = useState('');
    const [preference, setPreference] = useState<NotificationType>(NotificationType.EMAIL);

    // Auto-generate default password based on Employee ID: pass@[employeeID]
    useEffect(() => {
        const id = (employeeId || '').trim();
        if (id) {
            if (!password || password.startsWith('pass@')) {
                setPassword(`pass@${id}`);
            }
        }
    }, [employeeId]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const idNum = Number(employeeId);
        if (!employeeId.trim() || Number.isNaN(idNum)) return;
        if (name.trim() && position.trim()) {
            const finalPassword = (password && password.trim()) ? password.trim() : `pass@${idNum}`;
            onAddUser(idNum, name.trim(), position.trim(), finalPassword, preference);
            setEmployeeId('');
            setName('');
            setPosition('');
            setPassword('');
            setPreference(NotificationType.EMAIL);
        }
    };
    
    return (
        <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">Add New User</h2>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 max-w-md">
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="employeeId" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Employee ID</label>
                            <input
                                type="number"
                                id="employeeId"
                                value={employeeId}
                                onChange={(e) => setEmployeeId(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm shadow-sm placeholder-slate-400 text-slate-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                required
                                min={1}
                            />
                        </div>
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                            <input
                                type="text"
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm shadow-sm placeholder-slate-400 text-slate-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="position" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Position</label>
                            <input
                                type="text"
                                id="position"
                                value={position}
                                onChange={(e) => setPosition(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm shadow-sm placeholder-slate-400 text-slate-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm shadow-sm placeholder-slate-400 text-slate-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                required
                                minLength={6}
                            />
                        </div>
                        <div>
                             <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Notification Preference</h3>
                             <div className="flex space-x-4">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="radio" name="preference" value={NotificationType.EMAIL} checked={preference === NotificationType.EMAIL} onChange={() => setPreference(NotificationType.EMAIL)} className="form-radio h-4 w-4 text-indigo-600" />
                                    <span className="text-slate-700 dark:text-slate-300">Email</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="radio" name="preference" value={NotificationType.SMS} checked={preference === NotificationType.SMS} onChange={() => setPreference(NotificationType.SMS)} className="form-radio h-4 w-4 text-indigo-600" />
                                    <span className="text-slate-700 dark:text-slate-300">SMS</span>
                                </label>
                            </div>
                        </div>
                    </div>
                    <div className="mt-6">
                        <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                            Add User
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- Email Modal Component ---
interface EmailModalProps {
  notification: Notification;
  isOpen: boolean;
  onClose: () => void;
  onMarkAsRead: (notificationId: number) => void;
}

const EmailModal: React.FC<EmailModalProps> = ({ notification, isOpen, onClose, onMarkAsRead }) => {
    if (!isOpen) return null;

    const handleMarkAsRead = () => {
        if (!notification.read) {
            onMarkAsRead(notification.id);
        }
        onClose(); // Close the modal after marking as read
    };

    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={handleOverlayClick}
        >
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                {/* Email Header */}
                <div className="bg-purple-50 dark:bg-purple-900/20 px-6 py-4 border-b border-purple-200 dark:border-purple-700">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                            <EmailIcon className="w-6 h-6 text-purple-600 mr-3" />
                            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                                {notification.subject || 'Email Message'}
                            </h2>
                            {notification.urgency === NotificationUrgency.CRITICAL && (
                                <span className="ml-3 inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                                    🚨 Critical
                                </span>
                            )}
                            {!notification.read && (
                                <span className="ml-2 inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                    New
                                </span>
                            )}
                        </div>
                        <button 
                            onClick={onClose}
                            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                        <div className="flex items-center">
                            <span className="font-medium text-slate-600 dark:text-slate-400 w-16">From:</span>
                            <span className="text-slate-800 dark:text-slate-200">{notification.sender || 'System'}</span>
                        </div>
                        <div className="flex items-center">
                            <span className="font-medium text-slate-600 dark:text-slate-400 w-16">To:</span>
                            <span className="text-slate-800 dark:text-slate-200">
                                {notification.recipientName || 
                                (typeof notification.recipientId === 'object' && notification.recipientId !== null && 'name' in notification.recipientId 
                                    ? notification.recipientId.name 
                                    : String(notification.recipientId || 'All Users'))}
                            </span>
                        </div>
                        <div className="flex items-center">
                            <span className="font-medium text-slate-600 dark:text-slate-400 w-16">Date:</span>
                            <span className="text-slate-800 dark:text-slate-200">{new Date(notification.timestamp).toLocaleString()}</span>
                        </div>
                        {notification.attachments && notification.attachments.length > 0 && (
                            <div className="flex items-start">
                                <span className="font-medium text-slate-600 dark:text-slate-400 w-16">Attachments:</span>
                                <div className="flex flex-wrap gap-2">
                                    {notification.attachments.map((attachment, index) => (
                                        <span 
                                            key={index}
                                            className="inline-flex items-center px-2 py-1 rounded bg-slate-100 dark:bg-slate-700 text-xs text-slate-700 dark:text-slate-300"
                                        >
                                            📄 {attachment}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Email Body */}
                <div className="flex-1 overflow-y-auto p-6">
                    {/* Display shift details if present */}
                    {notification.shiftDay && notification.shiftTime && (
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-6 border-l-4 border-blue-400">
                            <h4 className="font-semibold text-blue-700 dark:text-blue-300 mb-2">Shift Details</h4>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <div>
                                    <span className="font-medium text-slate-600 dark:text-slate-400">Day:</span>
                                    <span className="ml-2 text-slate-800 dark:text-slate-200">{notification.shiftDay}</span>
                                </div>
                                <div>
                                    <span className="font-medium text-slate-600 dark:text-slate-400">Time:</span>
                                    <span className="ml-2 text-slate-800 dark:text-slate-200">{notification.shiftTime}</span>
                                </div>
                                {notification.notificationType && (
                                    <div className="col-span-2">
                                        <span className="font-medium text-slate-600 dark:text-slate-400">Notification Type:</span>
                                        <span className="ml-2 text-slate-800 dark:text-slate-200 capitalize">
                                            {notification.notificationType}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    <div className="prose prose-slate dark:prose-invert max-w-none">
                        <div className="text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                            {notification.detailedBody || notification.message}
                        </div>
                    </div>
                </div>

                {/* Email Actions */}
                <div className="bg-slate-50 dark:bg-slate-900/50 px-6 py-4 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex items-center justify-end">
                        <div className="flex space-x-3">
                            {!notification.read && (
                                <button 
                                    onClick={handleMarkAsRead}
                                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
                                >
                                    Mark as Read
                                </button>
                            )}
                            <button 
                                onClick={onClose}
                                className="px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 transition-colors text-sm font-medium"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const EmailMessages = ({ notifications, currentUser, onMarkAsRead }: { notifications: Notification[], currentUser: Employee, onMarkAsRead: (notificationIds: number[]) => void }) => {
    const [selectedEmail, setSelectedEmail] = useState<Notification | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const emailNotifications = useMemo(() => {
        return notifications.filter(n => {
            // Check if recipientId matches current user or is null/undefined (broadcast)
            const recipientId = typeof n.recipientId === 'object' && n.recipientId !== null 
                ? n.recipientId.id || n.recipientId._id 
                : n.recipientId;
                
            return n.type === NotificationType.EMAIL &&
                (recipientId === null || recipientId === undefined || recipientId === currentUser.id);
        }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); // Explicit sorting by timestamp, newest first
    }, [notifications, currentUser]);
    
    const unreadEmailNotifications = useMemo(() => emailNotifications.filter(n => !n.read), [emailNotifications]);

    const handleMarkAllAsRead = () => {
        onMarkAsRead(unreadEmailNotifications.map(n => n.id));
    };

    const handleEmailClick = (notification: Notification) => {
        setSelectedEmail(notification);
        setIsModalOpen(true);
        // Mark as read after opening to avoid race with re-fetch/render
        if (!notification.read) {
            setTimeout(() => onMarkAsRead([notification.id as number]), 0);
        }
    };

    const handleMarkSingleAsRead = (notificationId: number) => {
        onMarkAsRead([notificationId]);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedEmail(null);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
                    <EmailIcon className="w-6 h-6 mr-2 text-purple-600" />
                    Email Messages
                </h2>
                {unreadEmailNotifications.length > 0 ? (
                    <button 
                        onClick={handleMarkAllAsRead}
                        className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors text-sm font-medium"
                    >
                        Mark All Read ({unreadEmailNotifications.length})
                    </button>
                ) : (
                    <button 
                        disabled
                        className="px-4 py-2 bg-gray-400 text-gray-200 rounded-md cursor-not-allowed text-sm font-medium"
                    >
                        Mark All Read
                    </button>
                )}
            </div>
            
            <div className="space-y-4">
                {emailNotifications.length === 0 ? (
                    <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-8 text-center">
                        <EmailIcon className="w-16 h-16 mx-auto text-slate-400 mb-4" />
                        <p className="text-slate-500 text-lg">No email messages yet.</p>
                        <p className="text-slate-400 text-sm mt-2">Email notifications will appear here when you receive them.</p>
                    </div>
                ) : (
                    emailNotifications.map(notification => (
                        <div 
                            key={notification.id} 
                            onClick={() => handleEmailClick(notification)}
                            className={`bg-white dark:bg-slate-800 rounded-lg shadow p-6 border-l-4 cursor-pointer hover:shadow-lg transition-all duration-200 ${
                                notification.read 
                                    ? 'border-slate-300 dark:border-slate-600 opacity-75 hover:opacity-90' 
                                    : 'border-purple-500 dark:border-purple-400 hover:border-purple-600 dark:hover:border-purple-300'
                            }`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center mb-2">
                                        <EmailIcon className="w-5 h-5 text-purple-600 mr-2" />
                                        <span className="text-sm font-medium text-purple-600 dark:text-purple-400">Email Message</span>
                                        
                                        {/* Display notification type badges */}
                                        {notification.notificationType === 'assigned' && (
                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                                ✓ Assigned
                                            </span>
                                        )}
                                        {notification.notificationType === 'claimed' && (
                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                                ✅ Claimed
                                            </span>
                                        )}
                                        {notification.notificationType === 'available' && (
                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                                                ⚡ Available
                                            </span>
                                        )}
                                        {notification.notificationType === 'released' && (
                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                                                ↩️ Released
                                            </span>
                                        )}
                                        
                                        {notification.urgency === NotificationUrgency.CRITICAL && (
                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                                                🚨 Critical
                                            </span>
                                        )}
                                        {!notification.read && (
                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                                New
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">
                                        {notification.subject || 'Email Message'}
                                    </h3>
                                    <p className="text-slate-600 dark:text-slate-400 text-sm mb-2">
                                        From: {notification.sender || 'System'}
                                    </p>
                                    <p className="text-slate-800 dark:text-slate-200 mb-3 line-clamp-2">{notification.message}</p>
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm text-slate-500">{new Date(notification.timestamp).toLocaleString()}</p>
                                        {notification.attachments && notification.attachments.length > 0 && (
                                            <span className="inline-flex items-center text-xs text-slate-500">
                                                📄 {notification.attachments.length} attachment{notification.attachments.length > 1 ? 's' : ''}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="ml-4 flex items-center">
                                    <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
            
            {/* Email Modal */}
            {selectedEmail && (
                <EmailModal 
                    notification={selectedEmail}
                    isOpen={isModalOpen}
                    onClose={handleCloseModal}
                    onMarkAsRead={handleMarkSingleAsRead}
                />
            )}
        </div>
    );
};

// Admin Login Modal Component
const AdminLoginModal: React.FC<{ isOpen: boolean, onClose: () => void, onLogin: (pin: string) => void }> = ({ isOpen, onClose, onLogin }) => {
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!pin.trim()) {
            setError('PIN code is required');
            return;
        }
        onLogin(pin.trim());
        setPin('');
        setError('');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Admin Login</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="pin" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Admin PIN Code</label>
                            <input
                                type="password"
                                id="pin"
                                value={pin}
                                onChange={(e) => {
                                    setPin(e.target.value);
                                    setError('');
                                }}
                                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="Enter PIN code"
                                required
                            />
                            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
                        </div>
                    </div>
                    <div className="mt-6 flex space-x-3">
                        <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors">
                            Login
                        </button>
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 transition-colors">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// Admin Panel Component
const AdminPanel: React.FC<{ 
  employees: Employee[], 
  onDeleteEmployee: (id: number) => void,
  onCreateShift: (shift: Omit<Shift, 'id'>) => void 
}> = ({ employees, onDeleteEmployee, onCreateShift }) => {
    const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
    const [showCreateShiftForm, setShowCreateShiftForm] = useState(false);
    const [newShift, setNewShift] = useState({
        _id: Date.now(),
        employeeId: '',
        day: 'Monday',
        startTime: '09:00',
        endTime: '17:00',
        status: 'Available' as ShiftStatus,
        date: ''
    });

    const handleDelete = (id: number) => {
        if (confirmDelete === id) {
            onDeleteEmployee(id);
            setConfirmDelete(null);
        } else {
            setConfirmDelete(id);
        }
    };

    const cancelDelete = () => {
        setConfirmDelete(null);
    };

    const handleCreateShift = () => {
        onCreateShift({
            _id: newShift._id,
            employeeId: newShift.employeeId ? parseInt(newShift.employeeId) : null,
            day: newShift.day,
            startTime: newShift.startTime,
            endTime: newShift.endTime,
            status: newShift.status,
            date: newShift.date || undefined
        });
        setShowCreateShiftForm(false);
        // Reset form
        setNewShift({
            _id: Date.now(),
            employeeId: '',
            day: 'Monday',
            startTime: '09:00',
            endTime: '17:00',
            status: 'Available',
            date: ''
        });
    };

    const [autoFillDate, setAutoFillDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [autoFillEmployee, setAutoFillEmployee] = useState<string>('');

    const handleAutoFill = async () => {
        try {
            const body: any = { date: autoFillDate };
            if (autoFillEmployee) body.employeeId = parseInt(autoFillEmployee);
            const res = await apiService.autoFillHistory(body);
            alert(`Auto-fill complete. Created ${res.created || 0} record(s).`);
        } catch (e) {
            console.error('Auto-fill failed:', e);
            alert('Auto-fill failed. Check server logs.');
        }
    };

    return (
        <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">Manage Users</h2>

            {/* History Tools */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden mb-6">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">History Tools</h3>
                    <p className="text-sm text-slate-500">Auto-fill history based on shifts</p>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date</label>
                        <input type="date" value={autoFillDate} onChange={(e) => setAutoFillDate(e.target.value)} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Employee (optional)</label>
                        <select value={autoFillEmployee} onChange={(e) => setAutoFillEmployee(e.target.value)} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100">
                            <option value="">All Employees</option>
                            {employees.map(e => (
                                <option key={e.id} value={String(e.id)}>{e.name} (ID: {e.id})</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button onClick={handleAutoFill} className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">Run Auto-Fill</button>
                    </div>
                </div>
            </div>
            
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden mb-6">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Employees</h3>
                            <p className="text-sm text-slate-500">Manage all users in the system</p>
                        </div>
                        <button
                            onClick={() => setShowCreateShiftForm(true)}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                        >
                            Create Shift
                        </button>
                    </div>
                </div>
                
                <div className="divide-y divide-slate-200 dark:divide-slate-700">
                    {employees.map(employee => (
                        <div key={employee.id} className="px-6 py-4 flex items-center justify-between">
                            <div className="flex-1">
                                <h4 className="font-medium text-slate-800 dark:text-slate-200">{employee.name}</h4>
                                <p className="text-sm text-slate-500">{employee.position}</p>
                                <p className="text-xs text-slate-400">ID: {employee.id} • Prefers: {employee.notificationPreference.toUpperCase()}</p>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                                {confirmDelete === employee.id ? (
                                    <>
                                        <button
                                            onClick={() => handleDelete(employee.id)}
                                            className="px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors"
                                        >
                                            Confirm Delete
                                        </button>
                                        <button
                                            onClick={cancelDelete}
                                            className="px-3 py-1 bg-slate-600 text-white text-sm rounded-md hover:bg-slate-700 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => handleDelete(employee.id)}
                                        className="px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors"
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                    
                    {employees.length === 0 && (
                        <div className="px-6 py-8 text-center">
                            <p className="text-slate-500">No employees found.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Shift Modal */}
            {showCreateShiftForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">Create New Shift</h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Day</label>
                                <select
                                    value={newShift.day}
                                    onChange={(e) => setNewShift({...newShift, day: e.target.value})}
                                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                >
                                    <option value="Monday">Monday</option>
                                    <option value="Tuesday">Tuesday</option>
                                    <option value="Wednesday">Wednesday</option>
                                    <option value="Thursday">Thursday</option>
                                    <option value="Friday">Friday</option>
                                    <option value="Saturday">Saturday</option>
                                    <option value="Sunday">Sunday</option>
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date (optional)</label>
                                <input
                                    type="date"
                                    value={newShift.date}
                                    onChange={(e) => setNewShift({...newShift, date: e.target.value})}
                                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Start Time</label>
                                    <input
                                        type="time"
                                        value={newShift.startTime}
                                        onChange={(e) => setNewShift({...newShift, startTime: e.target.value})}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">End Time</label>
                                    <input
                                        type="time"
                                        value={newShift.endTime}
                                        onChange={(e) => setNewShift({...newShift, endTime: e.target.value})}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Assign to Employee (optional)</label>
                                <select
                                    value={newShift.employeeId}
                                    onChange={(e) => setNewShift({...newShift, employeeId: e.target.value})}
                                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                >
                                    <option value="">Unassigned</option>
                                    {employees.map(employee => (
                                        <option key={employee.id} value={employee.id}>{employee.name}</option>
                                    ))}
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
                                <select
                                    value={newShift.status}
                                    onChange={(e) => setNewShift({...newShift, status: e.target.value as ShiftStatus})}
                                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                >
                                    <option value="Available">Available</option>
                                    <option value="Emergency">Emergency</option>
                                    <option value="Assigned">Assigned</option>
                                </select>
                            </div>
                        </div>
                        
                        <div className="flex justify-end space-x-3 mt-6">
                            <button
                                onClick={() => setShowCreateShiftForm(false)}
                                className="px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateShift}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                            >
                                Create Shift
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const SmsMessages = ({ notifications, currentUser, onMarkAsRead }: { notifications: Notification[], currentUser: Employee, onMarkAsRead: (notificationIds: number[]) => void }) => {
    const smsNotifications = useMemo(() => {
        return notifications.filter(n => {
            // Check if recipientId matches current user or is null/undefined (broadcast)
            const recipientId = typeof n.recipientId === 'object' && n.recipientId !== null 
                ? n.recipientId.id || n.recipientId._id 
                : n.recipientId;
                
            return n.type === NotificationType.SMS &&
                (recipientId === null || recipientId === undefined || recipientId === currentUser.id);
        }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); // Explicit sorting by timestamp, newest first
    }, [notifications, currentUser]);
    
    const unreadSmsNotifications = useMemo(() => smsNotifications.filter(n => !n.read), [smsNotifications]);

    const handleMarkAllAsRead = () => {
        onMarkAsRead(unreadSmsNotifications.map(n => n.id));
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
                    <SmsIcon className="w-6 h-6 mr-2 text-green-600" />
                    SMS Messages
                </h2>
                {unreadSmsNotifications.length > 0 ? (
                    <button 
                        onClick={handleMarkAllAsRead}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                        Mark All Read ({unreadSmsNotifications.length})
                    </button>
                ) : (
                    <button 
                        disabled
                        className="px-4 py-2 bg-gray-400 text-gray-200 rounded-md cursor-not-allowed text-sm font-medium"
                    >
                        Mark All Read
                    </button>
                )}
            </div>
            
            <div className="space-y-4">
                {smsNotifications.length === 0 ? (
                    <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-8 text-center">
                        <SmsIcon className="w-16 h-16 mx-auto text-slate-400 mb-4" />
                        <p className="text-slate-500 text-lg">No SMS messages yet.</p>
                        <p className="text-slate-400 text-sm mt-2">SMS notifications will appear here when you receive them.</p>
                    </div>
                ) : (
                    smsNotifications.map(notification => (
                        <div 
                            key={notification.id} 
                            className={`bg-white dark:bg-slate-800 rounded-lg shadow p-6 border-l-4 ${
                                notification.read 
                                    ? 'border-slate-300 dark:border-slate-600 opacity-75' 
                                    : 'border-green-500 dark:border-green-400'
                            }`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center mb-2">
                                        <SmsIcon className="w-5 h-5 text-green-600 mr-2" />
                                        <span className="text-sm font-medium text-green-600 dark:text-green-400">SMS Message</span>
                                        
                                        {/* Display notification type badges */}
                                        {notification.notificationType === 'assigned' && (
                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                                ✓ Assigned
                                            </span>
                                        )}
                                        {notification.notificationType === 'claimed' && (
                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                                ✅ Claimed
                                            </span>
                                        )}
                                        {notification.notificationType === 'available' && (
                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                                                ⚡ Available
                                            </span>
                                        )}
                                        {notification.notificationType === 'released' && (
                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                                                ↩️ Released
                                            </span>
                                        )}
                                        
                                        {notification.urgency === NotificationUrgency.CRITICAL && (
                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                                                🚨 Critical
                                            </span>
                                        )}
                                        {!notification.read && (
                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                                New
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-slate-800 dark:text-slate-200 mb-3">{notification.message}</p>
                                    <div className="flex items-center text-sm text-slate-500 mb-2">
                                        <span className="font-medium text-slate-600 dark:text-slate-400 mr-2">To:</span>
                                        <span>
                                            {notification.recipientName || 
                                            (typeof notification.recipientId === 'object' && notification.recipientId !== null && 'name' in notification.recipientId 
                                                ? notification.recipientId.name 
                                                : String(notification.recipientId || 'All Users'))}
                                        </span>
                                    </div>
                                    <div className="flex items-center text-sm text-slate-500">
                                        <span className="font-medium text-slate-600 dark:text-slate-400 mr-2">From:</span>
                                        <span>{notification.sender || 'System'}</span>
                                    </div>
                                    <p className="text-sm text-slate-500 mt-2">{new Date(notification.timestamp).toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};


// --- App Component ---
const App: React.FC = () => {
type View = 'dashboard' | 'marketplace' | 'roster' | 'settings' | 'addUser' | 'email' | 'sms' | 'admin' | 'history';

const VIEW_TITLES: Record<View, string> = {
    dashboard: 'Dashboard',
    marketplace: 'Shift Marketplace',
    roster: 'Weekly Roster',
    settings: 'Settings',
    addUser: 'Add New User',
    email: 'Email Messages',
    sms: 'SMS Messages',
    admin: 'Admin Panel',
    history: 'History'
};
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // State management using API calls instead of localStorage
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number>(1);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  
  const currentUser = useMemo(() => {
    return employees.find(e => e.id === currentUserId);
  }, [employees, currentUserId]);
  const [activeView, setActiveView] = useState<View>('dashboard');
  const rosterRef = useRef<HTMLDivElement>(null);

  const [passwords, setPasswords] = useState<Record<number, string>>({});

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem('userPasswords');
      if (!stored) return;
      const parsed = JSON.parse(stored);
      if (!parsed || typeof parsed !== 'object') return;
      const normalized: Record<number, string> = {};
      Object.entries(parsed as Record<string, unknown>).forEach(([key, value]) => {
        const numericKey = Number(key);
        if (!Number.isNaN(numericKey) && typeof value === 'string') {
          normalized[numericKey] = value;
        }
      });
      if (Object.keys(normalized).length > 0) {
        setPasswords(normalized);
      }
    } catch (err) {
      console.warn('Failed to load stored passwords', err);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem('userPasswords', JSON.stringify(passwords));
    } catch (err) {
      console.warn('Failed to persist passwords', err);
    }
  }, [passwords]);

  useEffect(() => {
    const handleNavigateSettings = () => {
      setActiveView('settings');
    };

    window.addEventListener('navigate-settings', handleNavigateSettings);
    return () => window.removeEventListener('navigate-settings', handleNavigateSettings);
  }, []);

  const getPasswordForEmployee = useCallback((id: number | string) => {
    const numericId = typeof id === 'number' ? id : Number(id);
    if (Number.isNaN(numericId)) {
      return `pass@${id}`;
    }
    return passwords[numericId] ?? `pass@${numericId}`;
  }, [passwords]);

  const setPasswordForEmployee = useCallback((id: number, newPassword: string) => {
    setPasswords(prev => ({ ...prev, [id]: newPassword }));
  }, []);

  // Check authentication status on app load
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const { accessToken } = apiService.getTokens();
        
        if (accessToken) {
          // For now, since PIN auth is standalone, if token exists consider authenticated
          // In a real system, you'd verify the token with server
          const mockAdminUser = {
            _id: 999,
            id: 999,
            name: 'Administrator',
            position: 'System Administrator',
            role: 'admin',
            email: 'admin@company.com',
            notificationPreference: 'email',
            isActive: true,
            lastLogin: null
          };
          setEmployees(prev => prev.some(e => e.id === 999) ? prev : [...prev, mockAdminUser as any]);
          setCurrentUserId(999);
          setIsAdmin(true);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        apiService.clearTokens();
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  // Login handler (User: Employee ID + Password, Admin: PIN)
  const handleLogin = async (employeeId: string, password: string, isAadmin: boolean, pin?: string) => {
    try {
      setLoginError(null);
      
      // For admin login, validate PIN
      if (isAadmin) {
        if (pin !== '2123') {
          setLoginError('Invalid admin PIN.');
          return;
        }
        
        // For admin login, directly authenticate with PIN (no email/password needed)
        const adminUser = {
          _id: 999,
          id: 999,
          name: 'Administrator',
          position: 'System Administrator',
          email: 'admin@company.com',
          role: 'admin',
          notificationPreference: 'email',
          isActive: true,
          lastLogin: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        setEmployees(prev => prev.some(e => e.id === 999) ? prev : [...prev, adminUser as any]);
        setCurrentUserId(999);
        setIsAdmin(true);
        setIsAuthenticated(true);
        setActiveView('admin');
        setShowLoginModal(false);
        return;
      }
      
      // User login - validate employee ID and password (basic client-side)
      const numId = Number(employeeId);
      const parsedId = Number.isNaN(numId) ? employeeId : numId;
      const match = employees.find(e => e.id === parsedId);
      if (!match) {
        setLoginError('Invalid Employee ID');
        return;
      }
      if (!password || password.trim().length === 0) {
        setLoginError('Password is required');
        return;
      }
      const expectedPassword = getPasswordForEmployee(match.id);
      if (password.trim() !== expectedPassword) {
        setLoginError('Invalid password');
        return;
      }

      // Consider authenticated for demo; set current user
      setCurrentUserId(match.id as number);
      setIsAdmin(false);
      setIsAuthenticated(true);
      setShowLoginModal(false);
      
    } catch (error: any) {
      if (!isAadmin && error.message && error.message.includes('Invalid credentials')) {
        setLoginError('Invalid credentials. Please try again.');
      } else if (!isAadmin) {
        setLoginError(error.message || 'Login failed');
      }
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      // await apiService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsAuthenticated(false);
      // Keep existing data for demo purposes
      setIsAdmin(false);
      setLoginError(null);
    }
  };

  // Show login modals
  const showUserLogin = () => {
    setIsAdminLogin(false);
    setLoginError(null);
    setShowLoginModal(true);
  };

  const handleShowAdminLogin = () => {
    setIsAdminLogin(true);
    setLoginError(null);
    setShowLoginModal(true);
  };

  // Load initial data from API
  const loadData = useCallback(async () => {
    try {
      setDataLoading(true);
      setDataError(null);
      
      console.log('DEBUG - loadData: Loading data for user ID:', currentUserId);
      
      const [employeesData, shiftsData, notificationsData] = await Promise.all([
        apiService.getEmployees(),
        apiService.getShifts(),
        apiService.getNotifications() // Retrieve all notifications, let components filter as needed
      ]);
      
      console.log('DEBUG - Raw data loaded:');
      console.log('- Employees:', employeesData);
      console.log('- Shifts:', shiftsData);
      console.log('- Notifications count:', notificationsData.length);
      
      // Ensure proper ID handling for MongoDB documents
      const normalizedEmployees = employeesData.map((emp: any) => ({
        ...emp,
        id: emp.id || emp._id // Ensure id field exists
      }));
      
      const normalizedShifts = shiftsData.map((shift: any) => ({
        ...shift,
        id: shift.id || shift._id // Ensure id field exists
      }));
      
      const normalizedNotifications = notificationsData.map((n: any) => ({
        ...n,
        id: n.id || n._id, // Ensure id field exists
        timestamp: new Date(n.timestamp || n.createdAt)
      }));
      
      console.log('DEBUG - Normalized data:');
      console.log('- Normalized employees:', normalizedEmployees);
      console.log('- Normalized shifts:', normalizedShifts);
      
      setEmployees(normalizedEmployees);
      setShifts(normalizedShifts);
      setNotifications(normalizedNotifications);
      setPasswords(prev => {
        const updated = { ...prev };
        normalizedEmployees.forEach((emp: any) => {
          const numericId = typeof emp.id === 'number' ? emp.id : Number(emp.id);
          if (!Number.isNaN(numericId) && updated[numericId] === undefined) {
            updated[numericId] = `pass@${numericId}`;
          }
        });
        return updated;
      });
      
      // Set current user to first employee if not set or if current user doesn't exist
      if (normalizedEmployees.length > 0) {
        const userExists = normalizedEmployees.some(emp => emp.id === currentUserId);
        console.log('DEBUG - User existence check:', { currentUserId, userExists, availableUsers: normalizedEmployees.map(e => e.id) });
        if (!userExists) {
          console.log('DEBUG - Setting current user to first employee:', normalizedEmployees[0].id);
          setCurrentUserId(normalizedEmployees[0].id);
        }
      }
    } catch (err) {
      console.error('Error loading data:', err);
      setDataError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setDataLoading(false);
    }
  }, [currentUserId]); // currentUserId is a dependency because loadData depends on it for filtering notifications.

  // Load data on component mount and whenever employees or currentUserId change
  // The effect re-runs when currentUserId changes, triggering a new loadData call
  // which will then fetch notifications specific to the new currentUserId.
  useEffect(() => {
    loadData();
  }, [loadData]); // loadData is already memoized, so this is fine.

  const getEmployeeById = useCallback((id: number | string | null) => employees.find(e => e.id === id), [employees]);

  // Helper function to extract employee ID from potentially populated objects
  const extractEmployeeId = useCallback((employeeRef: any): string | number | null => {
    if (!employeeRef) {
      console.log('DEBUG - extractEmployeeId: No employeeRef provided');
      return null;
    }
    if (typeof employeeRef === 'object' && employeeRef !== null) {
      const result = employeeRef.id || employeeRef._id;
      console.log('DEBUG - extractEmployeeId: Extracted from object:', result, 'from:', employeeRef);
      return result;
    }
    console.log('DEBUG - extractEmployeeId: Direct ID:', employeeRef);
    return employeeRef;
  }, []);

  // Helper function to extract employee object from potentially populated field
  const extractEmployee = useCallback((employeeRef: any) => {
    if (!employeeRef) return null;
    if (typeof employeeRef === 'object' && employeeRef !== null) {
      // Already populated
      return {
        id: employeeRef.id || employeeRef._id,
        name: employeeRef.name,
        position: employeeRef.position,
        notificationPreference: employeeRef.notificationPreference
      };
    }
    // Simple ID - look up in employees array
    return getEmployeeById(employeeRef);
  }, [getEmployeeById]);

  const addNotification = useCallback(async (message: string, urgency: NotificationUrgency, type: NotificationType, recipientId?: number) => {
    try {
      const newNotification = {
        _id: Date.now(),
        message,
        urgency: urgency === NotificationUrgency.ROUTINE ? 'Routine' : 'Critical',
        type: type === NotificationType.EMAIL ? 'email' : 'sms',
        recipientId,
        read: false,
        timestamp: new Date()
      };
      
      const created = await apiService.createNotification(newNotification);
      setNotifications(prev => [created, ...prev]);
    } catch (error) {
      console.error('Failed to add notification:', error);
    }
  }, []);

  const handleListShift = useCallback(async (shiftId: number) => {
      const shiftToList = shifts.find(s => s.id === shiftId);
      if (!shiftToList || !currentUser) return;
      
      try {
        // Check for existing listed shifts by this user
        const userListedShifts = shifts.filter(s => {
          const employeeId = extractEmployeeId(s.employeeId);
          return employeeId === currentUser.id && s.status === ShiftStatus.AVAILABLE;
        });
        
        // Business Rule: Maximum 3 shifts can be listed for trading
        if (userListedShifts.length >= 3) {
          const listedShifts = userListedShifts.map(s => `${s.day} (${s.startTime}-${s.endTime})`).join(', ');
          alert(`Maximum limit reached: You cannot list more than 3 shifts for trading at once.\n\nYour currently listed shifts: ${listedShifts}`);
          return;
        }
        
        // Determine the specific date of the occurrence to release
        let releaseDate: string | undefined = undefined;
        if (shiftToList.date) {
          const d = new Date(shiftToList.date);
          // Normalize to YYYY-MM-DD for API
          d.setHours(0,0,0,0);
          const tzAdjusted = new Date(d.getTime() - d.getTimezoneOffset()*60000);
          releaseDate = tzAdjusted.toISOString().slice(0,10);
        } else {
          // Compute the next occurrence of this day-of-week from today (local)
          const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
          const today = new Date();
          today.setHours(0,0,0,0);
          const targetIdx = days.indexOf(String(shiftToList.day));
          const diff = (targetIdx - today.getDay() + 7) % 7;
          const occ = new Date(today);
          occ.setDate(today.getDate() + diff);
          const tzAdjusted = new Date(occ.getTime() - occ.getTimezoneOffset()*60000);
          releaseDate = tzAdjusted.toISOString().slice(0,10);
        }

        // Release shift via API for the specific occurrence
        const resp = await apiService.releaseShift(shiftId, { date: releaseDate });
        const updatedShift = resp && resp.created ? resp.shift : resp;
        setShifts(prev => prev.map(s => s.id === shiftId ? updatedShift : s));
        
        // Re-fetch notifications after listing a shift
        await loadData();
  
        // Show success message to user (differentiate emergency vs available)
        if (updatedShift.status === 'Emergency') {
          alert(`Emergency! Your shift for ${shiftToList.day} (${shiftToList.startTime}-${shiftToList.endTime}) is within 24 hours and has been marked as EMERGENCY for immediate coverage.`);
        } else {
          alert(`Success! Your shift for ${shiftToList.day} (${shiftToList.startTime}-${shiftToList.endTime}) has been listed on the marketplace.\n\nYou will be notified when someone claims it.`);
        }
        
      } catch (error) {
        console.error('Failed to list shift:', error);
        // Handle the maximum limit error from server
        if (typeof error === 'object' && error !== null && 'message' in error) {
          if (error.message.includes('Maximum limit reached')) {
            alert('Maximum limit reached: You cannot list more than 3 shifts for trading at once.');
            return;
          }
          if (error.message.includes('Cannot release a shift that has already started')) {
            alert('This shift has already started or is too close to start. If you cannot take this shift, please contact your admin/supervisor.');
            return;
          }
        }
        alert('Failed to list shift. Please try again.');
      }
    }, [shifts, currentUser, loadData, extractEmployeeId]); // Added extractEmployeeId to dependency array

  const handleClaimShift = useCallback(async (shiftId: number) => {
    const shiftToClaim = shifts.find(s => s.id === shiftId);
    if (!shiftToClaim || !currentUser) return;

    // --- Business Rule: Check if user has unclaimed listed shifts ---
    const userListedShifts = shifts.filter(s => {
        const employeeId = extractEmployeeId(s.employeeId);
        return employeeId === currentUser.id && s.status === ShiftStatus.AVAILABLE;
    });
    
    if (userListedShifts.length > 0) {
        const shiftDetails = userListedShifts.map(s => `${s.day} (${s.startTime}-${s.endTime})`).join(', ');
        alert(`Action failed: You cannot claim shifts while you have unclaimed shifts listed on the marketplace.\n\nYour listed shifts: ${shiftDetails}\n\nPlease wait for someone to claim your shifts before picking up new ones.`);
        return;
    }

    // --- Shift Conflict Detection ---
    const userShifts = shifts.filter(s => {
        const employeeId = extractEmployeeId(s.employeeId);
        return employeeId === currentUser.id && s.status === ShiftStatus.ASSIGNED;
    });
    const hasConflict = userShifts.some(userShift => doShiftsConflict(userShift, shiftToClaim));

    if (hasConflict) {
        alert("Action failed: This shift conflicts with one of your existing shifts.");
        return;
    }
    
    try {
      // Assign shift to current user via API
      // Backend will automatically handle notifications to both claimer and original owner
      const updatedShift = await apiService.assignShift(shiftId, currentUser.id);
      setShifts(prev => prev.map(s => s.id === shiftId ? updatedShift : s));
      
      // Re-fetch notifications after claiming a shift
      await loadData();

      // Show success message to user
      const shiftType = shiftToClaim.status === ShiftStatus.EMERGENCY ? 'emergency' : 'regular';
      alert(`Success! You have claimed the ${shiftType} shift for ${shiftToClaim.day} (${shiftToClaim.startTime}-${shiftToClaim.endTime}). \n\nNotifications have been sent to all relevant parties.`);
      
    } catch (error) {
      console.error('Failed to claim shift:', error);
      alert('Failed to claim shift. Please try again.');
    }
  }, [currentUser, shifts, extractEmployeeId, loadData, doShiftsConflict]); // Added all required dependencies
  
  const handleMarkNotificationsAsRead = useCallback(async (notificationIds: (number | string)[]) => {
    try {
      await apiService.markMultipleNotificationsAsRead(notificationIds);
      // Optimistically update local state to avoid full-screen reload flicker
      const idSet = new Set(notificationIds.map(String));
      setNotifications(prev => prev.map(n => idSet.has(String(n.id)) ? { ...n, read: true } : n));
    } catch (error) {
      console.error('Failed to mark notifications as read:', error);
    }
  }, []);

  const handlePreferenceChange = async (pref: NotificationType) => {
    if(!currentUser) return;
    
    try {
      const prefValue = pref === NotificationType.EMAIL ? 'email' : 'sms';
      const updatedEmployee = await apiService.updateEmployee(currentUser.id, {
        notificationPreference: prefValue
      });
      
      setEmployees(prevEmployees => 
        prevEmployees.map(e => e.id === currentUser.id ? { ...e, notificationPreference: pref } : e)
      );
      
      await addNotification(
        `Your notification preference has been updated to ${pref.toUpperCase()}.`,
        NotificationUrgency.ROUTINE,
        pref,
        currentUser.id
      );
    } catch (error) {
      console.error('Failed to update preference:', error);
      alert('Failed to update notification preference. Please try again.');
    }
  };

  const handleResetData = async () => {
    if (window.confirm('Are you sure you want to reload all data from the server? This will refresh all current data.')) {
      try {
        await loadData();
        setActiveView('dashboard');
        alert('All data has been refreshed from the server.');
      } catch (error) {
        console.error('Failed to reload data:', error);
        alert('Failed to reload data. Please try again.');
      }
    }
  };

  // Test function to create a notification for debugging
  const createTestNotification = async () => {
    if (!currentUser) return;
    
    try {
      const testNotification = {
        _id: Date.now(),
        message: "Test notification for shift release",
        urgency: "Routine",
        type: "email",
        recipientId: currentUser.id,
        read: false,
        timestamp: new Date(),
        subject: "Shift Released - Thursday (07:00-15:00)",
        sender: "Roster Management System <noreply@rosterms.com>",
        detailedBody: `Dear ${currentUser.name},\n\nYour shift has been successfully released and is now available for other team members.\n\n📅 RELEASED SHIFT DETAILS:\n• Day: Thursday\n• Time: 07:00 - 15:00\n• Status: Now Available\n\n✅ CONFIRMATION:\n• You are no longer scheduled for this shift\n• Your availability has been freed up\n• The shift is now in the marketplace for others to claim\n• No further action is required from you\n\nThank you for managing your schedule responsibly!\n\nBest regards,\nRoster Management Team\n\n---\nThis is an automated message from the Roster Management System.`
      };
      
      const created = await apiService.createNotification(testNotification);
      setNotifications(prev => [created, ...prev]);
      alert('Test notification created successfully!');
    } catch (error) {
      console.error('Failed to create test notification:', error);
      alert('Failed to create test notification.');
    }
  };

  const handleAddUser = async (employeeId: number, name: string, position: string, password: string, preference: NotificationType) => {
    try {
      const newUser = {
        _id: employeeId,
        id: employeeId,
        name,
        position,
        email: `employee${employeeId}@company.com`,
        password,
        notificationPreference: preference === NotificationType.EMAIL ? 'email' : 'sms',
      };
      
      const createdEmployee = await apiService.createEmployee(newUser as any);
      setEmployees(prev => [...prev, createdEmployee]);
      setPasswordForEmployee(employeeId, password);
      
      // Send comprehensive onboarding email to the new user
      const onboardingEmail = {
        _id: Date.now() + 1,
        message: `Welcome to the team, ${name}! Your account has been successfully created in our Roster Management System.`,
        urgency: 'Routine',
        type: 'email',
        recipientId: createdEmployee.id,
        subject: `Welcome to ${name.split(' ')[0]}! You've been added to our Roster Management System`,
        sender: "HR Department <hr@company.com>",
        detailedBody: `Dear ${name},\n\nWelcome to our team! We're thrilled to have you join us as a ${position}.\n\n🎉 **Your Account Has Been Successfully Created**\n\nYou have been added to our Roster Management System with the following details:\n• **Full Name:** ${name}\n• **Position:** ${position}\n• **Notification Preference:** ${preference.toUpperCase()}\n• **Employee ID:** ${createdEmployee.id}\n\n🚀 **Getting Started with the Roster System**\n\nOur system will help you manage your work schedule efficiently. Here's what you can do:\n\n**📅 Dashboard Features:**\n• View your assigned shifts\n• Check upcoming schedule\n• Monitor emergency shift opportunities\n\n**🔄 Shift Marketplace:**\n• List your shifts for others to pick up\n• Claim available shifts from colleagues\n• Help with emergency shift coverage\n\n**📊 Weekly Roster:**\n• See the complete team schedule\n• Export PDF reports\n• Track shift assignments\n\n**⚙️ Settings & Preferences:**\n• Update your notification preferences\n• Manage your profile information\n\n**📧 Communication:**\n• Receive important notifications via ${preference}\n• Stay updated on schedule changes\n• Get alerts for emergency shifts\n\n**Important Guidelines:**\n1. Always confirm your shift assignments\n2. Give adequate notice when listing shifts\n3. Only claim shifts you can reliably cover\n4. Check for schedule conflicts before accepting shifts\n\n**Need Help?**\nIf you have any questions about the system or need assistance getting started, please don't hesitate to contact:\n• HR Department: hr@company.com\n• Your direct supervisor\n• IT Support for technical issues\n\nWe're excited to have you as part of our team and look forward to working with you!\n\nBest regards,\n**HR Department**\n\n---\n*This is an automated message from the Roster Management System.*`
      };
      
      const createdNotification = await apiService.createNotification(onboardingEmail);
      setNotifications(prev => [createdNotification, ...prev]);
      
      // Also send a general notification about the new user being added
      await addNotification(
        `New user "${name}" (${position}) has been successfully added to the system.`,
        NotificationUrgency.ROUTINE,
        NotificationType.EMAIL
      );
      
      setActiveView('dashboard');
    } catch (error) {
      console.error('Failed to add user:', error);
      alert('Failed to add user. Please try again.');
    }
  };

  const handlePasswordChange = useCallback(async (currentPasswordInput: string, newPasswordInput: string) => {
    if (!currentUser) {
      return { success: false, message: 'No user is currently selected.' };
    }

    const trimmedCurrent = currentPasswordInput.trim();
    const trimmedNew = newPasswordInput.trim();

    if (trimmedNew.length < 6) {
      return { success: false, message: 'New password must be at least 6 characters long.' };
    }

    const storedPassword = getPasswordForEmployee(currentUser.id);
    if (storedPassword !== trimmedCurrent) {
      return { success: false, message: 'Current password is incorrect.' };
    }

    const numericId = typeof currentUser.id === 'number' ? currentUser.id : Number(currentUser.id);
    if (Number.isNaN(numericId)) {
      return { success: false, message: 'Unable to update password for this account.' };
    }

    setPasswords(prev => ({ ...prev, [numericId]: trimmedNew }));
    return { success: true, message: 'Password updated successfully.' };
  }, [currentUser, getPasswordForEmployee]);

  const handleDeleteEmployee = async (id: number) => {
    try {
      await apiService.deleteEmployee(id);
      setEmployees(prev => prev.filter(e => e.id !== id));
      
      // If we deleted the current user, switch to first available user
      if (id === currentUserId && employees.length > 1) {
        const remainingEmployee = employees.find(e => e.id !== id);
        if (remainingEmployee) {
          setCurrentUserId(remainingEmployee.id);
        }
      }
      
      await addNotification(
        `Employee with ID ${id} has been deleted from the system.`,
        NotificationUrgency.ROUTINE,
        NotificationType.EMAIL
      );
    } catch (error) {
      console.error('Failed to delete employee:', error);
      alert('Failed to delete employee. Please try again.');
    }
  };

  const handleCreateShift = async (shiftData: Omit<Shift, 'id'>) => {
    try {
      const newShift = await apiService.createShift(shiftData);
      setShifts(prev => [...prev, newShift]);
      
      await addNotification(
        `New shift for ${shiftData.day} (${shiftData.startTime}-${shiftData.endTime}) has been created with status: ${shiftData.status}.`,
        NotificationUrgency.ROUTINE,
        NotificationType.EMAIL
      );
      
      alert(`Shift created successfully with status: ${shiftData.status}`);
    } catch (error) {
      console.error('Failed to create shift:', error);
      alert('Failed to create shift. Please try again.');
    }
  };

  const handleExportPDF = async () => {
    if (!currentUser) return;

    try {
      console.log('Generating PDF using Puppeteer backend service...');
      
      // Show loading state
      const originalText = 'Export as PDF';
      // You might want to add a loading state here
      
      const pdfBlob = await apiService.generateRosterPDF({
        format: 'A4',
        printBackground: true
      });
      
      const fileName = `roster-report-${new Date().toISOString().split('T')[0]}.pdf`;
      apiService.downloadBlob(pdfBlob, fileName);
      
      await addNotification(
        `Weekly roster PDF report has been generated and downloaded successfully.`,
        NotificationUrgency.ROUTINE,
        currentUser.notificationPreference,
        currentUser.id
      );
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };


// --- User Switcher Component ---
interface UserAccountMenuProps {
  currentUser: Employee;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; message: string }> | { success: boolean; message: string };
}

const UserAccountMenu: React.FC<UserAccountMenuProps> = ({ currentUser, onChangePassword }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const resetForm = () => {
    setStatus(null);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className="flex items-center justify-between w-48 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 py-2 px-4 rounded leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-100 truncate">{currentUser.name}</span>
        <svg className={`h-4 w-4 flex-shrink-0 transform transition-transform ${isOpen ? 'rotate-180' : 'rotate-0'}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" fill="currentColor" />
        </svg>
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 z-30">
          <div className="p-4 border-b border-slate-200 dark:border-slate-700">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1">Account Details</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Review your profile information and update your password.</p>
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p><span className="font-semibold">Employee ID:</span> {currentUser.id}</p>
              <p><span className="font-semibold">Role:</span> {currentUser.position}</p>
              {currentUser.email && <p><span className="font-semibold">Email:</span> {currentUser.email}</p>}
              <p><span className="font-semibold">Notification:</span> {currentUser.notificationPreference.toUpperCase()}</p>
            </div>
          </div>
          <div className="p-4 space-y-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">To update your notification preferences or change your password, visit the account settings section.</p>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setStatus(null);
                window.dispatchEvent(new CustomEvent('navigate-settings'));
              }}
              className="w-full px-4 py-2 text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:text-indigo-300 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 rounded-md transition-colors"
            >
              Go to Account Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Navigation Item Component ---
const NavItem = ({ icon, label, viewName }: { icon: React.ReactElement; label: string; viewName: View; }) => (
    <button
      type="button"
      onClick={() => setActiveView(viewName)}
      className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeView === viewName ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
      aria-current={activeView === viewName ? 'page' : undefined}
    >
      {React.cloneElement(icon, { className: 'w-5 h-5 mr-3' })}
      <span>{label}</span>
    </button>
  );
  
  if (dataLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-100 dark:bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-slate-500">Loading Roster Management System...</p>
        </div>
      </div>
    );
  }

  if (dataError) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-100 dark:bg-slate-900">
        <div className="text-center max-w-md">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">Connection Error</h2>
            <p className="text-red-600 dark:text-red-400 mb-4">{dataError}</p>
            <button 
              onClick={loadData}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  if (!currentUser) {
    return (
        <div className="flex h-screen w-screen items-center justify-center bg-slate-100 dark:bg-slate-900">
            <p className="text-slate-500">No users found. Please add a user.</p>
        </div>
    );
  }

  const renderView = () => {
    switch(activeView) {
      case 'dashboard': return (
        <div className="space-y-8">
            {isAdmin ? (
              <div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Admin Dashboard</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">System Overview</h3>
                    <div className="space-y-2 text-sm text-white">
                      <p>Total Employees: {employees.length}</p>
                      <p>Total Shifts: {shifts.length}</p>
                      <p>Active Users: {employees.filter(e => e.id !== 0).length}</p>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">Quick Actions</h3>
                    <div className="space-y-2">
                      <button
                        onClick={() => setActiveView('addUser')}
                        className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                      >
                        Add New Employee
                      </button>
                      <button
                        onClick={() => setActiveView('admin')}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Manage Users
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                <MyShifts shifts={shifts} currentUser={currentUser} onListShift={handleListShift} extractEmployeeId={extractEmployeeId} />
                <EmergencyBoard shifts={shifts} onClaimShift={handleClaimShift} />
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Note: Emergency Listing Window</h3>
                  <p className="text-blue-700 dark:text-blue-300">
                    When you release a shift within 24 hours of its start time for the specified date, the system marks it as "Emergency" to ensure immediate coverage. Otherwise, released shifts are marked as "Available" in the marketplace.
                  </p>
                </div>
              </div>
            )}
        </div>
      );
      case 'marketplace':
        if (!isAdmin) {
          return <ShiftMarketplace shifts={shifts} currentUser={currentUser} onClaimShift={handleClaimShift} extractEmployee={extractEmployee} />;
        }
        return (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <SettingsIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-2">Admin Access Required</h3>
              <p className="text-slate-500 mb-4">Marketplace is not available in admin mode.</p>
              <button
                onClick={() => setIsAdmin(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                Exit Admin Mode
              </button>
            </div>
          </div>
        );
      case 'roster': return <div ref={rosterRef}><WeeklyRosterWithDates shifts={shifts} onExportPDF={handleExportPDF} extractEmployee={extractEmployee} /></div>;
      case 'settings': return <Settings currentUser={currentUser} onPreferenceChange={handlePreferenceChange} onResetData={handleResetData} isAdmin={isAdmin} onChangePassword={handlePasswordChange} />;
      case 'addUser':
        if (!isAdmin) {
          return (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <SettingsIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-2">Admin Access Required</h3>
                <p className="text-slate-500 mb-4">You need to log in as admin to access this feature.</p>
                <button
                  onClick={() => setShowAdminLogin(true)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  Admin Login
                </button>
              </div>
            </div>
          );
        }
        return <AddUser onAddUser={handleAddUser} />;
      case 'email': return <EmailMessages notifications={notifications} currentUser={currentUser} onMarkAsRead={handleMarkNotificationsAsRead} />;
      case 'sms': return <SmsMessages notifications={notifications} currentUser={currentUser} onMarkAsRead={handleMarkNotificationsAsRead} />;
      case 'admin': return <AdminPanel employees={employees} onDeleteEmployee={handleDeleteEmployee} onCreateShift={handleCreateShift} />;
      case 'history':
        if (!isAdmin) {
          return <History shifts={shifts} currentUser={currentUser} employees={employees} extractEmployee={extractEmployee} />;
        }
        return (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <SettingsIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-2">Admin Access Required</h3>
              <p className="text-slate-500 mb-4">History is for employees only.</p>
              <button
                onClick={() => setIsAdmin(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                Exit Admin Mode
              </button>
            </div>
          </div>
        );
    }
  };

  // Show landing page (unauthenticated) as a full-page view, separate from dashboard layout
  if (!isAuthenticated) {
    return (
      <>
        <LandingPage 
          onUserLogin={showUserLogin}
          onAdminLogin={handleShowAdminLogin}
        />
        <LoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
          onLogin={handleLogin}
          isAdmin={isAdminLogin}
          error={loginError || undefined}
        />
      </>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-slate-800 shadow-md flex flex-col p-4">
        <div className="flex items-center mb-8">
            <RosterLogo className="w-10 h-10 text-indigo-600" />
            <h1 className="ml-2 text-xl font-bold text-slate-800 dark:text-slate-100">Roster System</h1>
        </div>
        <nav className="flex-grow space-y-2">
            <div className="pb-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-4 mb-2">Shifts Management</p>
              <NavItem icon={<CalendarIcon/>} label="Dashboard" viewName="dashboard" />
              {!isAdmin && <NavItem icon={<SwapIcon/>} label="Shift Marketplace" viewName="marketplace" />}
              <NavItem icon={<CalendarIcon/>} label="Weekly Roster" viewName="roster" />
            </div>
            {!isAdmin && (
              <div className="pt-4 pb-2">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-4 mb-2">Messages</p>
                  <NavItem icon={<EmailIcon/>} label="Email" viewName="email" />
                  <NavItem icon={<SmsIcon/>} label="SMS" viewName="sms" />
              </div>
            )}
            {!isAdmin && (
              <div className="pt-4 pb-2">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-4 mb-2">History</p>
                  <NavItem icon={<CalendarIcon/>} label="History" viewName="history" />
              </div>
            )}

            {isAdmin && (
              <div className="pt-4 pb-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-4 mb-2">User Management</p>
                <NavItem icon={<UserPlusIcon/>} label="Add User" viewName="addUser" />
                <NavItem icon={<SettingsIcon/>} label="Manage Users" viewName="admin" />
              </div>
            )}
            <div className="pt-4 pb-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-4 mb-2">Settings</p>
              <NavItem icon={<SettingsIcon/>} label="Settings" viewName="settings" />
            </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200 capitalize">{VIEW_TITLES[activeView]}</h2>
          <div className="flex items-center space-x-4">
              {isAdmin && (
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  aria-label="Logout"
                >
                  <span className="text-sm">Logout</span>
                  <LogoutIcon className="w-5 h-5" />
                </button>
              )}
              {!isAdmin && <UserAccountMenu currentUser={currentUser} onChangePassword={handlePasswordChange} />}
              {!isAdmin && (
                <NotificationBell notifications={notifications} currentUser={currentUser} onMarkAsRead={handleMarkNotificationsAsRead} />
              )}
              {!isAdmin && (
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  aria-label="Logout"
                >
                  <span className="text-sm">Logout</span>
                  <LogoutIcon className="w-5 h-5" />
                </button>
              )}
          </div>
        </header>
        <div className="flex-1 p-6 overflow-y-auto">{renderView()}</div>
      </main>
      
      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={showAdminLogin}
        onClose={() => setShowAdminLogin(false)}
        onLogin={(pin) => {
          if (pin === '2123') {
            const adminUser = {
              _id: 999,
              id: 999,
              name: 'Administrator',
              position: 'System Administrator',
              email: 'admin@company.com',
              role: 'admin',
              notificationPreference: 'email',
              isActive: true,
              lastLogin: new Date().toISOString(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            } as any;
            setEmployees(prev => prev.some(e => e.id === 999) ? prev : [...prev, adminUser as any]);
            setCurrentUserId(999);
            setIsAuthenticated(true);
            setIsAdmin(true);
            setActiveView('admin');
            setShowAdminLogin(false);
          } else {
            // handled inside modal, no additional action
          }
        }}
      />
    </div>
  );
}  
export default App; 
