import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { auth, db } from "./firebaseApp";
import type {
  AttendanceRecordDocument,
  DayOfWeek,
  HolidayDocument,
  SubjectDocument,
  TimetableSlotDocument,
} from "./types";

export interface SubjectView {
  id: string;
  name: string;
  color: string;
  totalClasses: number;
  attendedClasses: number;
  lecturesPerWeek: number;
  attendancePercentage: number;
  classesCanMiss: number;
  classesNeededToRecover: number;
}

export interface TimetableSlotView {
  id: string;
  day: string;
  dayOfWeek: DayOfWeek;
  time: string;
  subjectId: string;
}

export interface HolidayView {
  date: string;
  name: string;
  type: string;
}

export interface AttendanceRecordView {
  id: string;
  date: string;
  subjectId: string;
  status: "present" | "absent";
}

const dayNames: Record<DayOfWeek, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
};

export const dayCodes: Record<string, DayOfWeek> = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
};

export function toDayCode(dayName: string): DayOfWeek | null {
  return dayCodes[dayName] ?? null;
}

export function formatTimeSlotForDisplay(timeSlot: string): string {
  const [hourText, minute] = timeSlot.split(":");
  const hour = Number(hourText);
  if (!Number.isFinite(hour)) return timeSlot;
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minute} ${suffix}`;
}

export function formatDisplayTimeForSlot(displayTime: string): string {
  const match = displayTime.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return displayTime;
  const hour = Number(match[1]);
  const minute = match[2];
  const suffix = match[3].toUpperCase();
  const hour24 = suffix === "PM" && hour !== 12 ? hour + 12 : suffix === "AM" && hour === 12 ? 0 : hour;
  return `${String(hour24).padStart(2, "0")}:${minute}`;
}

function mapSubject(data: SubjectDocument): SubjectView {
  return {
    id: data.subject_id,
    name: data.subject_name,
    color: data.color,
    totalClasses: data.total_classes,
    attendedClasses: data.attended_classes,
    lecturesPerWeek: data.lectures_per_week,
    attendancePercentage: data.attendance_percentage,
    classesCanMiss: data.classes_can_miss,
    classesNeededToRecover: data.classes_needed_to_recover,
  };
}

function mapSlot(id: string, data: TimetableSlotDocument): TimetableSlotView {
  return {
    id,
    day: dayNames[data.day_of_week],
    dayOfWeek: data.day_of_week,
    time: formatTimeSlotForDisplay(data.time_slot),
    subjectId: data.subject_id,
  };
}

export function useSubjects() {
  const [subjects, setSubjects] = useState<SubjectView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      setSubjects([]);
      setLoading(false);
      return;
    }

    return onSnapshot(query(collection(db, "users", uid, "subjects"), orderBy("created_at")), (snapshot) => {
      setSubjects(snapshot.docs.map((doc) => mapSubject(doc.data() as SubjectDocument)));
      setLoading(false);
    });
  }, [auth.currentUser?.uid]);

  return { subjects, loading };
}

export function useTimetable() {
  const [timetable, setTimetable] = useState<TimetableSlotView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      setTimetable([]);
      setLoading(false);
      return;
    }

    return onSnapshot(query(collection(db, "users", uid, "timetable"), orderBy("day_of_week"), orderBy("time_slot")), (snapshot) => {
      setTimetable(snapshot.docs.map((doc) => mapSlot(doc.id, doc.data() as TimetableSlotDocument)));
      setLoading(false);
    });
  }, [auth.currentUser?.uid]);

  return { timetable, loading };
}

export function useHolidays() {
  const [holidays, setHolidays] = useState<HolidayView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onSnapshot(query(collection(db, "holidays"), orderBy("date")), (snapshot) => {
      setHolidays(snapshot.docs.map((doc) => {
        const data = doc.data() as HolidayDocument;
        return { date: data.date, name: data.name, type: data.type };
      }));
      setLoading(false);
    });
  }, []);

  return { holidays, loading };
}

export function useAttendanceRecords(startDate?: string, endDate?: string) {
  const [records, setRecords] = useState<AttendanceRecordView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      setRecords([]);
      setLoading(false);
      return;
    }

    const constraints = [orderBy("date")];
    const attendanceQuery =
      startDate && endDate
        ? query(
            collection(db, "users", uid, "attendance"),
            where("date", ">=", startDate),
            where("date", "<=", endDate),
            ...constraints
          )
        : query(collection(db, "users", uid, "attendance"), ...constraints);

    return onSnapshot(attendanceQuery, (snapshot) => {
      setRecords(snapshot.docs.map((doc) => {
        const data = doc.data() as AttendanceRecordDocument;
        return {
          id: doc.id,
          date: data.date,
          subjectId: data.subject_id,
          status: data.status,
        };
      }));
      setLoading(false);
    });
  }, [endDate, startDate]);

  return { records, loading };
}

export function getAttendanceStatus(percentage: number): "good" | "warning" | "danger" {
  if (percentage >= 75) return "good";
  if (percentage >= 60) return "warning";
  return "danger";
}

export function getOverallAttendance(subjects: SubjectView[]): number {
  const totals = subjects.reduce(
    (acc, subject) => ({
      total: acc.total + subject.totalClasses,
      attended: acc.attended + subject.attendedClasses,
    }),
    { total: 0, attended: 0 }
  );

  if (totals.total === 0) return 0;
  return Math.round((totals.attended / totals.total) * 100);
}

export function useSubjectLookup(subjects: SubjectView[]) {
  return useMemo(() => new Map(subjects.map((subject) => [subject.id, subject])), [subjects]);
}
