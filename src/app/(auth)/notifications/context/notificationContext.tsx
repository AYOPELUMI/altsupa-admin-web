"use client";

import { createContext, use, useContext, useState } from "react";
import { AppNotification } from "../api/get-all-notification";
import { useNotificationHook } from "../hook";

// Define the shape of the context
interface NotificationContextType {
  notifications: AppNotification[];
  setNotifications: React.Dispatch<React.SetStateAction<AppNotification[]>>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  selected: AppNotification | null;
  setCentralState: React.Dispatch<React.SetStateAction<AppNotification | null>>;
  hook: ReturnType<typeof useNotificationHook>;
}

// Create the context
const NotificationContext = createContext<NotificationContextType | null>(null);

// Provider
export const NotificationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selected, setCentralState] = useState<AppNotification | null>(null);
  const hook = useNotificationHook();

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        setNotifications,
        loading,
        setLoading,
        selected,
        setCentralState,
        hook
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

// Custom hook (safe to use anywhere inside the provider)
export const useNotificationContext = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotificationContext must be used within a NotificationProvider"
    );
  }
  return context;
};
