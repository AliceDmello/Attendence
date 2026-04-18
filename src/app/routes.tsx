import { createBrowserRouter, Navigate, Outlet } from "react-router";
import { Layout } from "./components/Layout";
import { useAuth } from "./backend/auth";
import { LoginScreen } from "./screens/LoginScreen";
import { SignupScreen } from "./screens/SignupScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { SubjectDetailScreen } from "./screens/SubjectDetailScreen";
import { TimetableScreen } from "./screens/TimetableScreen";
import { CalendarScreen } from "./screens/CalendarScreen";
import { AddSubjectScreen } from "./screens/AddSubjectScreen";
import { InsightsScreen } from "./screens/InsightsScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { MarkAttendanceScreen } from "./screens/MarkAttendanceScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { EditTimetableScreen } from "./screens/EditTimetableScreen";

function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background dark:bg-gray-900 flex items-center justify-center">
        <p className="text-muted-foreground dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function PublicRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background dark:bg-gray-900 flex items-center justify-center">
        <p className="text-muted-foreground dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  return user ? <Navigate to="/" replace /> : <Outlet />;
}

export const router = createBrowserRouter([
  {
    Component: PublicRoute,
    children: [
      {
        path: "/login",
        Component: LoginScreen,
      },
      {
        path: "/signup",
        Component: SignupScreen,
      },
    ],
  },
  {
    Component: ProtectedRoute,
    children: [
      {
        path: "/",
        Component: Layout,
        children: [
          { index: true, Component: DashboardScreen },
          { path: "subject/:id", Component: SubjectDetailScreen },
          { path: "timetable", Component: TimetableScreen },
          { path: "calendar", Component: CalendarScreen },
          { path: "insights", Component: InsightsScreen },
          { path: "profile", Component: ProfileScreen },
          { path: "add-subject", Component: AddSubjectScreen },
          { path: "mark-attendance", Component: MarkAttendanceScreen },
          { path: "settings", Component: SettingsScreen },
          { path: "edit-timetable", Component: EditTimetableScreen },
        ],
      },
    ],
  },
]);
