import { useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft, BookOpen, Calendar, Save } from "lucide-react";
import { addSubject } from "../backend/services";

const colorOptions = [
  "#6366f1",
  "#a855f7",
  "#ec4899",
  "#8b5cf6",
  "#14b8a6",
  "#f59e0b",
  "#ef4444",
  "#10b981",
];

export function AddSubjectScreen() {
  const navigate = useNavigate();
  const [subjectName, setSubjectName] = useState("");
  const [lecturesPerWeek, setLecturesPerWeek] = useState("3");
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await addSubject({
        subjectName,
        lecturesPerWeek: Number(lecturesPerWeek),
        color: selectedColor,
      });
      navigate("/");
    } catch (subjectError) {
      setError(subjectError instanceof Error ? subjectError.message : "Unable to save subject");
    } finally {
      setSaving(false);
    }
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
          <h1 className="text-3xl text-white mb-2">Add Subject</h1>
          <p className="text-white/80">Create a new subject</p>
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="px-6 -mt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Subject Name */}
            <div>
              <label className="block text-sm mb-2 text-muted-foreground dark:text-gray-400">
                Subject Name
              </label>
              <div className="relative">
                <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder="e.g., Data Structures"
                  className="w-full pl-12 pr-4 py-3.5 bg-input-background dark:bg-gray-700 dark:text-white rounded-xl border-0 focus:ring-2 focus:ring-primary outline-none transition-all"
                  required
                />
              </div>
            </div>

            {/* Lectures Per Week */}
            <div>
              <label className="block text-sm mb-2 text-muted-foreground dark:text-gray-400">
                Lectures Per Week
              </label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={lecturesPerWeek}
                  onChange={(e) => setLecturesPerWeek(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-input-background dark:bg-gray-700 dark:text-white rounded-xl border-0 focus:ring-2 focus:ring-primary outline-none transition-all"
                  required
                />
              </div>
            </div>

            {/* Color Selection */}
            <div>
              <label className="block text-sm mb-3 text-muted-foreground dark:text-gray-400">
                Choose Color
              </label>
              <div className="grid grid-cols-4 gap-3">
                {colorOptions.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`aspect-square rounded-xl transition-all ${
                      selectedColor === color
                        ? "ring-4 ring-primary/50 scale-110"
                        : "hover:scale-105"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Preview */}
            <div className="bg-muted dark:bg-gray-700 rounded-2xl p-5">
              <p className="text-xs text-muted-foreground dark:text-gray-400 mb-3">Preview</p>
              <div
                className="p-4 rounded-xl"
                style={{ backgroundColor: `${selectedColor}15` }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${selectedColor}30` }}
                  >
                    <BookOpen className="w-6 h-6" style={{ color: selectedColor }} />
                  </div>
                  <div>
                    <p className="dark:text-white">{subjectName || "Subject Name"}</p>
                    <p className="text-xs text-muted-foreground dark:text-gray-400">
                      {lecturesPerWeek} lectures/week
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-gradient-to-r from-primary to-secondary text-white py-4 rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              {saving ? "Saving..." : "Save Subject"}
            </button>
            {error && <p className="text-sm text-destructive text-center">{error}</p>}
          </form>
        </motion.div>
      </div>
    </div>
  );
}
