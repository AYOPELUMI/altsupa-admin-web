"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    CalendarDays,
    ChevronDown,
    ChevronUp,
    Clock,

    CheckCircle2,
    AlertCircle,
    Archive
} from 'lucide-react';
import { TbCurrencyNaira } from "react-icons/tb";

import { useState } from 'react';
import { format } from 'date-fns';
import { ScheduleGroup } from '../../repayments/api/get-loan-application-repayment-schedules';
import { RepaymnetSchedule } from '../../repayments/api/get-all-repayment-schedules';
import { formatCurrency, formatDate } from '@/lib/utils';
import { DataTable } from '@/components/datatable';
import { columns } from '../../repayments/column';
import { useDataTable } from '@/components/datatable/useDataTable';
import { useParams, useRouter } from 'next/navigation';

interface ScheduleGroupCardProps {
    group: ScheduleGroup;
    variant: 'current' | 'original' | 'archived';
}


const getPaymentStatusBadge = (schedule: RepaymnetSchedule) => {
    if (schedule.isPaid || schedule.isManualPaid) {
        return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200">Paid</Badge>;
    }
    if (schedule.paymentApprovalStatus === 'Pending') {
        return <Badge className="bg-amber-500/10 text-amber-600 border-amber-200">Pending Approval</Badge>;
    }
    if (schedule.paymentApprovalStatus === 'Declined') {
        return <Badge variant="destructive">Declined</Badge>;
    }

    const scheduleDate = new Date(schedule.scheduleDate);
    const now = new Date();
    if (scheduleDate < now) {
        return <Badge variant="destructive">Overdue</Badge>;
    }
    return <Badge variant="secondary">Upcoming</Badge>;
};

export const ScheduleGroupCard = ({ group, variant }: ScheduleGroupCardProps) => {
    const [isExpanded, setIsExpanded] = useState(variant === 'current');

    const paidSchedules = group.repaymentSchedules.filter(s => s.isPaid || s.isManualPaid);
    const pendingSchedules = group.repaymentSchedules.filter(s => !s.isPaid && !s.isManualPaid);
    const totalPaid = paidSchedules.reduce((sum, s) => sum + s.amount, 0);
    const totalPending = pendingSchedules.reduce((sum, s) => sum + s.amount, 0);
    const progressPercent = group.amount > 0 ? (totalPaid / group.amount) * 100 : 0;
    const { id } = useParams()
    const router = useRouter()

    const pagination = useDataTable();
    const {
        page,
        pageSize,
        globalSearch,
        filterBy,
        setGlobalSearch,
        setPage,
        setPageSize,
        setFilterBy,
    } = pagination

    const variantStyles = {
        current: 'border-primary/30 bg-primary/5',
        original: 'border-muted-foreground/20 bg-muted/30',
        archived: 'border-muted/50 bg-muted/10 opacity-75',
    };

    const variantBadge = {
        current: <Badge className="bg-primary text-primary-foreground">Active</Badge>,
        original: <Badge variant="outline" className="border-blue-300 text-blue-600">Original</Badge>,
        archived: <Badge variant="secondary"><Archive className="w-3 h-3 mr-1" />Archived</Badge>,
    };

    return (
        <Card className={`transition-all duration-200 ${variantStyles[variant]}`}>
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <CardTitle className="text-lg">
                                Schedule Group ID #{group.id}
                            </CardTitle>
                            {variantBadge[variant]}
                            <Badge variant="outline" className="text-xs">
                                {group.type}
                            </Badge>
                        </div>
                        <CardDescription className="flex items-center gap-4 text-sm">
                            <span className="flex items-center gap-1">
                                <CalendarDays className="w-3.5 h-3.5" />
                                Created {formatDate(group.createdAt)}
                            </span>
                            {group.archivedAt && (
                                <span className="flex items-center gap-1 text-muted-foreground">
                                    <Archive className="w-3.5 h-3.5" />
                                    Archived {formatDate(group.archivedAt)}
                                </span>
                            )}
                        </CardDescription>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="shrink-0"
                    >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </Button>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Payment Progress</span>
                        <span className="font-medium">{progressPercent.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                            className="h-full bg-emerald-500 transition-all duration-500"
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{formatCurrency(totalPaid)} paid</span>
                        <span>{formatCurrency(totalPending)} remaining</span>
                    </div>
                </div>
            </CardHeader>

            {isExpanded && (
                <CardContent className="pt-0">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                        <div className="p-3 rounded-lg bg-background border">
                            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                                <TbCurrencyNaira className="w-3.5 h-3.5" />
                                Total Amount
                            </div>
                            <div className="font-semibold">{formatCurrency(group.amount)}</div>
                        </div>
                        <div className="p-3 rounded-lg bg-background border">
                            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                                <Clock className="w-3.5 h-3.5" />
                                Schedules
                            </div>
                            <div className="font-semibold">{group.repaymentSchedules.length}</div>
                        </div>
                        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                            <div className="flex items-center gap-2 text-emerald-600 text-xs mb-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Paid
                            </div>
                            <div className="font-semibold text-emerald-700">{paidSchedules.length}</div>
                        </div>
                        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                            <div className="flex items-center gap-2 text-amber-600 text-xs mb-1">
                                <AlertCircle className="w-3.5 h-3.5" />
                                Pending
                            </div>
                            <div className="font-semibold text-amber-700">{pendingSchedules.length}</div>
                        </div>
                    </div>

                    {/* Schedule List */}
                    <div className="space-y-2">
                        <h4 className="text-sm font-medium text-muted-foreground">Repayment Schedules</h4>
                        <>
                            <DataTable
                                columns={columns}
                                data={group.repaymentSchedules || []}
                                isLoading={false}
                                paginationProps={{
                                    total: group.repaymentSchedules.length ?? 0,
                                    ...pagination
                                }}
                                onRowClick={(schedule) => {
                                    router.push(`/repayments/${schedule.id}`);
                                }}
                                tableHeader={{
                                    isSearchable: false,
                                    isExportable: true,
                                    isFilter: false,
                                    // search: pagination.globalSearch,
                                    // searchQuery(e) {
                                    //     pagination.setGlobalSearch(e);
                                    // },
                                    actionButton: <></>,
                                    filterProps: { title: `facility-request_${id}_schedules` }
                                }} />
                        </>
                    </div>
                </CardContent>
            )}
        </Card>
    );
};
