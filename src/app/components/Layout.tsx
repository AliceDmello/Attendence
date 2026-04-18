import { Outlet, Link, useLocation } from "react-router";
import { Home, Calendar, BarChart3, User, Clock, Plus } from "lucide-react";

export function Layout() {
  const location = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/timetable", icon: Clock, label: "Timetable" },
    { path: "/calendar", icon: Calendar, label: "Calendar" },
    { path: "/insights", icon: BarChart3, label: "Insights" },
    { path: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900 flex flex-col max-w-md mx-auto relative">
      <main className="flex-1 pb-24 overflow-y-auto">
        <Outlet />
      </main>

      {/* Floating Action Button */}
      <Link
        to="/add-subject"
        className="fixed bottom-20 right-6 w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-full shadow-lg flex items-center justify-center text-white hover:scale-110 transition-transform z-50"
      >
        <Plus className="w-6 h-6" />
      </Link>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white dark:bg-gray-800 border-t border-border dark:border-gray-700 shadow-lg">
        <div className="grid grid-cols-5 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground dark:text-gray-400 hover:text-foreground dark:hover:text-white"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px]">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
