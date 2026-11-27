"use client"

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { CalendarIcon, CheckCircleIcon, XCircleIcon } from 'lucide-react';
import { RepaymnetSchedule } from '@/app/(auth)/repayments/api/get-all-repayment-schedules';
import { dateFormatter, formatDate } from '@/lib/utils';

interface ScheduleDetailsTabProps {
    isLoading: boolean;
    currentSchedule: RepaymnetSchedule | null | undefined;
}

export function ScheduleDetailsTab({ isLoading, currentSchedule }: ScheduleDetailsTabProps) {
    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CalendarIcon className="h-5 w-5" />
                        Schedule Information
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-2/3" />
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!currentSchedule) return null;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5" />
                    Schedule Information
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Schedule Date</p>
                            <p className="font-medium text-lg">{formatDate(currentSchedule.scheduleDate)}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <div className="mt-1">
                                <Badge variant={(currentSchedule.payment?.status ?? currentSchedule.isPaid ? "approved" : "pending") as any}>
                                    {currentSchedule.payment?.status ?? (currentSchedule.isPaid ? "PAID" : "PENDING")}
                                </Badge>
                            </div>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Created At</p>
                            <p className="font-medium">{dateFormatter(currentSchedule.createdAt)}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Last Updated</p>
                            <p className="font-medium">{dateFormatter(currentSchedule.updatedAt)}</p>
                        </div>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2">
                            <p className="text-sm font-medium text-muted-foreground">Archive Status</p>
                            <div className="flex items-center gap-2 mt-1">
                                {currentSchedule.isArchived ? (
                                    <>
                                        <XCircleIcon className="h-5 w-5 text-red-500" />
                                        <span className="font-medium">Archived</span>
                                        {currentSchedule.archivedAt && (
                                            <span className="text-sm text-muted-foreground">
                                                on {formatDate(currentSchedule.archivedAt)}
                                            </span>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <CheckCircleIcon className="h-5 w-5 text-green-500" />
                                        <span className="font-medium">Active</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
