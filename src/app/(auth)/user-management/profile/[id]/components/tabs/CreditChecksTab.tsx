"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart,  RefreshCw, TrendingUp, CheckCircle } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { CreditCheck } from '@/app/(auth)/credit-checks/api/gett-all-credit-checks';
import { CreditCheckCard } from '../cards/CreditCheckCard';
import CreditScoreTrend from '../cards/CreditScoreTrend';
import Link from 'next/link';

interface CreditChecksTabProps {
    creditChecks: CreditCheck[];
    isLoading: boolean;
    hasCreditChecks: boolean;
    latestCreditCheck: CreditCheck | null;
    totalCreditChecks: number;
    onRefresh: () => Promise<void>;
    userId: string | number;
    eligibleAmount: number;
    creditScore: number;
    email: string

}

export const CreditChecksTab = ({
    creditChecks,
    isLoading,
    hasCreditChecks,
    latestCreditCheck,
    totalCreditChecks,
    onRefresh,
    userId,
    eligibleAmount,
    creditScore,
    email
}: CreditChecksTabProps) => {
    const getCreditScoreColor = (score: number) => {
        if (score >= 750) return "text-green-600 bg-green-50 border-green-200";
        if (score >= 650) return "text-amber-600 bg-amber-50 border-amber-200";
        return "text-red-600 bg-red-50 border-red-200";
    };

    const runCreditCheckButton = (
        <Button>
            <Link href={`/user-management/profile/${userId}/credit-check?email=${email}`}>
                Run Credit Check
            </Link>
        </Button>
    );

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                        <CardContent className="pt-6">
                            <div className="space-y-3">
                                <Skeleton className="h-5 w-48" />
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {[...Array(4)].map((_, j) => (
                                        <div key={j} className="space-y-2">
                                            <Skeleton className="h-4 w-20" />
                                            <Skeleton className="h-6 w-full" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    if (!hasCreditChecks) {
        return (
            <div className="text-center py-12 space-y-4 bg-white">
                <div className="p-4 rounded-full bg-muted inline-flex">
                    <BarChart className="h-12 w-12 text-muted-foreground" />
                </div>
                <div>
                    <h4 className="font-semibold text-lg mb-2">No Credit Checks Found</h4>
                    <p className="text-muted-foreground">
                        This user hasn't undergone any credit assessments yet.
                    </p>
                </div>
                {runCreditCheckButton}
            </div>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Credit Check History</CardTitle>
                <CardDescription>
                    Complete history of credit assessments and scores
                </CardDescription>
            </CardHeader>
            <CardContent>

                <div className="space-y-6">
                    {/* Credit Checks Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center">
                                    <p className="text-sm text-muted-foreground mb-2">Average Credit Score</p>
                                    <div className="flex items-center justify-center gap-2">
                                        <TrendingUp className="h-5 w-5 text-primary" />
                                        <span className="text-2xl font-bold">
                                            {creditScore}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center">
                                    <p className="text-sm text-muted-foreground mb-2">Total Eligible Amount</p>
                                    <div className="flex items-center justify-center gap-2">
                                        <span className="text-2xl font-bold">
                                            {formatCurrency(eligibleAmount ?? 0)}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center">
                                    <p className="text-sm text-muted-foreground mb-2">Completed Checks</p>
                                    <div className="flex items-center justify-center gap-2">
                                        <CheckCircle className="h-5 w-5 text-green-600" />
                                        <span className="text-2xl font-bold">
                                            {creditChecks.filter(check => check.status === 'COMPLETED').length}
                                        </span>
                                        <span className="text-sm text-muted-foreground">/ {totalCreditChecks}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Credit Checks List */}
                    <div className="space-y-4">
                        <div className='flex justify-end'>
                            {runCreditCheckButton}
                        </div>
                        <h3 className="font-semibold text-lg">Recent Credit Checks</h3>
                        {creditChecks.map((creditCheck, index) => (
                            <CreditCheckCard
                                key={creditCheck.id ?? `statement-${creditCheck.statementProcessingRequestId ?? index}`}
                                creditCheck={creditCheck}
                                isLatest={index === 0}
                            />
                        ))}
                    </div>

                    {/* Credit Score Trend */}
                    {creditChecks.length > 1 && (
                        <CreditScoreTrend creditChecks={creditChecks} />
                    )}
                </div>
            </CardContent>
        </Card>);
};
