// app/notifications/components/empty-state.tsx
import { BellOff, Bell, CheckCircle, CalendarX } from "lucide-react";
import { motion } from "framer-motion";

interface EmptyStateProps {
    type: 'all' | 'unread';
}

export function EmptyState({ type }: EmptyStateProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="py-16 text-center"
        >
            <div className="mx-auto w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-6">
                {type === 'unread' ? (
                    <CheckCircle className="h-12 w-12 text-green-500" />
                ) : (
                    <CalendarX className="h-12 w-12 text-gray-400" />
                )}
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
                {type === 'unread' ? 'All caught up!' : 'No notifications found'}
            </h3>
            <p className="text-gray-500 max-w-md mx-auto mb-6">
                {type === 'unread'
                    ? 'You have read all your notifications. Great job staying on top of things!'
                    : 'There are no notifications matching your current filters. Try adjusting your search or filters.'}
            </p>
            <div className="space-y-3 text-sm text-gray-600">
                <p>📅 Notifications are grouped by:</p>
                <ul className="space-y-1 max-w-xs mx-auto">
                    <li className="flex items-center justify-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500" />
                        <span>Today</span>
                    </li>
                    <li className="flex items-center justify-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500" />
                        <span>Yesterday</span>
                    </li>
                    <li className="flex items-center justify-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-amber-500" />
                        <span>Last 7 days</span>
                    </li>
                    <li className="flex items-center justify-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gray-400" />
                        <span>Older</span>
                    </li>
                </ul>
            </div>
        </motion.div>
    );
}