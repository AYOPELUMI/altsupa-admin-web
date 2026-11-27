"use client"

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { FileTextIcon } from 'lucide-react';
import Link from 'next/link';
import { RepaymnetSchedule } from '@/app/(auth)/repayments/api/get-all-repayment-schedules';
import { formatCurrency } from '@/lib/utils';

interface LoanDetailsTabProps {
    isLoading: boolean;
    loanApplication: RepaymnetSchedule['loanApplication'] | null | undefined;
}

export function LoanDetailsTab({ isLoading, loanApplication }: LoanDetailsTabProps) {
    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileTextIcon className="h-5 w-5" />
                        Request Application Details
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

    if (!loanApplication) return null;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <FileTextIcon className="h-5 w-5" />
                    Request Application Details
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    <Link href={`/facility-requests/${loanApplication.id}`}>
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Application Number</p>
                                <p className="font-medium text-lg">{loanApplication.applicationNumber}</p>
                            </div>
                            <Badge variant="outline">ID: {loanApplication.id}</Badge>
                        </div>
                    </Link>

                    <Separator />

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Purchase Amount</p>
                            <p className="text-xl font-bold">
                                {formatCurrency(loanApplication.purchaseAmount)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Customer Equity</p>
                            <p className="text-xl font-bold">
                                {formatCurrency(loanApplication.equityContributionAmount)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Facility Amount</p>
                            <p className="text-xl font-bold text-blue-600">
                                {formatCurrency(loanApplication.requestedAmount)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Approved Amount</p>
                            <p className="text-xl font-bold text-green-600">
                                {formatCurrency(loanApplication.approvedAmount)}
                            </p>
                        </div>
                    </div>

                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Status</p>
                        <div className="mt-1">
                            <Badge variant={loanApplication.status.toLocaleLowerCase() as any}>
                                {loanApplication.status}
                            </Badge>
                        </div>
                    </div>

                    <div className="pt-4">
                        <Link href={`/facility-requests/${loanApplication.id}`} className="w-full">
                            <div className="w-full inline-flex justify-center items-center px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md text-sm font-medium cursor-pointer transition-colors">
                                View Full Request Details
                            </div>
                        </Link>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
