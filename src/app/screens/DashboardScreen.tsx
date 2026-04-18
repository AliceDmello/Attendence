import { motion } from "motion/react";
import { Link } from "react-router";
import { AlertTriangle, CheckCircle2, Clock, Calendar, BookOpen } from "lucide-react";
import { getAttendanceStatus, getOverallAttendance, useSubjects } from "../backend/liveData";
import { CircularProgress } from "../components/CircularProgress";

export function DashboardScreen() {
  const { subjects, loading } = useSubjects();
  const overallAttendance = getOverallAttendance(subjects);
  const isLowAttendance = overallAttendance < 75;

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary via-accent to-secondary pt-12 pb-32 px-6 rounded-b-[2rem]">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl text-white mb-2">My Attendance</h1>
          <p className="text-white/80">Track your academic progress</p>
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="px-6 -mt-24">
        {/* Overall Attendance Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8 mb-6"
        >
          <div className="flex flex-col items-center">
            <CircularProgress
              percentage={overallAttendance}
              size={160}
              strokeWidth={12}
            />
            <p className="text-muted-foreground dark:text-gray-400 mt-4">Overall Attendance</p>
          </div>
        </motion.div>

        {/* Warning Banner */}
        {isLowAttendance && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-warning/10 border-2 border-warning rounded-2xl p-4 mb-6 flex items-center gap-3"
          >
            <AlertTriangle className="w-6 h-6 text-warning flex-shrink-0" />
            <div>
              <p className="text-warning">Low Attendance Warning</p>
              <p className="text-sm text-muted-foreground">
                You need to improve your attendance
              </p>
            </div>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 gap-4 mb-8"
        >
          <Link
            to="/mark-attendance"
            className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-3">
              <CheckCircle2 className="w-6 h-6 text-primary" />
            </div>
            <p className="text-sm dark:text-white">Mark Today's</p>
            <p className="text-sm dark:text-white">Attendance</p>
          </Link>

          <Link
            to="/timetable"
            className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center mb-3">
              <Calendar className="w-6 h-6 text-secondary" />
            </div>
            <p className="text-sm dark:text-white">View</p>
            <p className="text-sm dark:text-white">Timetable</p>
          </Link>
        </motion.div>

        {/* Subject Cards */}
        <div className="mb-8">
          <h2 className="text-xl mb-4 dark:text-white">Subjects</h2>
          <div className="space-y-4">
            {loading && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md text-center text-muted-foreground dark:text-gray-400">
                Loading subjects...
              </div>
            )}
            {!loading && subjects.length === 0 && (
              <Link
                to="/add-subject"
                className="block bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md text-center"
              >
                <BookOpen className="w-10 h-10 text-primary mx-auto mb-3" />
                <p className="dark:text-white">Add your first subject</p>
                <p className="text-sm text-muted-foreground dark:text-gray-400">
                  Your attendance dashboard will appear here.
                </p>
              </Link>
            )}
            {subjects.map((subject, index) => {
              const percentage = subject.attendancePercentage;
              const status = getAttendanceStatus(percentage);

              const statusColors = {
                good: "bg-success/10 border-success text-success",
                warning: "bg-warning/10 border-warning text-warning",
                danger: "bg-destructive/10 border-destructive text-destructive",
              };

              return (
                <motion.div
                  key={subject.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                >
                  <Link
                    to={`/subject/${subject.id}`}
                    className="block bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${subject.color}20` }}
                        >
                          <Clock
                            className="w-6 h-6"
                            style={{ color: subject.color }}
                          />
                        </div>
                        <div>
                          <h3 className="font-medium dark:text-white">{subject.name}</h3>
                          <p className="text-xs text-muted-foreground dark:text-gray-400">
                            {subject.attendedClasses}/{subject.totalClasses}{" "}
                            classes
                          </p>
                        </div>
                      </div>
                      <div
                        className={`px-4 py-2 rounded-xl border-2 ${statusColors[status]}`}
                      >
                        <p className="text-sm">{percentage}%</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ delay: 0.7 + index * 0.1, duration: 0.8 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: subject.color }}
                      />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
