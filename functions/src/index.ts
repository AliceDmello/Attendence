import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { setGlobalOptions } from "firebase-functions/v2/options";

initializeApp();
setGlobalOptions({ maxInstances: 10, region: "asia-south1" });

const db = getFirestore();
const MINIMUM_ATTENDANCE = 75;

type AttendanceStatus = "present" | "absent";

interface AttendanceRecord {
  date: string;
  subject_id: string;
  status: AttendanceStatus;
}

interface SubjectCounters {
  total_classes: number;
  attended_classes: number;
}

function assertAttendanceStatus(value: unknown): asserts value is AttendanceStatus {
  if (value !== "present" && value !== "absent") {
    throw new Error("Invalid attendance status");
  }
}

function attendanceDelta(record: AttendanceRecord | undefined, isHoliday: boolean): SubjectCounters {
  if (!record || isHoliday) {
    return { total_classes: 0, attended_classes: 0 };
  }

  assertAttendanceStatus(record.status);

  return {
    total_classes: 1,
    attended_classes: record.status === "present" ? 1 : 0,
  };
}

function calculateAttendancePercentage(attendedClasses: number, totalClasses: number): number {
  if (totalClasses <= 0) {
    return 0;
  }

  return Math.round((attendedClasses / totalClasses) * 10000) / 100;
}

function calculateClassesCanMiss(attendedClasses: number, totalClasses: number): number {
  if (totalClasses <= 0 || calculateAttendancePercentage(attendedClasses, totalClasses) < MINIMUM_ATTENDANCE) {
    return 0;
  }

  return Math.max(0, Math.floor((attendedClasses * 100) / MINIMUM_ATTENDANCE - totalClasses));
}

function calculateClassesNeededToRecover(attendedClasses: number, totalClasses: number): number {
  if (totalClasses <= 0 || calculateAttendancePercentage(attendedClasses, totalClasses) >= MINIMUM_ATTENDANCE) {
    return 0;
  }

  return Math.ceil(((MINIMUM_ATTENDANCE * totalClasses) - (100 * attendedClasses)) / (100 - MINIMUM_ATTENDANCE));
}

async function isHoliday(date: string): Promise<boolean> {
  const holiday = await db.doc(`holidays/${date}`).get();
  return holiday.exists;
}

export const updateAttendanceCounters = onDocumentWritten(
  "users/{userId}/attendance/{attendanceDate}",
  async (event) => {
    const before = event.data?.before.exists
      ? (event.data.before.data() as AttendanceRecord)
      : undefined;
    const after = event.data?.after.exists
      ? (event.data.after.data() as AttendanceRecord)
      : undefined;

    if (!before?.subject_id && !after?.subject_id) {
      return;
    }

    const beforeDelta = attendanceDelta(before, before ? await isHoliday(before.date) : false);
    const afterDelta = attendanceDelta(after, after ? await isHoliday(after.date) : false);

    const updates = new Map<string, SubjectCounters>();
    if (before?.subject_id) {
      updates.set(before.subject_id, {
        total_classes: -beforeDelta.total_classes,
        attended_classes: -beforeDelta.attended_classes,
      });
    }

    if (after?.subject_id) {
      const current = updates.get(after.subject_id) ?? { total_classes: 0, attended_classes: 0 };
      updates.set(after.subject_id, {
        total_classes: current.total_classes + afterDelta.total_classes,
        attended_classes: current.attended_classes + afterDelta.attended_classes,
      });
    }

    const batch = db.batch();
    let hasWrites = false;
    for (const [subjectId, delta] of updates) {
      if (delta.total_classes === 0 && delta.attended_classes === 0) {
        continue;
      }

      hasWrites = true;
      batch.update(db.doc(`users/${event.params.userId}/subjects/${subjectId}`), {
        total_classes: FieldValue.increment(delta.total_classes),
        attended_classes: FieldValue.increment(delta.attended_classes),
        updated_at: FieldValue.serverTimestamp(),
      });
    }

    if (hasWrites) {
      await batch.commit();
    }
  },
);

export const calculateSubjectStats = onDocumentWritten(
  "users/{userId}/subjects/{subjectId}",
  async (event) => {
    if (!event.data?.after.exists) {
      return;
    }

    const afterRef = event.data.after.ref;
    const beforeSubject = event.data.before.exists
      ? (event.data.before.data() as Partial<SubjectCounters & { attendance_percentage?: number }>)
      : undefined;
    const subject = event.data.after.data() as SubjectCounters & {
      attendance_percentage?: number;
      classes_can_miss?: number;
      classes_needed_to_recover?: number;
    };

    const totalClasses = Math.max(0, subject.total_classes ?? 0);
    const attendedClasses = Math.max(0, Math.min(subject.attended_classes ?? 0, totalClasses));
    const attendancePercentage = calculateAttendancePercentage(attendedClasses, totalClasses);
    const classesCanMiss = calculateClassesCanMiss(attendedClasses, totalClasses);
    const classesNeededToRecover = calculateClassesNeededToRecover(attendedClasses, totalClasses);

    const computedChanged =
      subject.attendance_percentage !== attendancePercentage ||
      subject.classes_can_miss !== classesCanMiss ||
      subject.classes_needed_to_recover !== classesNeededToRecover ||
      subject.total_classes !== totalClasses ||
      subject.attended_classes !== attendedClasses;

    if (!computedChanged) {
      return;
    }

    await afterRef.set(
      {
        total_classes: totalClasses,
        attended_classes: attendedClasses,
        attendance_percentage: attendancePercentage,
        classes_can_miss: classesCanMiss,
        classes_needed_to_recover: classesNeededToRecover,
        updated_at: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    const previousTotalClasses = beforeSubject?.total_classes ?? 0;
    const previousPercentage = beforeSubject?.attendance_percentage ?? MINIMUM_ATTENDANCE;
    const crossedBelowTarget =
      totalClasses > 0 &&
      attendancePercentage < MINIMUM_ATTENDANCE &&
      (previousTotalClasses === 0 || previousPercentage >= MINIMUM_ATTENDANCE);

    if (crossedBelowTarget) {
      await db.collection(`users/${event.params.userId}/alerts`).add({
        type: "low_attendance",
        subject_id: event.params.subjectId,
        attendance_percentage: attendancePercentage,
        message: `Attendance is ${attendancePercentage}% and below the ${MINIMUM_ATTENDANCE}% target.`,
        read: false,
        created_at: FieldValue.serverTimestamp(),
      });
    }
  },
);

export const predictAttendance = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Sign in before requesting predictions.");
  }

  const subjectId = String(request.data?.subject_id ?? "");
  const absentClasses = Number(request.data?.absent_classes ?? 0);
  const presentClasses = Number(request.data?.present_classes ?? 0);

  if (!subjectId || absentClasses < 0 || presentClasses < 0) {
    throw new HttpsError("invalid-argument", "Provide subject_id and non-negative class counts.");
  }

  const subjectDoc = await db.doc(`users/${request.auth.uid}/subjects/${subjectId}`).get();
  if (!subjectDoc.exists) {
    throw new HttpsError("not-found", "Subject not found.");
  }

  const subject = subjectDoc.data() as SubjectCounters;
  const projectedTotal = (subject.total_classes ?? 0) + absentClasses + presentClasses;
  const projectedAttended = (subject.attended_classes ?? 0) + presentClasses;

  return {
    subject_id: subjectId,
    projected_total_classes: projectedTotal,
    projected_attended_classes: projectedAttended,
    projected_attendance_percentage: calculateAttendancePercentage(projectedAttended, projectedTotal),
    classes_can_miss: calculateClassesCanMiss(projectedAttended, projectedTotal),
    classes_needed_to_recover: calculateClassesNeededToRecover(projectedAttended, projectedTotal),
  };
});
