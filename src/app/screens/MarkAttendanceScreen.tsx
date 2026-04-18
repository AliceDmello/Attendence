import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, CheckCircle, XCircle, Calendar } from "lucide-react";
import { useNavigate } from "react-router";
import { markAttendance } from "../backend/services";
import { useHolidays, useSubjectLookup, useSubjects, useTimetable } from "../backend/liveData";

export function MarkAttendanceScreen() {
  const navigate = useNavigate();
  const today = new Date();
  const isoDate = today.toISOString().slice(0, 10);
  const dayName = today.toLocaleDateString("en-US", { weekday: "long" });
  const { subjects } = useSubjects();
  const { timetable } = useTimetable();
  const { holidays } = useHolidays();
  const subjectLookup = useSubjectLookup(subjects);
  const isHoliday = holidays.some((holiday) => holiday.date === isoDate);

  const todaySlots = isHoliday ? [] : timetable.filter((slot) => slot.day === dayName);
  const todaySubjects = todaySlots.map((slot) => {
    const subject = subjectLookup.get(slot.subjectId);
    return { ...slot, subject };
  });

  const [attendance, setAttendance] = useState<Record<string, "present" | "absent" | null>>(
    todaySubjects.reduce((acc, slot) => ({ ...acc, [slot.subjectId]: null }), {})
  );

  useEffect(() => {
    setAttendance(todaySubjects.reduce((acc, slot) => ({ ...acc, [slot.subjectId]: null }), {}));
  }, [todaySubjects.length]);

  const handleMark = (subjectId: string, status: "present" | "absent") => {
    setAttendance((prev) => ({ ...prev, [subjectId]: status }));
  };

  const handleSave = async () => {
    const allMarked = Object.values(attendance).every((status) => status !== null);
    if (!allMarked) {
      alert("Please mark attendance for all lectures");
      return;
    }
    await Promise.all(
      Object.entries(attendance).map(([subjectId, status]) =>
        status ? markAttendance({ date: isoDate, subjectId, status }) : Promise.resolve()
      )
    );
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary via-accent to-secondary pt-12 pb-24 px-6 rounded-b-[2rem]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <button
            onClick={() => navigate(-1)}
            className="mb-6 text-white/90 hover:text-white flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <h1 className="text-3xl text-white mb-2">Mark Attendance</h1>
          <p className="text-white/80">{dayName}, {today.toLocaleDateString("en-US", { month: "long", day: "numeric" })}</p>
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="px-6 -mt-16 pb-8">
        {todaySubjects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-12 text-center"
          >
            <Calendar className="w-16 h-16 text-muted-foreground dark:text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl mb-2 dark:text-white">No lectures today</h2>
            <p className="text-muted-foreground dark:text-gray-400">Enjoy your day off!</p>
          </motion.div>
        ) : (
          <>
            {todaySubjects.map((slot, index) => {
              if (!slot.subject) return null;
              const status = attendance[slot.subjectId];

              return (
                <motion.div
                  key={`${slot.subjectId}-${slot.time}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 mb-4"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
                      style={{ backgroundColor: `${slot.subject.color}20`, color: slot.subject.color }}
                    >
                      {slot.time.split(":")[0]}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg dark:text-white">{slot.subject.name}</h3>
                      <p className="text-sm text-muted-foreground dark:text-gray-400">{slot.time}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleMark(slot.subjectId, "present")}
                      className={`py-4 rounded-2xl transition-all flex items-center justify-center gap-2 ${
                        status === "present"
                          ? "bg-success text-white shadow-lg scale-105"
                          : "bg-success/10 text-success hover:bg-success/20"
                      }`}
                    >
                      <CheckCircle className="w-5 h-5" />
                      Present
                    </button>
                    <button
                      onClick={() => handleMark(slot.subjectId, "absent")}
                      className={`py-4 rounded-2xl transition-all flex items-center justify-center gap-2 ${
                        status === "absent"
                          ? "bg-destructive text-white shadow-lg scale-105"
                          : "bg-destructive/10 text-destructive hover:bg-destructive/20"
                      }`}
                    >
                      <XCircle className="w-5 h-5" />
                      Absent
                    </button>
                  </div>
                </motion.div>
              );
            })}

            {/* Save Button */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              onClick={handleSave}
              className="w-full bg-gradient-to-r from-primary to-secondary text-white py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all mt-4"
            >
              Save Attendance
            </motion.button>
          </>
        )}
      </div>
    </div>
  );
}
