'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format } from 'date-fns';
import {
    User,
    FileCheck,
    CheckCircle,
    Clock,
    MessageSquare,
    AlertCircle,
    Calendar,
    Edit,
    Eye
} from 'lucide-react';
import { LoanActivity, LoanApplication } from '../api/get-all-loan-applications';
import { formatDate } from '@/lib/utils';
import { TbCurrencyNaira } from "react-icons/tb";


interface ActivitiesTabProps {
    loanRequest: LoanApplication;
}

export default function ActivitiesTab({ loanRequest }: ActivitiesTabProps) {
    const activities = loanRequest.activities || [];

    const getActivityIcon = (action: string) => {
        switch (action.toLowerCase()) {
            case 'created':
            case 'submitted':
                return <FileCheck className="h-4 w-4" />;
            case 'approved':
                return <CheckCircle className="h-4 w-4 text-green-500" />;
            case 'reviewed':
                return <Eye className="h-4 w-4 text-blue-500" />;
            case 'commented':
                return <MessageSquare className="h-4 w-4 text-gray-500" />;
            case 'rejected':
            case 'revision':
                return <AlertCircle className="h-4 w-4 text-red-500" />;
            case 'disbursed':
            case 'payment':
                return <TbCurrencyNaira className="h-4 w-4 text-purple-500" />;
            case 'status_change':
                return <Clock className="h-4 w-4 text-amber-500" />;
            case 'updated':
                return <Edit className="h-4 w-4" />;
            default:
                return <User className="h-4 w-4" />;
        }
    };

    const getActivityColor = (action: string) => {
        switch (action.toLowerCase()) {
            case 'approved':
            case 'disbursed':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'rejected':
            case 'cancelled':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'reviewed':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'submitted':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'commented':
                return 'bg-gray-100 text-gray-800 border-gray-200';
            default:
                return 'bg-amber-100 text-amber-800 border-amber-200';
        }
    };

    const getStatusBadge = (action: string) => {
        console.log({ action })
        const cleanAction = action.toLowerCase();
        if (cleanAction.includes('approve')) return 'Approved';
        if (cleanAction.includes('reject')) return 'Rejected';
        if (cleanAction.includes('submit')) return 'Submitted';
        if (cleanAction.includes('review')) return 'Under Review';
        if (cleanAction.includes('comment')) return 'Comment';
        if (cleanAction.includes('create')) return 'Created';
        return action;
    };



    const groupActivitiesByDate = () => {
        const groups: { [key: string]: LoanActivity[] } = {};

        activities.forEach(activity => {
            const date = formatDate(activity.createdAt);
            if (!groups[date]) {
                groups[date] = [];
            }
            groups[date].push(activity);
        });

        return groups;
    };

    const activityGroups = groupActivitiesByDate();

    return (
        <Card className="border shadow-sm">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Activity Timeline
                </CardTitle>
                <CardDescription>
                    Track all actions and updates for this facility application
                </CardDescription>
            </CardHeader>
            <CardContent>
                {activities.length === 0 ? (
                    <div className="text-center py-8">
                        <Clock className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No activities yet</h3>
                        <p className="text-gray-500">Activities will appear here as the application progresses.</p>
                    </div>
                ) : (
                    <ScrollArea className="h-[600px] pr-4">
                        <div className="relative">
                            {/* Timeline line */}
                            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />

                            <div className="space-y-8">
                                {Object.entries(activityGroups).map(([date, dateActivities]) => (
                                    <div key={date} className="space-y-4">
                                        <div className="relative">
                                            <div className="flex items-center">
                                                <div className="w-12 h-0.5 bg-gray-300" />
                                                <div className="px-3 py-1 bg-gray-100 rounded-full">
                                                    <span className="text-sm font-medium text-gray-700">{date}</span>
                                                </div>
                                                <div className="flex-1 h-0.5 bg-gray-300" />
                                            </div>
                                        </div>

                                        {dateActivities.map((activity, index) => {
                                            const formattedDate = formatDate(activity.createdAt);
                                            const userInitials = activity.userName
                                                .split(' ')
                                                .map(n => n[0])
                                                .join('')
                                                .toUpperCase()
                                                .slice(0, 2);

                                            return (
                                                <div key={index} className="relative flex items-start gap-4 pl-8">
                                                    {/* Timeline dot */}
                                                    <div className="absolute left-5 -translate-x-1/4 mt-2">
                                                        <div className="h-6 w-6 rounded-full bg-white border-2 border-gray-300 flex items-center justify-center">
                                                            <div className="h-2 w-2 rounded-full bg-gray-400" />
                                                        </div>
                                                    </div>

                                                    <div className="flex-shrink-0 mt-1 ml-4">
                                                        <Avatar className="h-8 w-8 border">
                                                            <AvatarFallback className="text-xs">
                                                                {userInitials}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                    </div>

                                                    <div className="flex-1 space-y-2">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div className="flex items-center gap-2">
                                                                <div className={`p-1 rounded-md ${getActivityColor(activity.action)}`}>
                                                                    {getActivityIcon(activity.action)}
                                                                </div>
                                                                <div>
                                                                    <h4 className="font-medium text-sm">{activity.userName}</h4>
                                                                </div>
                                                            </div>
                                                            <div className="text-right flex items-center">
                                                                <Badge variant={getStatusBadge(activity.action.toLocaleLowerCase()).toLocaleLowerCase() as any} >
                                                                    {getStatusBadge(activity.action.toLocaleLowerCase())}
                                                                </Badge>
                                                                <p className="text-xs text-gray-500 mt-1">{formattedDate}</p>
                                                            </div>
                                                        </div>

                                                        <div className="pl-10">
                                                            <div className="text-sm text-gray-700 mb-1">
                                                                {activity.action.charAt(0).toUpperCase() + activity.action.slice(1)}
                                                            </div>

                                                            {activity.comment && (
                                                                <Card className="bg-gray-50 border-gray-200">
                                                                    <CardContent className="p-3">
                                                                        <div className="flex items-start gap-2">
                                                                            <MessageSquare className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                                                            <p className="text-sm text-gray-600 whitespace-pre-wrap">
                                                                                {activity.comment}
                                                                            </p>
                                                                        </div>
                                                                    </CardContent>
                                                                </Card>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </ScrollArea>
                )}
            </CardContent>
        </Card>
    );
}