import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { auth, db, functions } from "./firebaseApp";
import type {
  AttendanceStatus,
  DayOfWeek,
  SubjectDocument,
  TimetableSlotDocument,
  UserProfile,
} from "./types";

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("User must be signed in.");
  return uid;
}

function convertDates<T extends Record<string, unknown>>(data: T): T {
  const converted = { ...data };
  for (const [key, value] of Object.entries(converted)) {
    if (value instanceof Timestamp) {
      converted[key as keyof T] = value.toDate() as T[keyof T];
    }
  }
  return converted;
}

export async function signUpWithEmail(input: {
  name: string;
  email: string;
  password: string;
  semester: number;
}) {
  const credential = await createUserWithEmailAndPassword(auth, input.email, input.password);
  await updateProfile(credential.user, { displayName: input.name });

  await setDoc(doc(db, "users", credential.user.uid), {
    name: input.name,
    email: input.email,
    semester: input.semester,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });

  return credential.user;
}

export function loginWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function logout() {
  return signOut(auth);
}

export async function addSubject(input: {
  subjectName: string;
  lecturesPerWeek: number;
  color: string;
}) {
  const uid = requireUid();
  const subjectRef = doc(collection(db, "users", uid, "subjects"));

  await setDoc(subjectRef, {
    subject_id: subjectRef.id,
    subject_name: input.subjectName,
    lectures_per_week: input.lecturesPerWeek,
    total_classes: 0,
    attended_classes: 0,
    attendance_percentage: 0,
    classes_can_miss: 0,
    classes_needed_to_recover: 0,
    color: input.color,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });

  return subjectRef.id;
}

export function updateSubject(
  subjectId: string,
  input: Partial<Pick<SubjectDocument, "subject_name" | "lectures_per_week" | "color">>
) {
  const uid = requireUid();
  return updateDoc(doc(db, "users", uid, "subjects", subjectId), {
    ...input,
    updated_at: serverTimestamp(),
  });
}

export function deleteSubject(subjectId: string) {
  const uid = requireUid();
  return deleteDoc(doc(db, "users", uid, "subjects", subjectId));
}

export async function listSubjects(): Promise<SubjectDocument[]> {
  const uid = requireUid();
  const snapshot = await getDocs(query(collection(db, "users", uid, "subjects"), orderBy("created_at")));
  return snapshot.docs.map((subject) => convertDates(subject.data()) as SubjectDocument);
}

export async function markAttendance(input: {
  date: string;
  subjectId: string;
  status: AttendanceStatus;
}) {
  const uid = requireUid();
  const attendanceId = `${input.date}_${input.subjectId}`;

  await setDoc(doc(db, "users", uid, "attendance", attendanceId), {
    date: input.date,
    subject_id: input.subjectId,
    status: input.status,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
}

export async function addTimetableSlot(input: {
  dayOfWeek: DayOfWeek;
  timeSlot: string;
  subjectId: string;
}) {
  const uid = requireUid();
  const slotRef = doc(collection(db, "users", uid, "timetable"));

  await setDoc(slotRef, {
    day_of_week: input.dayOfWeek,
    time_slot: input.timeSlot,
    subject_id: input.subjectId,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });

  return slotRef.id;
}

export function updateTimetableSlot(
  slotId: string,
  input: Partial<Pick<TimetableSlotDocument, "day_of_week" | "time_slot" | "subject_id">>
) {
  const uid = requireUid();
  return updateDoc(doc(db, "users", uid, "timetable", slotId), {
    ...input,
    updated_at: serverTimestamp(),
  });
}

export function deleteTimetableSlot(slotId: string) {
  const uid = requireUid();
  return deleteDoc(doc(db, "users", uid, "timetable", slotId));
}

export async function getScheduleForDay(dayOfWeek: DayOfWeek): Promise<TimetableSlotDocument[]> {
  const uid = requireUid();
  const snapshot = await getDocs(
    query(
      collection(db, "users", uid, "timetable"),
      where("day_of_week", "==", dayOfWeek),
      orderBy("time_slot")
    )
  );

  return snapshot.docs.map((slot) => convertDates(slot.data()) as TimetableSlotDocument);
}

export async function getTodaysAttendanceSuggestions(date: Date = new Date()) {
  const dayMap = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
  const dayOfWeek = dayMap[date.getDay()];
  if (dayOfWeek === "Sun") return [];

  const isoDate = date.toISOString().slice(0, 10);
  const holidaySnapshot = await getDocs(
    query(collection(db, "holidays"), where("date", "==", isoDate))
  );

  if (!holidaySnapshot.empty) {
    return [];
  }

  return getScheduleForDay(dayOfWeek);
}

export async function getOverallAttendancePercentage() {
  const subjects = await listSubjects();
  const totals = subjects.reduce(
    (acc, subject) => ({
      total: acc.total + subject.total_classes,
      attended: acc.attended + subject.attended_classes,
    }),
    { total: 0, attended: 0 }
  );

  if (totals.total === 0) return 0;
  return Math.round((totals.attended / totals.total) * 10000) / 100;
}

export async function getWeeklyAttendanceTrend(weeksBack = 6) {
  const uid = requireUid();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - weeksBack * 7);

  const snapshot = await getDocs(
    query(
      collection(db, "users", uid, "attendance"),
      where("date", ">=", startDate.toISOString().slice(0, 10)),
      orderBy("date")
    )
  );

  const weeks = new Map<string, { present: number; total: number }>();

  snapshot.docs.forEach((record) => {
    const data = record.data() as { date: string; status: AttendanceStatus };
    const date = new Date(`${data.date}T00:00:00`);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    const key = weekStart.toISOString().slice(0, 10);
    const current = weeks.get(key) ?? { present: 0, total: 0 };
    weeks.set(key, {
      present: current.present + (data.status === "present" ? 1 : 0),
      total: current.total + 1,
    });
  });

  return Array.from(weeks.entries()).map(([weekStart, stats]) => ({
    weekStart,
    attendancePercentage: stats.total === 0 ? 0 : Math.round((stats.present / stats.total) * 10000) / 100,
  }));
}

export async function requestAttendancePrediction(input: {
  subjectId: string;
  absentClasses?: number;
  presentClasses?: number;
}) {
  const predictAttendanceFunction = httpsCallable(functions, "predictAttendance");
  const result = await predictAttendanceFunction({
    subject_id: input.subjectId,
    absent_classes: input.absentClasses ?? 0,
    present_classes: input.presentClasses ?? 0,
  });

  return result.data;
}

export type { UserProfile };
