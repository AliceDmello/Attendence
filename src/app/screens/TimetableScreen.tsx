import { motion } from "motion/react";
import { Link } from "react-router";
import { Clock, Edit3 } from "lucide-react";
import { useSubjectLookup, useSubjects, useTimetable } from "../backend/liveData";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function TimetableScreen() {
  const { subjects } = useSubjects();
  const { timetable } = useTimetable();
  const subjectLookup = useSubjectLookup(subjects);

  const getSubjectsForDay = (day: string) => {
    return timetable
      .filter((t) => t.day === day)
      .map((slot) => {
        const subject = subjectLookup.get(slot.subjectId);
        return { ...slot, subject };
      })
      .sort((a, b) => {
        const timeA = parseInt(a.time.split(":")[0]);
        const timeB = parseInt(b.time.split(":")[0]);
        return timeA - timeB;
      });
  };

  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary via-accent to-secondary pt-12 pb-16 px-6 rounded-b-[2rem]">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl text-white mb-2">Timetable</h1>
            <p className="text-white/80">Weekly class schedule</p>
          </div>
          <Link
            to="/edit-timetable"
            className="bg-white/20 backdrop-blur-sm p-3 rounded-xl hover:bg-white/30 transition-colors"
          >
            <Edit3 className="w-5 h-5 text-white" />
          </Link>
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="px-6 -mt-8 pb-8">
        {/* Day Cards */}
        <div className="space-y-4">
          {days.map((day, dayIndex) => {
            const daySlots = getSubjectsForDay(day);
            const isToday = day === today;

            return (
              <motion.div
                key={day}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + dayIndex * 0.05 }}
                className={`bg-white dark:bg-gray-800 rounded-3xl shadow-md overflow-hidden ${
                  isToday ? "ring-2 ring-primary" : ""
                }`}
              >
                {/* Day Header */}
                <div
                  className={`px-6 py-4 ${
                    isToday
                      ? "bg-gradient-to-r from-primary to-secondary"
                      : "bg-muted dark:bg-gray-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3
                      className={`text-lg ${
                        isToday ? "text-white" : "text-foreground dark:text-white"
                      }`}
                    >
                      {day}
                    </h3>
                    {isToday && (
                      <span className="bg-white/20 px-3 py-1 rounded-full text-xs text-white">
                        Today
                      </span>
                    )}
                  </div>
                </div>

                {/* Lectures */}
                <div className="p-5">
                  {daySlots.length > 0 ? (
                    <div className="space-y-3">
                      {daySlots.map((slot, slotIndex) => {
                        if (!slot.subject) return null;
                        return (
                          <motion.div
                            key={`${slot.day}-${slot.time}-${slotIndex}`}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + dayIndex * 0.05 + slotIndex * 0.05 }}
                            className="flex items-center gap-4 p-4 rounded-2xl border-2 border-border dark:border-gray-600 hover:shadow-md transition-all"
                            style={{ borderColor: `${slot.subject.color}40` }}
                          >
                            {/* Time Badge */}
                            <div
                              className="flex flex-col items-center justify-center w-16 h-16 rounded-xl"
                              style={{ backgroundColor: `${slot.subject.color}15` }}
                            >
                              <Clock
                                className="w-4 h-4 mb-1"
                                style={{ color: slot.subject.color }}
                              />
                              <p
                                className="text-xs"
                                style={{ color: slot.subject.color }}
                              >
                                {slot.time.split(" ")[0]}
                              </p>
                            </div>

                            {/* Subject Info */}
                            <div className="flex-1">
                              <h4 className="text-base mb-1 dark:text-white">
                                {slot.subject.name}
                              </h4>
                              <p className="text-sm text-muted-foreground dark:text-gray-400">
                                {slot.time}
                              </p>
                            </div>

                            {/* Color Indicator */}
                            <div
                              className="w-1 h-12 rounded-full"
                              style={{ backgroundColor: slot.subject.color }}
                            />
                          </motion.div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground dark:text-gray-400 py-8">
                      No lectures scheduled
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
