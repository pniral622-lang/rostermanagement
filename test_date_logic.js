// Test script to verify the date filtering logic
const today = new Date("2025-09-15T10:00:00"); // Monday, September 15, 2025
console.log("Today:", today.toDateString());

// Calculate start of current week (Monday)
const currentDay = today.getDay();
const daysToMonday = currentDay === 0 ? 6 : currentDay - 1; // If Sunday (0), go back 6 days, otherwise go back (day - 1) days
const startOfWeek = new Date(today);
startOfWeek.setDate(today.getDate() - daysToMonday);
startOfWeek.setHours(0, 0, 0, 0);

// Calculate end of current week (Sunday)
const endOfWeek = new Date(startOfWeek);
endOfWeek.setDate(startOfWeek.getDate() + 6);
endOfWeek.setHours(23, 59, 59, 999);

console.log("Week range:", startOfWeek.toDateString(), "to", endOfWeek.toDateString());

// Test shift dates
const testDates = [
  new Date("2025-09-15T07:00:00"), // Today (Monday)
  new Date("2025-09-16T07:00:00"), // Tomorrow (Tuesday)
  new Date("2025-09-14T07:00:00"), // Yesterday (Sunday)
  new Date("2025-09-20T07:00:00"), // Next Saturday
  new Date("2025-09-01T07:00:00"), // Previous month
];

testDates.forEach((shiftDate, index) => {
  // Normalize both dates to compare just the date part (not time)
  const shiftDateNormalized = new Date(shiftDate.getFullYear(), shiftDate.getMonth(), shiftDate.getDate());
  const todayDateNormalized = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  // Include shifts for this week and future dates
  // Also explicitly include today's shifts to make sure they're never filtered out
  const isThisWeekOrFuture = shiftDate >= startOfWeek;
  const isToday = shiftDateNormalized.getTime() === todayDateNormalized.getTime();
  const shouldInclude = isThisWeekOrFuture || isToday;
  
  console.log(`Shift ${index + 1} (${shiftDate.toDateString()}): ${shouldInclude ? 'Included' : 'Filtered out'} (isThisWeekOrFuture: ${isThisWeekOrFuture}, isToday: ${isToday})`);
});