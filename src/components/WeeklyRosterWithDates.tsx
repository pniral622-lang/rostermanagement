import React, { useState, useMemo } from 'react';
import { Employee, Shift, ShiftStatus } from '../types';
import { DAYS_OF_WEEK } from '../constants';
// Icon components (defined locally)
const DownloadIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

const CalendarIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const UserIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clipRule="evenodd" />
  </svg>
);

interface WeeklyRosterWithDatesProps {
  shifts: Shift[];
  onExportPDF: () => void;
  extractEmployee: (employeeRef: any) => Employee | null;
}

// Helper function to get dates for the current week
const getWeekDates = (startDate: Date = new Date()) => {
  // Get the current date and find the most recent Monday
  const weekStart = new Date(startDate);
  // Calculate days to subtract to get to Monday (0=Sunday, 1=Monday, etc.)
  const dayOfWeek = weekStart.getDay(); // 0-6 (Sunday-Saturday)
  const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // If Sunday, go back 6 days to Monday

  weekStart.setDate(weekStart.getDate() - daysToSubtract);

  return DAYS_OF_WEEK.map((day, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return {
      day,
      date: date.toDateString(),
      fullDate: date
    };
  });
};

// Helper function to format date for display
const formatDateDisplay = (date: Date) => {
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    weekday: 'short'
  });
};

const WeeklyRosterWithDates: React.FC<WeeklyRosterWithDatesProps> = ({
  shifts,
  onExportPDF,
  extractEmployee
}) => {
  console.log('WeeklyRosterWithDates component rendered with:', { shifts, extractEmployee });
  
  const [selectedWeek, setSelectedWeek] = useState(new Date());
  
  // Get today's date in YYYY-MM-DD format for comparison
  const today = new Date().toISOString().split('T')[0];

  const weekDates = useMemo(() => getWeekDates(selectedWeek), [selectedWeek]);

  // Group shifts by date with proper date mapping
  const shiftsByDate = useMemo(() => {
    console.log('Processing shifts for weekDates:', weekDates);
    console.log('All shifts input:', shifts);
    
    return weekDates.map(({ day, date, fullDate }) => {
      // Separate dated and recurring shifts for this day
      const dayDatedShifts = shifts.filter(shift => {
        console.log(`Filtering shift ${shift.id} (${shift.day}) for day ${day}:`, {
          shiftDate: shift.date,
          fullDate: fullDate.toDateString(),
          dayMatch: shift.day === day,
          dateMatch: shift.date ? new Date(shift.date).toDateString() === fullDate.toDateString() : null
        });
        if (!shift.date) return false;
        const shiftDate = new Date(shift.date);
        return shiftDate.toDateString() === fullDate.toDateString();
      });

      const dayRecurringShifts = shifts.filter(shift => !shift.date && shift.day === day);

      // Filter out recurring shifts that are overridden by a dated shift at the same time
      const dayShifts = [
        ...dayDatedShifts,
        ...dayRecurringShifts.filter(rec => !dayDatedShifts.some(ds => ds.startTime === rec.startTime && ds.endTime === rec.endTime))
      ].sort((a, b) => a.startTime.localeCompare(b.startTime));

      console.log(`Shifts for ${day}:`, dayShifts);

      return {
        day,
        date: fullDate,
        shifts: dayShifts
      };
    });
  }, [shifts, weekDates]);

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedWeek);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setSelectedWeek(newDate);
  };

  const getWeekRange = () => {
    const start = weekDates[0].fullDate;
    const end = weekDates[6].fullDate;
    return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Weekly Roster</h2>
        <div className="flex items-center space-x-4">
          {/* Removed view mode filter buttons */}
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigateWeek('prev')}
              className="p-1 bg-slate-200 dark:bg-slate-700 rounded-md hover:bg-slate-300 dark:hover:bg-slate-600"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="text-sm text-slate-700 dark:text-slate-300">
              {getWeekRange()}
            </span>
            <button
              onClick={() => navigateWeek('next')}
              className="p-1 bg-slate-200 dark:bg-slate-700 rounded-md hover:bg-slate-300 dark:hover:bg-slate-600"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          
          <button 
            onClick={onExportPDF} 
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <DownloadIcon className="w-5 h-5 mr-2" />
            Export as PDF
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">
            <thead className="border-b border-slate-200 dark:border-slate-700">
              <tr>
                {shiftsByDate.map(({ day, date }) => (
                  <th key={day} className="p-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
                    <div className="flex flex-col">
                      <span>{day}</span>
                      <span className="text-xs text-slate-400">
                        {formatDateDisplay(date)}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="align-top">
                {shiftsByDate.map(({ day, shifts: dayShifts }) => (
                  <td key={day} className="p-2 border-r border-slate-200 dark:border-slate-700 last:border-r-0">
                    <div className="space-y-2">
                      {dayShifts.map(shift => {
                        console.log(`Processing shift ${shift.id}:`, shift);
                        
                        // Handle different employee reference formats
                        let employee = null;
                        if (shift.employeeId) {
                          if (typeof shift.employeeId === 'object' && shift.employeeId !== null) {
                            // Already populated employee object
                            employee = {
                              id: shift.employeeId.id || shift.employeeId._id,
                              name: shift.employeeId.name,
                              position: shift.employeeId.position
                            };
                          } else {
                            // Simple ID - lookup in employees array (extractEmployee function will handle this)
                            employee = extractEmployee(shift.employeeId);
                          }
                        }
                        
                        console.log(`Extracted employee for shift ${shift.id}:`, employee);
                        
                        // Check if shift is emergency and was released today
                        const isEmergencyToday = shift.status === ShiftStatus.EMERGENCY &&
                            shift.releasedDate &&
                            new Date(shift.releasedDate).toISOString().split('T')[0] === today;
                        
                        const isEmergencyShift = shift.status === ShiftStatus.EMERGENCY;
                        
                        const statusColor = {
                          [ShiftStatus.ASSIGNED]: 'border-indigo-500',
                          [ShiftStatus.AVAILABLE]: 'border-green-500',
                          [ShiftStatus.EMERGENCY]: isEmergencyToday ? 'border-red-600' : 'border-red-500',
                        }[shift.status];
                        
                        return (
                          <div key={shift.id} className={`p-2 rounded-md border-l-4 ${statusColor} ${
                            isEmergencyToday
                              ? 'bg-red-100 dark:bg-red-900 animate-pulse'
                              : isEmergencyShift
                                ? 'bg-red-50 dark:bg-red-900/70'
                                : 'bg-slate-50 dark:bg-slate-700'
                          }`}>
                            <p className={`font-semibold text-sm ${
                              isEmergencyToday
                                ? 'text-red-800 dark:text-red-100'
                                : 'text-slate-800 dark:text-slate-100'
                            }`}>
                              {shift.startTime} - {shift.endTime}
                            </p>
                            {employee ? (
                              <div className="flex items-center mt-1">
                                <UserIcon className={`w-5 h-5 ${
                                  isEmergencyToday
                                    ? 'text-red-600 dark:text-red-400'
                                    : 'text-slate-400'
                                } mr-1.5`} />
                                <p className={`text-xs ${
                                  isEmergencyToday
                                    ? 'text-red-700 dark:text-red-200'
                                    : 'text-slate-600 dark:text-slate-300'
                                }`}>
                                  {employee.name}
                                </p>
                              </div>
                            ) : (
                              <p className={`text-xs ${
                                isEmergencyToday
                                  ? 'text-red-600 dark:text-red-300'
                                  : 'text-slate-500'
                              }`}>
                                {shift.status}
                              </p>
                            )}
                            {isEmergencyToday && (
                              <p className="text-xs text-red-600 dark:text-red-300 mt-1 font-semibold">
                                ⚠️ Released today - Urgent coverage needed!
                              </p>
                            )}
                          </div>
                        );
                      })}
                      {dayShifts.length === 0 && (
                        <div className="p-2 text-center">
                          <p className="text-xs text-slate-400">No shifts</p>
                        </div>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 text-sm text-slate-500">
        <p>
          Showing shifts for the week of {getWeekRange()}
        </p>
      </div>
    </div>
  );
};

export default WeeklyRosterWithDates;
