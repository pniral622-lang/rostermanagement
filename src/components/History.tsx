import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Employee, Shift, ShiftStatus, EmployeeReference, History, HistoryStatus, HistorySummary } from '../types';
import apiService from '../apiService';

// Icon components (copied from App.tsx)
const ClockIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const CheckCircleIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const XCircleIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const ExclamationTriangleIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
const UserIcon = ({ className }: { className?: string }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clipRule="evenodd" /></svg>;

interface HistoryManagerProps {
  employees: Employee[];
  shifts: Shift[];
  currentUser: Employee;
  extractEmployee: (employeeRef: any) => Employee | null;
}

interface CheckInOutButtonProps {
  currentHistory?: History;
}

const CheckInOutButton: React.FC<CheckInOutButtonProps> = ({ currentHistory }) => {
  const isCompleted = !!currentHistory && (
    !!currentHistory.checkOutTime ||
    currentHistory.status === HistoryStatus.ON_TIME ||
    (currentHistory.hoursWorked || 0) > 0
  );
  if (isCompleted && currentHistory) {
    return (
      <div className="text-center">
        <CheckCircleIcon className="w-8 h-8 text-green-500 mx-auto mb-2" />
        <span className="text-sm text-green-600">Completed</span>
        <p className="text-xs text-gray-500">
          {new Date(currentHistory.checkInTime).toLocaleTimeString()}
          {currentHistory.checkOutTime ? ` - ${new Date(currentHistory.checkOutTime).toLocaleTimeString()}` : ''}
        </p>
      </div>
    );
  }
  return (
    <div className="text-center text-sm text-slate-500">Awaiting automatic record</div>
  );
};

const HistoryCard: React.FC<{
  shift: Shift;
  employee: Employee;
  history?: History;
}> = ({ shift, employee, history }) => {
  const getStatusColor = (status: HistoryStatus) => {
    switch (status) {
      case HistoryStatus.PRESENT: return 'text-green-600 bg-green-100';
      case HistoryStatus.LATE: return 'text-yellow-600 bg-yellow-100';
      case HistoryStatus.ABSENT: return 'text-red-600 bg-red-100';
      case HistoryStatus.EARLY_DEPARTURE: return 'text-orange-600 bg-orange-100';
      case HistoryStatus.ON_TIME: return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-semibold text-slate-800 dark:text-slate-100">
            {shift.startTime} - {shift.endTime}
          </h4>
          <p className="text-xs text-slate-500">
            {shift.date ? (
              <>
                {new Date(shift.date).toLocaleDateString('en-US', { 
                  weekday: 'long'
                })}, {new Date(shift.date).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </>
            ) : (
              shift.day
            )}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {employee.name} - {employee.position}
          </p>
        </div>
        {history && (
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(history.status)}`}>
            {history.status === HistoryStatus.ON_TIME ? 'Completed' : history.status}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-500">
          {history ? (
            <>
              <p>Check-in: {new Date(history.checkInTime).toLocaleTimeString()}</p>
              {history.checkOutTime && (
                <p>Check-out: {new Date(history.checkOutTime).toLocaleTimeString()}</p>
              )}
              {history.hoursWorked > 0 && (
                <p>Hours: {history.hoursWorked}</p>
              )}
            </>
          ) : (
            <p>No history recorded</p>
          )}
        </div>
        
        <CheckInOutButton currentHistory={history} />
      </div>

      {history?.notes && (
        <div className="mt-3 p-2 bg-slate-100 dark:bg-slate-700 rounded">
          <p className="text-sm text-slate-600 dark:text-slate-300">{history.notes}</p>
        </div>
      )}
    </div>
  );
};

// Simple date formatting function
const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Parse a date-only string in either 'YYYY-MM-DD' or 'DD-MM-YYYY' into a local Date at 00:00
const parseDateOnly = (value: string): Date => {
  if (!value) return new Date(NaN);
  const parts = value.split('-');
  let y = 0, m = 0, d = 0;
  if (parts[0].length === 4) {
    // YYYY-MM-DD
    y = parseInt(parts[0], 10);
    m = parseInt(parts[1], 10) - 1;
    d = parseInt(parts[2], 10);
  } else {
    // DD-MM-YYYY
    d = parseInt(parts[0], 10);
    m = parseInt(parts[1], 10) - 1;
    y = parseInt(parts[2], 10);
  }
  const dt = new Date();
  dt.setFullYear(y, m, d);
  dt.setHours(0, 0, 0, 0);
  return dt;
};

const HistoryManager: React.FC<HistoryManagerProps> = ({
  employees,
  shifts,
  currentUser,
  extractEmployee
}) => {
  const [historyRecords, setHistoryRecords] = useState<History[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState<'tracking' | 'completed'>('tracking');

  // Filter completed shifts based on actual history records (auto-filled after shift end)
  /**
   * Normalize employee reference to ID
   */
  const getEmployeeId = (ref: EmployeeReference) =>
    typeof ref === 'object' && ref ? ref.id : ref;

  const completedHistory = useMemo(() => {
    const sel = parseDateOnly(selectedDate);
    const next = new Date(sel); next.setDate(next.getDate() + 1);
    return historyRecords.filter(h => {
      const d = new Date(h.date);
      const inSelected = d >= sel && d < next;
      const hasHours = (h.hoursWorked || 0) > 0;
      const finished = h.status === HistoryStatus.ON_TIME || hasHours || !!h.checkOutTime;
      return inSelected && finished;
    });
  }, [historyRecords, selectedDate]);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      // Auto-fill records before fetching to avoid manual check-ins
      const isoDate = parseDateOnly(selectedDate).toISOString().slice(0, 10);
      await apiService.autoFillHistory({ date: isoDate, employeeId: currentUser.id });
      const records = await apiService.getHistory({
        date: isoDate,
        employeeId: currentUser.id,
        detail: true
      });
      setHistoryRecords(records);
    } catch (err) {
      setError('Failed to load history records');
      console.error('Error loading history:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedDate, currentUser.id]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Manual check-in/out removed in favor of auto-fill
  const handleCheckIn = async (_shiftId: number) => {};
  const handleCheckOut = async (_historyId: number) => {};

  const userShifts = shifts.filter(shift => {
    const employeeId = typeof shift.employeeId === 'object' ? shift.employeeId?.id : shift.employeeId;
    
    // Check if this is an assigned shift for the current user
    const isAssignedToUser = employeeId === currentUser.id && shift.status === 'Assigned';
    
    // If the shift has a specific date, check if it matches the selected date
    if (shift.date) {
      const shiftDate = new Date(shift.date);
      const selectedDateObj = new Date(selectedDate);
      
      // Compare only the date part (year, month, day) without time
      const isCorrectDate = shiftDate.getFullYear() === selectedDateObj.getFullYear() &&
                           shiftDate.getMonth() === selectedDateObj.getMonth() &&
                           shiftDate.getDate() === selectedDateObj.getDate();
      
      return isAssignedToUser && isCorrectDate;
    }
    
    // For shifts without a specific date, we need to match the day of the week
    // with the selected date's day of the week
    const selectedDateObj = new Date(selectedDate);
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const selectedDay = daysOfWeek[selectedDateObj.getDay()];
    
    return isAssignedToUser && shift.day === selectedDay;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-red-800 dark:text-red-200">Error</h3>
        <p className="text-red-600 dark:text-red-400">{error}</p>
        <button 
          onClick={loadHistory}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">History</h2>
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Date:
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="ml-2 px-3 py-1 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700"
            />
          </label>
        </div>
      </div>

      <div className="mb-6">
        <div className="border-b border-slate-200 dark:border-slate-700">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('tracking')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'tracking'
                  ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300'
              }`}
            >
              History Tracking
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'completed'
                  ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300'
              }`}
            >
              Completed Shifts
            </button>
          </nav>
        </div>
      </div>

      {activeTab === 'tracking' ? (
        <div className="space-y-6">
          {userShifts.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 text-center">
              <ClockIcon className="w-16 h-16 mx-auto text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-2">
                No Assigned Shifts
              </h3>
              <p className="text-slate-500">
                You don't have any assigned shifts for the selected date. Check the marketplace for available shifts.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userShifts.map(shift => {
                // Try to match by numeric shift ID
                let history = historyRecords.find(a => {
                  const anyA: any = a as any;
                  const sid = (anyA.shiftId && typeof anyA.shiftId === 'object') ? (anyA.shiftId.id || anyA.shiftId._id) : anyA.shiftId;
                  return Number(sid) === Number(shift.id);
                });

                // Fallback: match by selected date and time window if ID match not found
                if (!history) {
                  const sel = new Date(selectedDate); sel.setHours(0,0,0,0);
                  const next = new Date(sel); next.setDate(next.getDate() + 1);
                  const [sh, sm] = (shift.startTime || '00:00').split(':').map(Number);
                  const [eh, em] = (shift.endTime || '00:00').split(':').map(Number);

                  history = historyRecords.find(h => {
                    const hd = new Date(h.date);
                    if (!(hd >= sel && hd < next)) return false;
                    // Prefer populated shift times if present
                    const anyH: any = h as any;
                    const pop = anyH.shiftId && typeof anyH.shiftId === 'object' ? anyH.shiftId : null;
                    const startLabel = pop?.startTime || new Date(h.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
                    const endLabel = pop?.endTime || (h.checkOutTime ? new Date(h.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '');
                    const [hsh, hsm] = String(startLabel).split(':').map(Number);
                    const [heh, hem] = endLabel ? String(endLabel).split(':').map(Number) : [undefined, undefined];
                    const startMatches = (hsh === sh) && (hsm === sm);
                    // End may be next day; accept if missing or matches
                    const endMatches = !endLabel || ((heh === eh) && (hem === em));
                    return startMatches && endMatches;
                  }) || undefined;
                }

                const shiftEmployee = extractEmployee(shift.employeeId) || currentUser;
                
                return (
                  <HistoryCard
                    key={shift.id}
                    shift={shift}
                    employee={shiftEmployee}
                    history={history}
                    onCheckIn={handleCheckIn}
                    onCheckOut={handleCheckOut}
                  />
                );
              })}
            </div>
          )}

          {(() => {
            // Helper to determine if a shift matches the selected date (by exact date or day-of-week)
            const selectedDateObj = new Date(selectedDate);
            const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const selectedDay = daysOfWeek[selectedDateObj.getDay()];
            const isOnSelectedDate = (s: Shift) => {
              if (s.date) {
                const sd = new Date(s.date);
                return (
                  sd.getFullYear() === selectedDateObj.getFullYear() &&
                  sd.getMonth() === selectedDateObj.getMonth() &&
                  sd.getDate() === selectedDateObj.getDate()
                );
              }
              return s.day === selectedDay;
            };

            // Completed shifts (for selected date) for the current user
            const completedToday = userShifts.filter(s => {
              const h = historyRecords.find(a => {
                const anyA: any = a as any;
                const sid = (anyA.shiftId && typeof anyA.shiftId === 'object') ? (anyA.shiftId.id || anyA.shiftId._id) : anyA.shiftId;
                return Number(sid) === Number(s.id);
              });
              if (!h) return false;
              const hasHours = (h.hoursWorked || 0) > 0;
              return h.status === HistoryStatus.ON_TIME || hasHours || !!h.checkOutTime;
            });

            // Shifts this user listed on marketplace or as emergency on selected date
            const isListedByUser = (ref: any) => getEmployeeId(ref) === currentUser.id;
            const listedByUserForDay = shifts.filter(s => isListedByUser(s.listedBy) && isOnSelectedDate(s));
            const marketplaceListed = listedByUserForDay.filter(s => s.status === ShiftStatus.AVAILABLE);
            const emergencyReleased = listedByUserForDay.filter(s => s.status === ShiftStatus.EMERGENCY);

            const renderShiftItem = (s: Shift) => {
              const labelDate = s.date ? (
                <>
                  {new Date(s.date).toLocaleDateString('en-US', { weekday: 'long' })}
                  {', '}
                  {new Date(s.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                </>
              ) : s.day;
              return (
                <li key={s.id} className="p-3 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">{s.startTime} - {s.endTime}</div>
                  <div className="text-xs text-slate-500">{labelDate}</div>
                </li>
              );
            };

            return (
              <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4">Today's Activity</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <div className="flex items-center mb-2">
                      <CheckCircleIcon className="w-5 h-5 text-green-600 mr-2" />
                      <span className="font-medium text-slate-700 dark:text-slate-200">Completed Shifts</span>
                    </div>
                    {completedToday.length === 0 ? (
                      <p className="text-sm text-slate-500">No completed shifts.</p>
                    ) : (
                      <ul className="space-y-2">
                        {completedToday.map(renderShiftItem)}
                      </ul>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center mb-2">
                      <svg className="w-5 h-5 text-blue-600 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.25A2.25 2.25 0 015.25 3h13.5A2.25 2.25 0 0121 5.25v2.878a2.25 2.25 0 01-.879 1.772l-6.75 5.062a2.25 2.25 0 01-2.742 0L3.879 9.9A2.25 2.25 0 013 8.128V5.25z"/><path d="M3 10.875l6.379 4.79a4.5 4.5 0 005.242 0L21 10.875V18.75A2.25 2.25 0 0118.75 21H5.25A2.25 2.25 0 013 18.75v-7.875z"/></svg>
                      <span className="font-medium text-slate-700 dark:text-slate-200">Marketplace Listings</span>
                    </div>
                    {marketplaceListed.length === 0 ? (
                      <p className="text-sm text-slate-500">No marketplace listings.</p>
                    ) : (
                      <ul className="space-y-2">
                        {marketplaceListed.map(renderShiftItem)}
                      </ul>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center mb-2">
                      <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 mr-2" />
                      <span className="font-medium text-slate-700 dark:text-slate-200">Emergency Releases</span>
                    </div>
                    {emergencyReleased.length === 0 ? (
                      <p className="text-sm text-slate-500">No emergency releases.</p>
                    ) : (
                      <ul className="space-y-2">
                        {emergencyReleased.map(renderShiftItem)}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      ) : (
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">
            Completed Shifts
          </h2>
          
          {completedHistory.length === 0 ? (
            <p className="text-slate-500">No completed shifts found. If you're viewing today, records appear after the shift ends.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {completedHistory.map(h => {
                const anyH: any = h as any;
                const populatedShift = (anyH.shiftId && typeof anyH.shiftId === 'object') ? anyH.shiftId : undefined;
                const fallbackShift = !populatedShift ? shifts.find(s => s.id === (h.shiftId as number)) : undefined;
                const start = new Date(h.checkInTime);
                const end = h.checkOutTime ? new Date(h.checkOutTime) : null;
                const dayLabel = start.toLocaleDateString('en-US', { weekday: 'long' });
                const startLabel = populatedShift?.startTime || fallbackShift?.startTime || start.toLocaleTimeString();
                const endLabel = populatedShift?.endTime || fallbackShift?.endTime || (end ? end.toLocaleTimeString() : '');
                const d = start;
                return (
                  <div key={h.id} className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4" aria-label={`Shift details for ${dayLabel}`}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {dayLabel}
                        <time dateTime={d.toISOString()} className="ml-2">
                          ({formatDate(d)})
                        </time>
                      </span>
                      <time className="text-sm text-slate-500" dateTime={d.toISOString()}>
                        {formatDate(d)}
                      </time>
                    </div>
                    <span className="mt-4 text-xs inline-block text-blue-500 font-medium">
                      Status: {h.status === HistoryStatus.ON_TIME ? 'Completed' : h.status}
                    </span>
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-100">
                      {startLabel} {endLabel ? `- ${endLabel}` : ''}
                    </p>
                    <div className="mt-2">
                      <span className="inline-block px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-semibold rounded-full" aria-label="Completion status">
                        Past — Completed
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HistoryManager;
