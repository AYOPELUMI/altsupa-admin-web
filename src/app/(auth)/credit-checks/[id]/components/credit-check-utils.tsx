import {
    CheckCircleIcon,
    ClockIcon,
    XCircleIcon,
    MessageCircleWarningIcon
} from 'lucide-react'





export const getStatusColor = (status: string): string => {
    const colors = {
        PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        COMPLETED: 'bg-green-100 text-green-800 border-green-200',
        REJECTED: 'bg-red-100 text-red-800 border-red-200',
        FAILED: 'bg-red-100 text-red-800 border-red-200',
        EXPIRED: 'bg-gray-100 text-gray-800 border-gray-200',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
};

export const getStatusIcon = (status: string) => {
    const icons = {
        PENDING: ClockIcon,
        COMPLETED: CheckCircleIcon,
        REJECTED: XCircleIcon,
        FAILED: XCircleIcon,
        EXPIRED: MessageCircleWarningIcon,
    };
    return icons[status as keyof typeof icons] || ClockIcon;
};
