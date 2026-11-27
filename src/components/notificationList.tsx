"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, CheckCircle, AlertTriangle, Info, XCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotificationHook } from "@/app/(auth)/notifications/hook";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { FaRegBellSlash, FaSpinner } from "react-icons/fa";


const typeIcons = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  error: XCircle,
};

const typeColors = {
  info: "text-blue-500",
  success: "text-green-500",
  warning: "text-yellow-500",
  error: "text-red-500",
};

export function NotificationsList() {
  const hook = useNotificationHook();
  const { data, isLoading } = hook;
  const [unreadCount, setUnreadCount] = useState<number>(0);
  console.log(data);
  return (
    <>
      <Popover>
        <PopoverTrigger>
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-semibold leading-none rounded-full h-5 w-5 flex items-center justify-center">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </PopoverTrigger>
        <PopoverContent className="w-100">
          <div className="w-80 max-h-96">
            <div className="flex items-center justify-between p-3 border-b">
              <h2 className="font-semibold text-sm">Notifications</h2>
              <Bell className="h-4 w-4 text-gray-500" />
            </div>
            {(data?.data ?? []).length == 0 && (
              <div className="p-4 text-center text-gray-500">
                <FaRegBellSlash className="size-10 mx-auto" />
                No Notifications yet
              </div>
            )}

            {isLoading && (
              <div className="p-4 text-center text-gray-500">
                <FaSpinner className="size-10 mx-auto animate-spin" />
                Loading notifications...
              </div>
            )}

            {/* Scrollable notification items */}
            {(data?.data ?? []).length > 0 && (
              <ScrollArea className="h-80">
                {data?.data.map((notification) => {
                  const Icon =
                    typeIcons[notification.type as keyof typeof typeIcons];
                  return (
                    <div
                      key={notification.id}
                      className={`flex items-start gap-3 p-3 hover:bg-muted transition cursor-pointer ${!notification.isRead ? "bg-blue-50/40" : ""
                        }`}
                    >

                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          {/* {mockNotification.title} */}
                        </p>
                        <p className="text-xs text-gray-500">
                          {notification.content}
                        </p>
                      </div>
                      {!notification.isRead && (
                        <span className="h-2 w-2 bg-blue-500 rounded-full mt-1" />
                      )}
                    </div>
                  );
                })}
              </ScrollArea>
            )}

            {/* Footer link to notifications page */}
            <Link
              href="/notifications"
              className="block border-t p-2 text-center text-1xl text-primary hover:underline"
            >
              View all
            </Link>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
