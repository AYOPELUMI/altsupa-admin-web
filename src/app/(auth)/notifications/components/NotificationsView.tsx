// app/notifications/components/notifications-view.tsx
"use client";

import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, BellOff, CalendarDays, Check, ChevronDown, Filter } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatePresence, motion } from "framer-motion";
import { useNotificationHook } from "../hook";
import { NotificationFilters } from "./NotificationFilter";
import { EmptyState } from "./EmptyState";
import { NotificationList } from "./NotificationsList";
import { Input } from "@/components/ui/input";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useNotificationContext } from "../context/notificationContext";

export type DateRangeFilter = 'all' | 'today' | 'yesterday' | 'week' | 'month' | 'older';

export function NotificationsView() {
    const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
    const [showFilters, setShowFilters] = useState(false);
    const [dateRangeFilter, setDateRangeFilter] = useState<DateRangeFilter>('all');
    const [collapseAll, setCollapseAll] = useState(false);

    const { hook } = useNotificationContext();
    const { data, isLoading, pagination, actionIsLoading, readAllNotification } = hook;

    // Memoized notifications based on active tab and date range
    const filteredNotifications = useMemo(() => {
        if (!data?.data) return [];

        let filtered = data.data;

        // Filter by read status
        if (activeTab === "unread") {
            filtered = filtered.filter(notification => !notification.isRead);
        }

        // Filter by date range
        if (dateRangeFilter !== 'all') {
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            const weekAgo = new Date(today);
            weekAgo.setDate(weekAgo.getDate() - 7);
            const monthAgo = new Date(today);
            monthAgo.setMonth(monthAgo.getMonth() - 1);

            filtered = filtered.filter(notification => {
                const date = new Date(notification.createdAt);

                switch (dateRangeFilter) {
                    case 'today':
                        return date >= today;
                    case 'yesterday':
                        return date >= yesterday && date < today;
                    case 'week':
                        return date >= weekAgo;
                    case 'month':
                        return date >= monthAgo;
                    case 'older':
                        return date < monthAgo;
                    default:
                        return true;
                }
            });
        }

        return filtered;
    }, [data?.data, activeTab, dateRangeFilter]);

    // Unread count
    const unreadCount = useMemo(() => {
        return data?.data?.filter(n => !n.isRead).length || 0;
    }, [data?.data]);

    const handleMarkAllAsRead = async () => {
        await readAllNotification();
        console.log("Mark all as read");
    };

    const getDateRangeLabel = () => {
        switch (dateRangeFilter) {
            case 'today': return 'Today';
            case 'yesterday': return 'Yesterday';
            case 'week': return 'Last 7 days';
            case 'month': return 'Last 30 days';
            case 'older': return 'Older';
            default: return 'All dates';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleMarkAllAsRead}
                        disabled={unreadCount === 0 || actionIsLoading}
                        className="gap-2"
                    >
                        <Check className="h-4 w-4" />
                        Mark all as read
                    </Button>

                    <Badge variant={unreadCount > 0 ? "destructive" : "secondary"} className="px-2 py-1">
                        {unreadCount} unread
                    </Badge>

                    <div className="flex items-center gap-2 ml-2">
                        <Label htmlFor="collapse-toggle" className="text-sm text-gray-600 cursor-pointer">
                            Auto-collapse
                        </Label>
                        <Switch
                            id="collapse-toggle"
                            checked={collapseAll}
                            onCheckedChange={setCollapseAll}
                            className="scale-75"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                    {/* Date Range Filter */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="gap-2">
                                <CalendarDays className="h-4 w-4" />
                                {getDateRangeLabel()}
                                <ChevronDown className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuLabel>Date Range</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                                <DropdownMenuItem onClick={() => setDateRangeFilter('all')}>
                                    All dates
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setDateRangeFilter('today')}>
                                    Today
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setDateRangeFilter('yesterday')}>
                                    Yesterday
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setDateRangeFilter('week')}>
                                    Last 7 days
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setDateRangeFilter('month')}>
                                    Last 30 days
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setDateRangeFilter('older')}>
                                    Older
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowFilters(!showFilters)}
                        className="gap-2"
                    >
                        <Filter className="h-4 w-4" />
                        Filters
                    </Button>
                    <Input
                        placeholder="Search notifications..."
                        value={pagination.globalSearch}
                        onChange={(e) => { pagination.setGlobalSearch(e.target.value) }}
                        className="w-full sm:w-64"
                    />
                </div>
            </div>

            {/* Filters Panel */}
            <AnimatePresence>
                {showFilters && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                    >
                        <Card>
                            <CardContent className="pt-6">
                                <NotificationFilters
                                    dateRangeFilter={dateRangeFilter}
                                    onDateRangeChange={(value) => setDateRangeFilter(value)}
                                />
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <Card className="overflow-hidden border shadow-sm">
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
                    <div className="border-b">
                        <TabsList className="w-full justify-start h-auto p-0 bg-transparent">
                            <TabsTrigger
                                value="all"
                                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-6"
                            >
                                <Bell className="h-4 w-4 mr-2" />
                                All Notifications
                            </TabsTrigger>
                            <TabsTrigger
                                value="unread"
                                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-6 relative"
                            >
                                <BellOff className="h-4 w-4 mr-2" />
                                Unread
                                {unreadCount > 0 && (
                                    <Badge
                                        variant="destructive"
                                        className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
                                    >
                                        {unreadCount}
                                    </Badge>
                                )}
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="all" className="m-0">
                        <NotificationContent
                            notifications={filteredNotifications}
                            isLoading={isLoading}
                            type="all"
                            collapseAll={collapseAll}
                        />
                    </TabsContent>

                    <TabsContent value="unread" className="m-0">
                        <NotificationContent
                            notifications={filteredNotifications}
                            isLoading={isLoading}
                            type="unread"
                            collapseAll={collapseAll}
                        />
                    </TabsContent>
                </Tabs>
            </Card>
        </div>
    );
}

function NotificationContent({
    notifications,
    isLoading,
    type,
    collapseAll
}: {
    notifications: any[];
    isLoading: boolean;
    type: 'all' | 'unread';
    collapseAll: boolean;
}) {
    if (isLoading) {
        return <NotificationSkeleton />;
    }

    if (notifications.length === 0) {
        return <EmptyState type={type} />;
    }

    return <NotificationList notifications={notifications} />;
}

function NotificationSkeleton() {
    return (
        <div className="p-6 space-y-6">
            {/* Group Skeletons */}
            {Array.from({ length: 3 }).map((_, groupIndex) => (
                <div key={groupIndex} className="space-y-4">
                    {/* Group Header Skeleton */}
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-3 w-3 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="h-3 w-24" />
                            </div>
                        </div>
                        <Skeleton className="h-6 w-16" />
                    </div>

                    {/* Notification Items Skeletons */}
                    <div className="pl-8 space-y-4">
                        {Array.from({ length: 2 }).map((_, itemIndex) => (
                            <div key={itemIndex} className="flex items-start gap-4 p-4 border rounded-lg">
                                <Skeleton className="h-12 w-12 rounded-xl" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-4 w-3/4" />
                                    <Skeleton className="h-3 w-1/2" />
                                    <div className="flex gap-4">
                                        <Skeleton className="h-3 w-20" />
                                        <Skeleton className="h-3 w-16" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}