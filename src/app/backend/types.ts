export type AttendanceStatus = "present" | "absent";
export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";
export type HolidayType = "public" | "college";

export interface UserProfile {
  name: string;
  email: string;
  semester: number;
  created_at: Date;
  updated_at?: Date;
}

export interface SubjectDocument {
  subject_id: string;
  subject_name: string;
  lectures_per_week: number;
  total_classes: number;
  attended_classes: number;
  attendance_percentage: number;
  classes_can_miss: number;
  classes_needed_to_recover: number;
  color: string;
  created_at: Date;
  updated_at?: Date;
}

export interface AttendanceRecordDocument {
  date: string;
  subject_id: string;
  status: AttendanceStatus;
  created_at: Date;
  updated_at?: Date;
}

export interface TimetableSlotDocument {
  slot_id?: string;
  day_of_week: DayOfWeek;
  time_slot: string;
  subject_id: string;
  created_at: Date;
  updated_at?: Date;
}

export interface HolidayDocument {
  date: string;
  name: string;
  type: HolidayType;
  created_at: Date;
  updated_at?: Date;
}
