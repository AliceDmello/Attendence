export const MINIMUM_ATTENDANCE_PERCENTAGE = 75;

export function calculateAttendancePercentage(
  attendedClasses: number,
  totalClasses: number
): number {
  if (totalClasses <= 0) return 0;
  return Math.round((attendedClasses / totalClasses) * 10000) / 100;
}

export function calculateClassesCanMiss(
  attendedClasses: number,
  totalClasses: number
): number {
  if (
    totalClasses <= 0 ||
    calculateAttendancePercentage(attendedClasses, totalClasses) < MINIMUM_ATTENDANCE_PERCENTAGE
  ) {
    return 0;
  }

  return Math.max(
    0,
    Math.floor((attendedClasses * 100) / MINIMUM_ATTENDANCE_PERCENTAGE - totalClasses)
  );
}

export function calculateClassesNeededToRecover(
  attendedClasses: number,
  totalClasses: number
): number {
  if (
    totalClasses <= 0 ||
    calculateAttendancePercentage(attendedClasses, totalClasses) >= MINIMUM_ATTENDANCE_PERCENTAGE
  ) {
    return 0;
  }

  return Math.ceil(
    ((MINIMUM_ATTENDANCE_PERCENTAGE * totalClasses) - (100 * attendedClasses)) /
      (100 - MINIMUM_ATTENDANCE_PERCENTAGE)
  );
}

export function predictAttendance(
  attendedClasses: number,
  totalClasses: number,
  options: { presentClasses?: number; absentClasses?: number }
) {
  const presentClasses = options.presentClasses ?? 0;
  const absentClasses = options.absentClasses ?? 0;
  const projectedTotalClasses = totalClasses + presentClasses + absentClasses;
  const projectedAttendedClasses = attendedClasses + presentClasses;

  return {
    projectedTotalClasses,
    projectedAttendedClasses,
    attendancePercentage: calculateAttendancePercentage(
      projectedAttendedClasses,
      projectedTotalClasses
    ),
    classesCanMiss: calculateClassesCanMiss(projectedAttendedClasses, projectedTotalClasses),
    classesNeededToRecover: calculateClassesNeededToRecover(
      projectedAttendedClasses,
      projectedTotalClasses
    ),
  };
}
