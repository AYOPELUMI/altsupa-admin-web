// app/notifications/components/notification-list.tsx
"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, ExternalLink, MoreVertical, Clock, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { AppNotification } from "../api/get-all-notification";
import { formatDistanceToNow } from "date-fns/formatDistanceToNow";
import { useNotificationHook } from "../hook";
import { useNotificationContext } from "../context/notificationContext";

interface NotificationListProps {
    notifications: AppNotification[];
}

export function NotificationList({ notifications }: NotificationListProps) {
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const { hook } = useNotificationContext()

    const getPriorityColor = (priority?: string) => {
        switch (priority?.toLowerCase()) {
            case "high":
                return "text-red-600 bg-red-50 border-red-200";
            case "medium":
                return "text-amber-600 bg-amber-50 border-amber-200";
            case "low":
                return "text-blue-600 bg-blue-50 border-blue-200";
            default:
                return "text-gray-600 bg-gray-50 border-gray-200";
        }
    };

    const getTypeIcon = (type?: string) => {
        switch (type?.toLowerCase()) {
            case "success":
                return "🎉";
            case "warning":
                return "⚠️";
            case "error":
                return "❌";
            case "info":
                return "ℹ️";
            default:
                return "🔔";
        }
    };

    return (
        <div className="divide-y">
            <AnimatePresence>
                {notifications.map((notification, index) => (
                    <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{
                            duration: 0.3,
                            delay: index * 0.05,
                            ease: "easeOut"
                        }}
                    >
                        <Card
                            className={cn(
                                "border-0 rounded-none shadow-none transition-all duration-200 hover:bg-gray-50/50",
                                !notification.isRead && "bg-blue-50/50 hover:bg-blue-50",
                                expandedId === notification.id && "bg-gray-50"
                            )}
                            onClick={() => setExpandedId(
                                expandedId === notification.id ? null : notification.id
                            )}
                        >
                            <CardContent className="p-4">
                                <div className="flex items-start gap-4">
                                    {/* Icon */}
                                    <div className={cn(
                                        "flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center text-lg",
                                        !notification.isRead ? "bg-primary/10" : "bg-gray-100"
                                    )}>
                                        {getTypeIcon(notification.type)}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <h4 className={cn(
                                                        "font-semibold text-sm",
                                                        !notification.isRead && "text-gray-900"
                                                    )}>
                                                        {notification.content}
                                                    </h4>
                                                    {notification.priority && (
                                                        <Badge
                                                            variant="outline"
                                                            className={cn(
                                                                "text-xs font-normal",
                                                                getPriorityColor(notification.priority)
                                                            )}
                                                        >
                                                            {notification.priority}
                                                        </Badge>
                                                    )}
                                                </div>

                                                {notification.message && (
                                                    <AnimatePresence>
                                                        {expandedId === notification.id && (
                                                            <motion.p
                                                                initial={{ opacity: 0, height: 0 }}
                                                                animate={{ opacity: 1, height: "auto" }}
                                                                exit={{ opacity: 0, height: 0 }}
                                                                className="text-sm text-gray-600 mt-2"
                                                            >
                                                                {notification.message}
                                                            </motion.p>
                                                        )}
                                                    </AnimatePresence>
                                                )}

                                                {/* Metadata */}
                                                <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="h-3 w-3" />
                                                        {formatDistanceToNow(new Date(notification.createdAt), {
                                                            addSuffix: true
                                                        })}
                                                    </div>
                                                    {notification.sender && (
                                                        <div className="flex items-center gap-1">
                                                            <User className="h-3 w-3" />
                                                            {notification.sender}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                                {!notification.isRead && (
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-8 w-8 p-0"
                                                        title="Mark as read"
                                                        onClick={() => hook.readNotification(notification.id)}
                                                        disabled={hook.actionIsLoading}
                                                    >
                                                        <Check className="h-4 w-4" />
                                                    </Button>
                                                )}
                                                {/* <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="h-8 w-8 p-0"
                                                    title="View details"
                                                >
                                                    <ExternalLink className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="h-8 w-8 p-0"
                                                    title="More options"
                                                >
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button> */}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}