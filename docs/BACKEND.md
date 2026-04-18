# Smart Attendance Tracker Backend

This backend uses Firebase Authentication, Cloud Firestore, and Cloud Functions. Data is scoped per signed-in user so reads and writes stay small as the app grows.

## Firestore Collections

```text
users/{uid}
  name: string
  email: string
  semester: number
  created_at: timestamp
  updated_at: timestamp

users/{uid}/subjects/{subjectId}
  subject_id: string
  subject_name: string
  lectures_per_week: number
  total_classes: number
  attended_classes: number
  attendance_percentage: number
  classes_can_miss: number
  classes_needed_to_recover: number
  color: string
  created_at: timestamp
  updated_at: timestamp

users/{uid}/attendance/{yyyy-mm-dd_subjectId}
  date: string
  subject_id: string
  status: "present" | "absent"
  created_at: timestamp
  updated_at: timestamp

users/{uid}/timetable/{slotId}
  day_of_week: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat"
  time_slot: "HH:mm"
  subject_id: string
  created_at: timestamp
  updated_at: timestamp

users/{uid}/alerts/{alertId}
  type: string
  subject_id: string
  attendance_percentage: number
  message: string
  read: boolean
  created_at: timestamp

holidays/{yyyy-mm-dd}
  date: string
  name: string
  type: "public" | "college"
  created_at: timestamp
  updated_at: timestamp
```

## API Logic

Client-side service functions live in `src/app/backend/services.ts`.

- `signUpWithEmail` creates the Firebase Auth account and writes `users/{uid}`.
- `loginWithEmail` and `logout` wrap Firebase Authentication.
- `addSubject`, `updateSubject`, and `deleteSubject` manage user subjects.
- `markAttendance` writes one attendance document per subject per date. Cloud Functions update class totals.
- `addTimetableSlot`, `updateTimetableSlot`, `deleteTimetableSlot`, and `getScheduleForDay` manage weekly schedules.
- `getTodaysAttendanceSuggestions` returns today's timetable slots and skips holidays.
- `getOverallAttendancePercentage`, `getWeeklyAttendanceTrend`, and `requestAttendancePrediction` support analytics.

## Cloud Function Logic

`updateAttendanceCounters` triggers on attendance create, update, or delete:

- Skips records on dates found in `holidays/{date}`.
- Adds or subtracts `total_classes` and `attended_classes` when attendance changes.
- Handles moving an attendance record from one subject to another.

`calculateSubjectStats` triggers on subject writes:

- Computes `attendance_percentage`.
- Computes `classes_can_miss` using the 75% rule.
- Computes `classes_needed_to_recover` when a subject falls below 75%.
- Creates an unread alert if the subject is below the 75% target.

`predictAttendance` is a callable function:

- Input: `subject_id`, `absent_classes`, `present_classes`.
- Output: projected totals, projected percentage, classes that can be missed, and classes needed to recover.

## Security Model

Rules live in `firebase/firestore.rules`.

- Users can only read and write their own `users/{uid}` tree.
- Subject counters and computed fields are initialized by the client but only updated by Cloud Functions after creation.
- Attendance writes are validated to one ISO date document with status `present` or `absent`.
- Timetable writes are limited to Monday through Saturday and `HH:mm` slots.
- Holidays are readable by signed-in users and writable only by users with an `admin` custom claim.

## Indexing

Indexes live in `firebase/firestore.indexes.json`.

- Attendance by `subject_id` and `date`.
- Attendance by `date` and `subject_id`.
- Timetable by `day_of_week` and `time_slot`.
- Alerts by `read` and `created_at`.

## Environment Variables

Create a local `.env` file for the Vite app:

```text
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

## Deploy

```bash
npm install
cd functions
npm install
cd ..
npm run firebase:deploy
```
