import { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Plus, Trash2, Save } from "lucide-react";
import { useNavigate } from "react-router";
import {
  formatDisplayTimeForSlot,
  useSubjectLookup,
  useSubjects,
  useTimetable,
  dayCodes,
} from "../backend/liveData";
import { addTimetableSlot, deleteTimetableSlot } from "../backend/services";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const timeOptions = [
  "9:00 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
];

export function EditTimetableScreen() {
  const navigate = useNavigate();
  const { subjects } = useSubjects();
  const { timetable } = useTimetable();
  const subjectLookup = useSubjectLookup(subjects);
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSlot, setNewSlot] = useState({
    subjectId: subjects[0]?.id || "",
    time: "9:00 AM",
  });

  const handleAddSlot = async () => {
    const subjectId = newSlot.subjectId || subjects[0]?.id;
    const dayOfWeek = dayCodes[selectedDay];
    if (!subjectId || !dayOfWeek || !newSlot.time) return;

    await addTimetableSlot({
      dayOfWeek,
      timeSlot: formatDisplayTimeForSlot(newSlot.time),
      subjectId,
    });
    setShowAddForm(false);
    setNewSlot({ subjectId: subjects[0]?.id || "", time: "9:00 AM" });
  };

  const daySlots = timetable.filter((slot) => slot.day === selectedDay);

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900">
      <div className="bg-gradient-to-br from-primary via-accent to-secondary pt-12 pb-16 px-6 rounded-b-[2rem]">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <button
            onClick={() => navigate(-1)}
            className="mb-6 text-white/90 hover:text-white flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <h1 className="text-3xl text-white mb-2">Edit Timetable</h1>
          <p className="text-white/80">Manage your schedule</p>
        </motion.div>
      </div>

      <div className="px-6 -mt-8 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-4 mb-6 overflow-x-auto"
        >
          <div className="flex gap-2">
            {days.map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`px-4 py-2 rounded-xl text-sm whitespace-nowrap transition-all ${
                  selectedDay === day
                    ? "bg-gradient-to-r from-primary to-secondary text-white shadow-md"
                    : "bg-muted dark:bg-gray-700 text-foreground dark:text-white hover:bg-muted/80"
                }`}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 mb-4"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg dark:text-white">{selectedDay}</h2>
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-primary text-white p-2 rounded-xl hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="border-2 border-dashed border-primary rounded-2xl p-4 mb-4"
            >
              <div className="space-y-3">
                <div>
                  <label className="block text-sm mb-2 text-muted-foreground dark:text-gray-400">
                    Subject
                  </label>
                  <select
                    value={newSlot.subjectId || subjects[0]?.id || ""}
                    onChange={(e) => setNewSlot({ ...newSlot, subjectId: e.target.value })}
                    className="w-full px-4 py-3 bg-input-background dark:bg-gray-700 dark:text-white rounded-xl border-0 focus:ring-2 focus:ring-primary outline-none"
                  >
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm mb-2 text-muted-foreground dark:text-gray-400">
                    Time
                  </label>
                  <select
                    value={newSlot.time}
                    onChange={(e) => setNewSlot({ ...newSlot, time: e.target.value })}
                    className="w-full px-4 py-3 bg-input-background dark:bg-gray-700 dark:text-white rounded-xl border-0 focus:ring-2 focus:ring-primary outline-none"
                  >
                    {timeOptions.map((time) => (
                      <option key={time}>{time}</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleAddSlot}
                    className="flex-1 bg-success text-white py-2 rounded-xl hover:bg-success/90 transition-colors"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 bg-muted dark:bg-gray-700 py-2 rounded-xl hover:bg-muted/80 dark:text-white transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          <div className="space-y-3">
            {daySlots.length > 0 ? (
              daySlots.map((slot) => {
                const subject = subjectLookup.get(slot.subjectId);
                if (!subject) return null;

                return (
                  <div
                    key={slot.id}
                    className="flex items-center gap-3 p-4 rounded-2xl border-2 dark:border-gray-600"
                    style={{ borderColor: `${subject.color}40` }}
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-xs"
                      style={{ backgroundColor: `${subject.color}20`, color: subject.color }}
                    >
                      {slot.time.split(" ")[0]}
                    </div>
                    <div className="flex-1">
                      <p className="dark:text-white">{subject.name}</p>
                      <p className="text-xs text-muted-foreground dark:text-gray-400">{slot.time}</p>
                    </div>
                    <button
                      onClick={() => deleteTimetableSlot(slot.id)}
                      className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                );
              })
            ) : (
              <p className="text-center text-muted-foreground dark:text-gray-400 py-8">
                No lectures added for this day
              </p>
            )}
          </div>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          onClick={() => navigate("/timetable")}
          className="w-full bg-gradient-to-r from-primary to-secondary text-white py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
        >
          <Save className="w-5 h-5" />
          Done
        </motion.button>
      </div>
    </div>
  );
}
