import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router";
import { motion } from "motion/react";
import { User, Mail, GraduationCap, LogOut, Settings } from "lucide-react";
import { useAuth } from "../backend/auth";
import { logout } from "../backend/services";

export function ProfileScreen() {
  const navigate = useNavigate();
  const { profile, updateSemester } = useAuth();
  const [semester, setSemester] = useState(() => String(profile?.semester ?? 1));

  useEffect(() => {
    if (profile?.semester) {
      setSemester(String(profile.semester));
    }
  }, [profile?.semester]);

  const handleSemesterChange = async (newSemester: string) => {
    setSemester(newSemester);
    await updateSemester(Number(newSemester));
  };

  const handleLogout = async () => {
    localStorage.clear();
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary via-accent to-secondary pt-12 pb-24 px-6 rounded-b-[2rem]">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl text-white mb-2">Profile</h1>
          <p className="text-white/80">Manage your account</p>
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="px-6 -mt-16">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8 mb-6"
        >
          <div className="flex flex-col items-center mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mb-4 shadow-lg">
              <User className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl mb-1 dark:text-white">{profile?.name ?? "Student"}</h2>
            <p className="text-muted-foreground dark:text-gray-400">Semester {profile?.semester ?? semester}</p>
          </div>

          {/* User Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-muted dark:bg-gray-700 rounded-xl">
              <Mail className="w-5 h-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground dark:text-gray-400">Email</p>
                <p className="text-sm dark:text-white">{profile?.email ?? "Not available"}</p>
              </div>
            </div>

            <div className="p-4 bg-muted dark:bg-gray-700 rounded-xl">
              <div className="flex items-center gap-3 mb-3">
                <GraduationCap className="w-5 h-5 text-secondary" />
                <p className="text-xs text-muted-foreground dark:text-gray-400">Current Semester</p>
              </div>
              <select
                value={semester}
                onChange={(e) => handleSemesterChange(e.target.value)}
                className="w-full bg-white dark:bg-gray-600 dark:text-white px-4 py-3 rounded-lg border-0 focus:ring-2 focus:ring-primary outline-none shadow-sm"
              >
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
                <option value="3">Semester 3</option>
                <option value="4">Semester 4</option>
                <option value="5">Semester 5</option>
                <option value="6">Semester 6</option>
                <option value="7">Semester 7</option>
                <option value="8">Semester 8</option>
              </select>
              <p className="text-xs text-muted-foreground dark:text-gray-400 mt-2">
                Changing semester will update your timetable and attendance data
              </p>
            </div>
          </div>
        </motion.div>

        {/* Settings Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-md mb-6 overflow-hidden"
        >
          <Link
            to="/settings"
            className="w-full flex items-center justify-between p-5 hover:bg-muted dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-center gap-4">
              <Settings className="w-5 h-5 text-primary" />
              <span className="dark:text-white">Settings</span>
            </div>
            <span className="text-muted-foreground dark:text-gray-400">→</span>
          </Link>
        </motion.div>

        {/* Logout Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          onClick={handleLogout}
          className="w-full bg-destructive text-white py-4 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mb-8"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </motion.button>
      </div>
    </div>
  );
}
