import { useNavigate, useParams } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft, CheckCircle, TrendingDown, TrendingUp, XCircle } from "lucide-react";
import { CircularProgress } from "../components/CircularProgress";
import { predictAttendance } from "../backend/attendanceMath";
import { useSubjects } from "../backend/liveData";
import { markAttendance } from "../backend/services";

export function SubjectDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { subjects, loading } = useSubjects();
  const subject = subjects.find((subjectItem) => subjectItem.id === id);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading subject...</p>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Subject not found</p>
      </div>
    );
  }

  const percentage = subject.attendancePercentage;
  const skipTwoPrediction = predictAttendance(subject.attendedClasses, subject.totalClasses, {
    absentClasses: 2,
  });
  const attendFivePrediction = predictAttendance(subject.attendedClasses, subject.totalClasses, {
    presentClasses: 5,
  });
  const today = new Date().toISOString().slice(0, 10);

  const handleMark = async (status: "present" | "absent") => {
    await markAttendance({ date: today, subjectId: subject.id, status });
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900">
      <div
        className="pt-12 pb-24 px-6 rounded-b-[2rem]"
        style={{
          background: `linear-gradient(135deg, ${subject.color} 0%, ${subject.color}dd 100%)`,
        }}
      >
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <button
            onClick={() => navigate(-1)}
            className="mb-6 text-white/90 hover:text-white flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <h1 className="text-3xl text-white mb-2">{subject.name}</h1>
          <p className="text-white/80">{subject.lecturesPerWeek} lectures per week</p>
        </motion.div>
      </div>

      <div className="px-6 -mt-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8 mb-6"
        >
          <div className="flex flex-col items-center mb-6">
            <CircularProgress percentage={percentage} size={140} strokeWidth={10} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-muted dark:bg-gray-700 rounded-2xl p-4 text-center">
              <p className="text-2xl mb-1 dark:text-white">{subject.totalClasses}</p>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Total Classes</p>
            </div>
            <div className="bg-muted dark:bg-gray-700 rounded-2xl p-4 text-center">
              <p className="text-2xl mb-1 dark:text-white">{subject.attendedClasses}</p>
              <p className="text-sm text-muted-foreground dark:text-gray-400">Attended</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-2 gap-4 mb-6"
        >
          <button
            onClick={() => handleMark("present")}
            className="bg-success text-white py-4 rounded-2xl shadow-md hover:shadow-lg transition-shadow flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            Present
          </button>
          <button
            onClick={() => handleMark("absent")}
            className="bg-destructive text-white py-4 rounded-2xl shadow-md hover:shadow-lg transition-shadow flex items-center justify-center gap-2"
          >
            <XCircle className="w-5 h-5" />
            Absent
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <h2 className="text-xl mb-4 dark:text-white">Smart Insights</h2>

          {percentage >= 75 ? (
            <div className="bg-success/10 border-2 border-success rounded-2xl p-5 mb-4">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-6 h-6 text-success flex-shrink-0 mt-1" />
                <div>
                  <p className="text-success mb-1">You're doing great!</p>
                  <p className="text-sm text-muted-foreground">
                    You can miss up to {subject.classesCanMiss} lecture
                    {subject.classesCanMiss !== 1 ? "s" : ""} and still maintain 75% attendance.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-warning/10 border-2 border-warning rounded-2xl p-5 mb-4">
              <div className="flex items-start gap-3">
                <TrendingDown className="w-6 h-6 text-warning flex-shrink-0 mt-1" />
                <div>
                  <p className="text-warning mb-1">Need to improve</p>
                  <p className="text-sm text-muted-foreground">
                    Attend the next {subject.classesNeededToRecover} lecture
                    {subject.classesNeededToRecover !== 1 ? "s" : ""} to reach 75% attendance.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-md">
            <h3 className="text-sm text-muted-foreground dark:text-gray-400 mb-3">What if...</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <p className="text-sm dark:text-white">Skip 2 classes</p>
                <p className="text-sm dark:text-white">{skipTwoPrediction.attendancePercentage}%</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-sm dark:text-white">Attend next 5 classes</p>
                <p className="text-sm text-success dark:text-white">{attendFivePrediction.attendancePercentage}%</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
