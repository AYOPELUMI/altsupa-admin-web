
"use client";
import { Bell } from "lucide-react";
import { NotificationsView } from "./components/NotificationsView";
import { NotificationProvider } from "./context/notificationContext";

export default function NotificationsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <NotificationProvider>

        <NotificationsView />
      </NotificationProvider>
    </div>
  );
}