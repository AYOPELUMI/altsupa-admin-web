import { Clock, Eye, CheckCircle, XCircle } from 'lucide-react';
import { TbCurrencyNaira } from "react-icons/tb";

export const statusConfig = {
    pending: {
        label: 'Pending',
        color: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
        icon: Clock
    },
    'under-review': {
        label: 'Under Review',
        color: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
        icon: Eye
    },
    approved: {
        label: 'Approved',
        color: 'bg-green-100 text-green-800 hover:bg-green-100',
        icon: CheckCircle
    },
    rejected: {
        label: 'Rejected',
        color: 'bg-red-100 text-red-800 hover:bg-red-100',
        icon: XCircle
    },
    disbursed: {
        label: 'Disbursed',
        color: 'bg-purple-100 text-purple-800 hover:bg-purple-100',
        icon: TbCurrencyNaira
    }
};

// Helper function to get status config
export const getStatusConfig = (status: string) => {
    const statusKey = status.toLowerCase().replace(' ', '-') as keyof typeof statusConfig;
    return statusConfig[statusKey] || statusConfig.pending;
};

// Helper function to get file icon based on file type
export const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();

    if (extension === 'pdf') {
        return 'pdf';
    } else if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(extension || '')) {
        return 'image';
    }
    return 'document';
};