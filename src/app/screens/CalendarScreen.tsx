import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, PartyPopper } from "lucide-react";
import { useAttendanceRecords, useHolidays } from "../backend/liveData";

const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function CalendarScreen() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const startOfMonth = toIsoDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1));
  const endOfMonth = toIsoDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0));
  const { holidays } = useHolidays();
  const { records } = useAttendanceRecords(startOfMonth, endOfMonth);

  const attendanceByDate = useMemo(() => {
    const grouped = new Map<string, { present: number; total: number }>();
    records.forEach((record) => {
      const current = grouped.get(record.date) ?? { present: 0, total: 0 };
      grouped.set(record.date, {
        present: current.present + (record.status === "present" ? 1 : 0),
        total: current.total + 1,
      });
    });
    return grouped;
  }, [records]);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  };

  const getDateString = (day: number) =>
    `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const isHoliday = (day: number | null) => {
    if (!day) return false;
    return holidays.some((holiday) => holiday.date === getDateString(day));
  };

  const getHolidayName = (day: number | null) => {
    if (!day) return null;
    return holidays.find((holiday) => holiday.date === getDateString(day))?.name;
  };

  const isWeekend = (dayIndex: number) => dayIndex === 0 || dayIndex === 6;

  const getAttendanceStatus = (day: number | null) => {
    if (!day || isHoliday(day)) return null;
    const stats = attendanceByDate.get(getDateString(day));
    if (!stats) return null;
    return stats.present === stats.total ? "present" : "absent";
  };

  const days = getDaysInMonth(currentDate);
  const upcomingHolidays = holidays
    .filter((holiday) => new Date(`${holiday.date}T00:00:00`) >= new Date())
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900">
      <div className="bg-gradient-to-br from-primary via-accent to-secondary pt-12 pb-16 px-6 rounded-b-[2rem]">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-3xl text-white mb-2">Calendar</h1>
          <p className="text-white/80">Track attendance & holidays</p>
        </motion.div>
      </div>

      <div className="px-6 -mt-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
              className="p-2 hover:bg-muted dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 dark:text-white" />
            </button>
            <h2 className="text-xl dark:text-white">
              {months[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <button
              onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
              className="p-2 hover:bg-muted dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5 dark:text-white" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-3">
            {daysOfWeek.map((day) => (
              <div key={day} className="text-center text-xs text-muted-foreground dark:text-gray-400 py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {days.map((day, index) => {
              const holiday = day && isHoliday(day);
              const holidayName = day && getHolidayName(day);
              const weekend = day && isWeekend(index % 7);
              const status = getAttendanceStatus(day);

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.01 }}
                  className={`aspect-square rounded-lg text-sm flex items-center justify-center transition-all relative group ${
                    !day
                      ? "invisible"
                      : holiday
                      ? "bg-warning/20 text-warning dark:bg-warning/30"
                      : weekend
                      ? "bg-muted/50 text-muted-foreground dark:bg-gray-700 dark:text-gray-400"
                      : status === "present"
                      ? "bg-success text-white"
                      : status === "absent"
                      ? "bg-destructive text-white"
                      : "hover:bg-muted dark:text-white dark:hover:bg-gray-700"
                  }`}
                >
                  {day}
                  {holidayName && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                      {holidayName}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md mb-6"
        >
          <h3 className="text-sm mb-3 dark:text-white">Legend</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-success rounded-lg" />
              <p className="text-sm dark:text-gray-300">Present</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-destructive rounded-lg" />
              <p className="text-sm dark:text-gray-300">Absent</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-warning/20 border-2 border-warning rounded-lg" />
              <p className="text-sm dark:text-gray-300">Holiday</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-muted/50 dark:bg-gray-700 rounded-lg" />
              <p className="text-sm dark:text-gray-300">Weekend</p>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mb-8">
          <h2 className="text-xl mb-4 dark:text-white">Upcoming Holidays</h2>
          <div className="space-y-3">
            {upcomingHolidays.map((holiday, index) => (
              <motion.div
                key={holiday.date}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-md flex items-center gap-4"
              >
                <div className="w-12 h-12 bg-warning/20 rounded-xl flex items-center justify-center">
                  <PartyPopper className="w-5 h-5 text-warning" />
                </div>
                <div className="flex-1">
                  <p className="dark:text-white">{holiday.name}</p>
                  <p className="text-xs text-muted-foreground dark:text-gray-400">
                    {new Date(`${holiday.date}T00:00:00`).toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </motion.div>
            ))}
            {upcomingHolidays.length === 0 && (
              <p className="text-sm text-muted-foreground dark:text-gray-400">No upcoming holidays.</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
