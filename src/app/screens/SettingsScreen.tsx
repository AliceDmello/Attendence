import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Moon, Sun, Bell, Shield, Info } from "lucide-react";
import { useNavigate } from "react-router";

export function SettingsScreen() {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true";
  });
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("darkMode", "true");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("darkMode", "false");
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary via-accent to-secondary pt-12 pb-16 px-6 rounded-b-[2rem]">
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
          <h1 className="text-3xl text-white mb-2">Settings</h1>
          <p className="text-white/80">Customize your experience</p>
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="px-6 -mt-8 pb-8">
        {/* Appearance Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 mb-6"
        >
          <h2 className="text-lg mb-4 dark:text-white">Appearance</h2>

          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between p-4 bg-muted dark:bg-gray-700 rounded-2xl">
            <div className="flex items-center gap-3">
              {darkMode ? (
                <Moon className="w-5 h-5 text-primary" />
              ) : (
                <Sun className="w-5 h-5 text-warning" />
              )}
              <div>
                <p className="dark:text-white">Dark Mode</p>
                <p className="text-xs text-muted-foreground dark:text-gray-400">
                  {darkMode ? "Dark theme enabled" : "Light theme enabled"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`relative w-14 h-8 rounded-full transition-colors ${
                darkMode ? "bg-primary" : "bg-gray-300"
              }`}
            >
              <motion.div
                animate={{ x: darkMode ? 24 : 2 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-md"
              />
            </button>
          </div>
        </motion.div>

        {/* Notifications Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 mb-6"
        >
          <h2 className="text-lg mb-4 dark:text-white">Notifications</h2>

          <div className="space-y-3">
            {/* Push Notifications */}
            <div className="flex items-center justify-between p-4 bg-muted dark:bg-gray-700 rounded-2xl">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-primary" />
                <div>
                  <p className="dark:text-white">Push Notifications</p>
                  <p className="text-xs text-muted-foreground dark:text-gray-400">
                    Attendance reminders
                  </p>
                </div>
              </div>
              <button
                onClick={() => setNotifications(!notifications)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  notifications ? "bg-primary" : "bg-gray-300"
                }`}
              >
                <motion.div
                  animate={{ x: notifications ? 24 : 2 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-md"
                />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Privacy Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-md mb-6 overflow-hidden"
        >
          <button className="w-full flex items-center justify-between p-5 hover:bg-muted dark:hover:bg-gray-700 transition-colors">
            <div className="flex items-center gap-4">
              <Shield className="w-5 h-5 text-primary" />
              <span className="dark:text-white">Privacy & Security</span>
            </div>
            <span className="text-muted-foreground dark:text-gray-400">→</span>
          </button>
        </motion.div>

        {/* About Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden"
        >
          <button className="w-full flex items-center justify-between p-5 hover:bg-muted dark:hover:bg-gray-700 transition-colors">
            <div className="flex items-center gap-4">
              <Info className="w-5 h-5 text-primary" />
              <span className="dark:text-white">About AttendX</span>
            </div>
            <span className="text-muted-foreground dark:text-gray-400">→</span>
          </button>
        </motion.div>

        {/* Version Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center mt-8 text-sm text-muted-foreground dark:text-gray-400"
        >
          <p>AttendX v1.0.0</p>
          <p className="text-xs mt-1">© 2026 All rights reserved</p>
        </motion.div>
      </div>
    </div>
  );
}
