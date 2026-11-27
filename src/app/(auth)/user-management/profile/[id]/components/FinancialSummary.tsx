"use client"
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, FileCheck, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { CreditCheck } from '@/app/(auth)/credit-checks/api/gett-all-credit-checks';
import { TbCurrencyNaira } from "react-icons/tb";

interface FinancialSummaryProps {
    latestCreditCheck: CreditCheck | null;
    totalLoanApplications: number;
    approvedApplications: number;
    pendingApplications: number;
    totalRequestedAmount: number;
    totalApprovedAmount: number;
    eligibleAmount: number;
    creditScore: number
}

export const FinancialSummary = ({
    latestCreditCheck,
    totalLoanApplications,
    approvedApplications,
    pendingApplications,
    totalRequestedAmount,
    totalApprovedAmount,
    creditScore,
    eligibleAmount
}: FinancialSummaryProps) => {
    const getCreditScoreColor = (score: number) => {
        if (score >= 750) return "text-green-600 bg-green-50 border-green-200";
        if (score >= 650) return "text-amber-600 bg-amber-50 border-amber-200";
        return "text-red-600 bg-red-50 border-red-200";
    };

    const getCreditScoreLabel = (score: number) => {
        if (score >= 750) return "Excellent";
        if (score >= 650) return "Good";
        if (score >= 550) return "Fair";
        return "Poor";
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Credit Score Card */}
            {latestCreditCheck && (
                <Card className="bg-linear-to-r from-blue-50 to-indigo-50 border-blue-200">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-lg bg-blue-100">
                                <BarChart className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <h3 className="font-semibold">Credit Score</h3>
                                <p className="text-sm text-muted-foreground">Latest assessment</p>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border ${getCreditScoreColor(creditScore)}`}>
                                    <TrendingUp className="h-4 w-4" />
                                    <span className="font-bold text-xl">{latestCreditCheck.creditScore}</span>
                                </div>
                                <span className="text-sm font-medium">{getCreditScoreLabel(creditScore)}</span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Eligible: {formatCurrency(latestCreditCheck.eligibleAmount)}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Loan Applications Card */}
            <Card className="bg-linear-to-r from-green-50 to-emerald-50 border-green-200">
                <CardContent className="pt-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-lg bg-green-100">
                            <FileCheck className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold">Request Applications</h3>
                            <p className="text-sm text-muted-foreground">Total applications</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="font-bold text-2xl">{totalLoanApplications}</span>
                            <div className="flex gap-2">
                                <Badge variant="outline" className="bg-green-50 text-green-700">
                                    {approvedApplications} Approved
                                </Badge>
                                <Badge variant="outline" className="bg-amber-50 text-amber-700">
                                    {pendingApplications} Pending
                                </Badge>
                            </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Total facility exposure: {formatCurrency(totalRequestedAmount)}
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Financial Summary Card */}
            <Card className="bg-linear-to-r from-purple-50 to-violet-50 border-purple-200">
                <CardContent className="pt-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-lg bg-purple-100">
                            <TbCurrencyNaira className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold">Financial Summary</h3>
                            <p className="text-sm text-muted-foreground">Approved vs Facility Exposure</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="space-y-1">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Approved</span>
                                <span className="font-medium">{formatCurrency(totalApprovedAmount)}</span>
                            </div>
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-green-500 rounded-full"
                                    style={{ width: `${totalRequestedAmount > 0 ? (totalApprovedAmount / totalRequestedAmount) * 100 : 0}%` }}
                                />
                            </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {totalRequestedAmount > 0
                                ? `${((totalApprovedAmount / totalRequestedAmount) * 100).toFixed(1)}% of total facility exposure`
                                : 'No Request applications'
                            }
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
