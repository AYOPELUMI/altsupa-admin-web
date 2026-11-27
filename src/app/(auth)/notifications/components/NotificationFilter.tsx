// app/notifications/components/notification-filters.tsx
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { FilterX, Calendar } from "lucide-react";
import { DateRangeFilter } from "./NotificationsView";

interface NotificationFiltersProps {
    dateRangeFilter?: DateRangeFilter;
    onDateRangeChange?: (value: DateRangeFilter) => void;
}

export function NotificationFilters({
    dateRangeFilter = 'all',
    onDateRangeChange
}: NotificationFiltersProps) {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h4 className="font-semibold text-lg">Filter Notifications</h4>
                <Button variant="ghost" size="sm" className="gap-2">
                    <FilterX className="h-4 w-4" />
                    Clear all filters
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Date Range Filter */}
                <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Date Range
                    </Label>
                    <Select value={dateRangeFilter} onValueChange={onDateRangeChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select date range" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All dates</SelectItem>
                            <SelectItem value="today">Today</SelectItem>
                            <SelectItem value="yesterday">Yesterday</SelectItem>
                            <SelectItem value="week">Last 7 days</SelectItem>
                            <SelectItem value="month">Last 30 days</SelectItem>
                            <SelectItem value="older">Older than 30 days</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Type Filter */}
                <div className="space-y-2">
                    <Label>Type</Label>
                    <Select defaultValue="all">
                        <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All types</SelectItem>
                            <SelectItem value="system">System</SelectItem>
                            <SelectItem value="user">User</SelectItem>
                            <SelectItem value="alert">Alert</SelectItem>
                            <SelectItem value="update">Update</SelectItem>
                            <SelectItem value="reminder">Reminder</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Priority Filter */}
                <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select defaultValue="all">
                        <SelectTrigger>
                            <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All priorities</SelectItem>
                            <SelectItem value="urgent">Urgent</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Sort Order */}
                <div className="space-y-2">
                    <Label>Sort By</Label>
                    <Select defaultValue="newest">
                        <SelectTrigger>
                            <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">Newest first</SelectItem>
                            <SelectItem value="oldest">Oldest first</SelectItem>
                            <SelectItem value="priority">Priority</SelectItem>
                            <SelectItem value="unread">Unread first</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Toggle Filters */}
            <div className="flex flex-wrap items-center gap-4 pt-4 border-t">
                <div className="flex items-center space-x-2">
                    <Switch id="unread-only" />
                    <Label htmlFor="unread-only" className="cursor-pointer font-normal">
                        Show unread only
                    </Label>
                </div>

                <div className="flex items-center space-x-2">
                    <Switch id="urgent-only" />
                    <Label htmlFor="urgent-only" className="cursor-pointer font-normal">
                        Urgent notifications only
                    </Label>
                </div>

                <div className="flex items-center space-x-2">
                    <Switch id="with-message" />
                    <Label htmlFor="with-message" className="cursor-pointer font-normal">
                        With message only
                    </Label>
                </div>

                <div className="flex items-center space-x-2">
                    <Switch id="group-by-date" defaultChecked />
                    <Label htmlFor="group-by-date" className="cursor-pointer font-normal">
                        Group by date
                    </Label>
                </div>
            </div>
        </div>
    );
}