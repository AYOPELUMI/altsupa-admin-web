"use client"

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { BuildingIcon, CreditCardIcon, BanknoteIcon } from 'lucide-react';
import { RepaymnetSchedule } from '@/app/(auth)/repayments/api/get-all-repayment-schedules';
import { dateFormatter, formatCurrency } from '@/lib/utils';

interface PaymentInfoTabProps {
    isLoading: boolean;
    currentSchedule: RepaymnetSchedule | null | undefined;
}

export function PaymentInfoTab({ isLoading, currentSchedule }: PaymentInfoTabProps) {
    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CreditCardIcon className="h-5 w-5" />
                        Payment Details
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-4 w-3/4" />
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
                    <CreditCardIcon className="h-5 w-5" />
                    Payment Details
                </CardTitle>
            </CardHeader>
            <CardContent>
                {currentSchedule?.payment ? (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Payment Reference</p>
                                <p className="font-medium font-mono">
                                    {currentSchedule.payment.paymentReference || 'N/A'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Amount</p>
                                <p className="text-2xl font-bold">
                                    {formatCurrency(currentSchedule.payment?.amount ?? 0)}
                                </p>
                            </div>
                        </div>

                        <Separator />

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Payment Method</p>
                                <div className="flex items-center gap-2 mt-1">
                                    {currentSchedule.payment.paymentMethod?.toLowerCase() === 'card' &&
                                        <CreditCardIcon className="h-4 w-4" />}
                                    {currentSchedule.payment.paymentMethod?.toLowerCase() === 'bank' &&
                                        <BuildingIcon className="h-4 w-4" />}
                                    <span>{currentSchedule.payment.paymentMethod || 'N/A'}</span>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Provider</p>
                                <p>{currentSchedule.payment.paymentProvider || 'N/A'}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Category</p>
                                <p>{currentSchedule.payment.category || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Purpose</p>
                                <p>{currentSchedule.payment.purpose || 'N/A'}</p>
                            </div>
                        </div>

                        {currentSchedule.payment.failureReason && (
                            <div className="bg-red-50 p-4 rounded-lg">
                                <p className="text-sm font-medium text-red-800">Failure Reason</p>
                                <p className="text-red-700">{currentSchedule.payment.failureReason}</p>
                            </div>
                        )}

                        <Separator />

                        <div className="grid grid-cols-3 gap-4 text-sm">
                            {currentSchedule.payment.createdAt && (
                                <div>
                                    <p className="font-medium text-muted-foreground">Created</p>
                                    <p>{dateFormatter(currentSchedule.payment.createdAt)}</p>
                                </div>
                            )}
                            {currentSchedule.payment.completedAt && (
                                <div>
                                    <p className="font-medium text-muted-foreground">Completed</p>
                                    <p>{dateFormatter(currentSchedule.payment.completedAt)}</p>
                                </div>
                            )}
                            {currentSchedule.payment.failedAt && (
                                <div>
                                    <p className="font-medium text-muted-foreground">Failed</p>
                                    <p>{dateFormatter(currentSchedule.payment.failedAt)}</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : currentSchedule?.isPaid ? (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Amount</p>
                                <p className="text-2xl font-bold">
                                    {formatCurrency(currentSchedule?.amount ?? 0)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Manual Paid</p>
                                <Badge variant={currentSchedule?.isManualPaid ? "approved" : "inactive"}>
                                    {currentSchedule?.isManualPaid ? "Manual Paid" : "Not Paid"}
                                </Badge>
                            </div>
                        </div>

                        <Separator />

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid grid-cols-3 gap-4 text-sm">
                                {currentSchedule.manualPaidAt && (
                                    <div>
                                        <p className="font-medium text-muted-foreground">Created</p>
                                        <p>{dateFormatter(currentSchedule.manualPaidAt)}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <BanknoteIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Payment Information</h3>
                        <p className="text-muted-foreground mb-4">No payment has been made for this schedule yet.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
