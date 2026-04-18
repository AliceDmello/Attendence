import { useMemo } from "react";
import { motion } from "motion/react";
import { Activity, TrendingDown, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAttendanceRecords, useSubjects } from "../backend/liveData";
import { predictAttendance } from "../backend/attendanceMath";

export function InsightsScreen() {
  const { subjects } = useSubjects();
  const { records } = useAttendanceRecords();

  const subjectData = subjects.map((subject) => ({
    id: subject.id,
    name: subject.name.split(" ")[0],
    fullName: subject.name,
    percentage: subject.attendancePercentage,
    color: subject.color,
    totalClasses: subject.totalClasses,
    attendedClasses: subject.attendedClasses,
  }));

  const weeklyData = useMemo(() => {
    const weeks = new Map<string, { present: number; total: number }>();
    records.forEach((record) => {
      const date = new Date(`${record.date}T00:00:00`);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const key = weekStart.toISOString().slice(0, 10);
      const current = weeks.get(key) ?? { present: 0, total: 0 };
      weeks.set(key, {
        present: current.present + (record.status === "present" ? 1 : 0),
        total: current.total + 1,
      });
    });

    return Array.from(weeks.entries()).map(([week, stats], index) => ({
      week: `Week ${index + 1}`,
      date: week,
      attendance: stats.total === 0 ? 0 : Math.round((stats.present / stats.total) * 100),
    }));
  }, [records]);

  const bestSubject = subjectData.reduce((max, subject) => subject.percentage > max.percentage ? subject : max, subjectData[0]);
  const focusSubject = subjectData.reduce((min, subject) => subject.percentage < min.percentage ? subject : min, subjectData[0]);

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900">
      <div className="bg-gradient-to-br from-primary via-accent to-secondary pt-12 pb-16 px-6 rounded-b-[2rem]">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-3xl text-white mb-2">Insights</h1>
          <p className="text-white/80">Performance analytics</p>
        </motion.div>
      </div>

      <div className="px-6 -mt-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 gap-4 mb-6"
        >
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-success" />
              <p className="text-xs text-muted-foreground dark:text-gray-400">Best Subject</p>
            </div>
            <p className="text-2xl mb-1 dark:text-white">{bestSubject?.name ?? "None"}</p>
            <p className="text-sm text-success">{bestSubject?.percentage ?? 0}%</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-5 h-5 text-warning" />
              <p className="text-xs text-muted-foreground dark:text-gray-400">Needs Focus</p>
            </div>
            <p className="text-2xl mb-1 dark:text-white">{focusSubject?.name ?? "None"}</p>
            <p className="text-sm text-warning">{focusSubject?.percentage ?? 0}%</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-md mb-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-primary" />
            <h2 className="text-lg dark:text-white">Weekly Trend</h2>
          </div>
          {weeklyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="attendance" stroke="#6366f1" strokeWidth={3} dot={{ fill: "#6366f1", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-muted-foreground dark:text-gray-400">Mark attendance to see weekly trends.</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-md mb-6"
        >
          <h2 className="text-lg mb-4 dark:text-white">Subject-wise Performance</h2>
          {subjectData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={subjectData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="percentage" radius={[8, 8, 0, 0]}>
                  {subjectData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-muted-foreground dark:text-gray-400">Add subjects to see performance.</p>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mb-8">
          <h2 className="text-xl mb-4 dark:text-white">Predictions</h2>
          <div className="space-y-3">
            {subjectData.slice(0, 2).map((subject) => {
              const skipTwo = predictAttendance(subject.attendedClasses, subject.totalClasses, { absentClasses: 2 });
              const attendFive = predictAttendance(subject.attendedClasses, subject.totalClasses, { presentClasses: 5 });
              return (
                <div key={subject.id} className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md">
                  <p className="text-sm text-muted-foreground dark:text-gray-400 mb-2">{subject.fullName}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-sm dark:text-white">Skip 2</p>
                    <p className="text-lg text-destructive">{skipTwo.attendancePercentage}%</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm dark:text-white">Attend 5</p>
                    <p className="text-lg text-success">{attendFive.attendancePercentage}%</p>
                  </div>
                </div>
              );
            })}
            {subjectData.length === 0 && (
              <p className="text-sm text-muted-foreground dark:text-gray-400">Predictions appear after you add subjects.</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
