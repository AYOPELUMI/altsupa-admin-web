"use client";

import { ReactNode, useState } from "react";
import { useEffect } from "react";
import Navigation from "./navigation-component";
import useAuthStore from "@/store/auth";
import type { AuthUser, Company } from "@/store/auth";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Menu, ArrowLeft, User, Bell } from "lucide-react"; // lightweight icon
import { NotificationsList } from "./notificationList";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(true);
  const setUser = useAuthStore((state) => state.setUser);
  const user = useAuthStore((state) => state.user);

  const router = useRouter();

  const handleLogout = () => {
    setUser(null);
    router.push("/");
  };

  // notifications unread count from localStorage (fallback to 0)
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const pathname = usePathname();

  // Read unread count from localStorage and listen for updates from other tabs
  useEffect(() => {
    try {
      const stored = localStorage.getItem("unreadNotifications");
      const count = stored ? parseInt(stored, 10) : 0;
      setUnreadCount(Number.isNaN(count) ? 0 : count);
    } catch (e) {
      setUnreadCount(0);
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === "unreadNotifications") {
        try {
          const v = e.newValue ? parseInt(e.newValue, 10) : 0;
          setUnreadCount(Number.isNaN(v) ? 0 : v);
        } catch (err) {
          setUnreadCount(0);
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden">
      <Navigation isMenuOpen={isMenuOpen} />
      <div className="flex-1 flex flex-col bg-gray-100 overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between bg-white shadow p-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-md hover:bg-gray-100"
              aria-label="Toggle menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              onClick={() => window.history.back()}
              className="p-2 rounded-md hover:bg-gray-100"
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          </div>
          <h1 className="font-semibold text-lg">
            {pathname?.split("/")[1].toLocaleUpperCase()}
          </h1>
          <div className="flex items-center gap-3">
            {/* Notifications bell */}

            <NotificationsList />

            <button
              onClick={handleLogout}
              className="p-2 rounded-md hover:bg-red-100 text-red-600 font-semibold"
              aria-label="Logout"
            >
              Logout
            </button>
            <Link
              href="/profile"
              className="p-2 rounded-md hover:bg-gray-100 flex items-center gap-3"
              aria-label="Profile"
            >
              <User className="h-5 w-5" />
              <div>
                <span className="text-sm text-gray-600">Welcome {user?.firstName}</span>
                <p className="text-xs text-gray-600"> {user?.roles?.map((role) => role.name).join(",")}</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto p-6 text-sm">{children}</div>
      </div>
    </div>
  );
}
