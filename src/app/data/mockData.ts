export interface Subject {
  id: string;
  name: string;
  color: string;
  totalClasses: number;
  attendedClasses: number;
  lecturesPerWeek: number;
}

export interface TimetableSlot {
  day: string;
  time: string;
  subjectId: string;
}

export interface AttendanceRecord {
  date: string;
  subjectId: string;
  status: "present" | "absent";
}

export interface Holiday {
  date: string;
  name: string;
}

export const subjects: Subject[] = [
  {
    id: "1",
    name: "Data Structures",
    color: "#6366f1",
    totalClasses: 40,
    attendedClasses: 32,
    lecturesPerWeek: 4,
  },
  {
    id: "2",
    name: "Web Development",
    color: "#a855f7",
    totalClasses: 35,
    attendedClasses: 28,
    lecturesPerWeek: 3,
  },
  {
    id: "3",
    name: "Database Systems",
    color: "#ec4899",
    totalClasses: 38,
    attendedClasses: 25,
    lecturesPerWeek: 4,
  },
  {
    id: "4",
    name: "Operating Systems",
    color: "#8b5cf6",
    totalClasses: 42,
    attendedClasses: 36,
    lecturesPerWeek: 4,
  },
  {
    id: "5",
    name: "Computer Networks",
    color: "#14b8a6",
    totalClasses: 36,
    attendedClasses: 30,
    lecturesPerWeek: 3,
  },
];

export const timetable: TimetableSlot[] = [
  { day: "Monday", time: "9:00 AM", subjectId: "1" },
  { day: "Monday", time: "10:30 AM", subjectId: "2" },
  { day: "Monday", time: "2:00 PM", subjectId: "3" },
  { day: "Tuesday", time: "9:00 AM", subjectId: "4" },
  { day: "Tuesday", time: "11:00 AM", subjectId: "1" },
  { day: "Tuesday", time: "2:00 PM", subjectId: "5" },
  { day: "Wednesday", time: "9:00 AM", subjectId: "2" },
  { day: "Wednesday", time: "11:00 AM", subjectId: "3" },
  { day: "Wednesday", time: "2:00 PM", subjectId: "4" },
  { day: "Thursday", time: "9:00 AM", subjectId: "1" },
  { day: "Thursday", time: "11:00 AM", subjectId: "5" },
  { day: "Thursday", time: "2:00 PM", subjectId: "2" },
  { day: "Friday", time: "9:00 AM", subjectId: "3" },
  { day: "Friday", time: "11:00 AM", subjectId: "4" },
  { day: "Friday", time: "2:00 PM", subjectId: "5" },
  { day: "Saturday", time: "9:00 AM", subjectId: "1" },
  { day: "Saturday", time: "11:00 AM", subjectId: "3" },
];

export const holidays: Holiday[] = [
  { date: "2026-04-15", name: "Good Friday" },
  { date: "2026-04-18", name: "Easter Saturday" },
  { date: "2026-05-01", name: "Labour Day" },
  { date: "2026-05-25", name: "Memorial Day" },
  { date: "2026-07-04", name: "Independence Day" },
];

export function getAttendancePercentage(subject: Subject): number {
  return Math.round((subject.attendedClasses / subject.totalClasses) * 100);
}

export function getOverallAttendance(subjects: Subject[]): number {
  const total = subjects.reduce((sum, s) => sum + s.totalClasses, 0);
  const attended = subjects.reduce((sum, s) => sum + s.attendedClasses, 0);
  return Math.round((attended / total) * 100);
}

export function getAttendanceStatus(
  percentage: number
): "good" | "warning" | "danger" {
  if (percentage >= 75) return "good";
  if (percentage >= 60) return "warning";
  return "danger";
}

export function calculateMissableClasses(subject: Subject): number {
  const currentPercentage = getAttendancePercentage(subject);
  if (currentPercentage <= 75) return 0;

  let missable = 0;
  let tempTotal = subject.totalClasses;
  let tempAttended = subject.attendedClasses;

  while (((tempAttended / (tempTotal + 1)) * 100) >= 75) {
    tempTotal++;
    missable++;
  }

  return missable;
}

export function calculateRequiredClasses(subject: Subject): number {
  const currentPercentage = getAttendancePercentage(subject);
  if (currentPercentage >= 75) return 0;

  let required = 0;
  let tempTotal = subject.totalClasses;
  let tempAttended = subject.attendedClasses;

  while (((tempAttended + required) / (tempTotal + required)) * 100 < 75) {
    required++;
  }

  return required;
}
