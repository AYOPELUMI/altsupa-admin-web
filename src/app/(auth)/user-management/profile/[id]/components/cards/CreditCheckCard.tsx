"use client"
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock3,  Eye, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { dateFormatter, formatCurrency } from '@/lib/utils';
import { CreditCheck } from '@/app/(auth)/credit-checks/api/gett-all-credit-checks';
import { getCreditCheckStageLabel } from '@/app/(auth)/credit-checks/api/credit-check-types';
import { StatementDownloadButton } from '@/app/(auth)/credit-checks/components/StatementDownloadButton';

interface CreditCheckCardProps {
    creditCheck: CreditCheck;
    isLatest: boolean;
}

export const CreditCheckCard = ({ creditCheck, isLatest }: CreditCheckCardProps) => {
    const getCreditScoreColor = (score: number | null) => {
        if (score === null) return "text-gray-600 bg-gray-50 border-gray-200";
        if (score >= 750) return "text-green-600 bg-green-50 border-green-200";
        if (score >= 650) return "text-amber-600 bg-amber-50 border-amber-200";
        return "text-red-600 bg-red-50 border-red-200";
    };

    return (
        <Card className={`${isLatest ? 'border-blue-300 bg-blue-50/50' : ''}`}>
            <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <h4 className="font-semibold">
                                {creditCheck.id !== null
                                    ? `Credit Assessment #${creditCheck.id}`
                                    : `Statement Processing #${creditCheck.statementProcessingRequestId ?? "-"}`}
                            </h4>
                            {isLatest && (
                                <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                                    Latest
                                </Badge>
                            )}
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <p className="text-sm text-muted-foreground">Assessment Date</p>
                                <p className="font-medium flex items-center gap-1">
                                    <Calendar className="h-4 w-4" />
                                    {dateFormatter(creditCheck.assessmentDate)}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">Credit Score</p>
                                <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-md ${getCreditScoreColor(creditCheck.creditScore)}`}>
                                    <TrendingUp className="h-3 w-3" />
                                    <span className="font-bold">{creditCheck.creditScore ?? "N/A"}</span>
                                </div>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">Eligible Amount</p>
                                <p className="font-medium flex items-center gap-1">
                                    {formatCurrency(creditCheck.eligibleAmount)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Current Stage</p>
                                <p className="font-medium">{getCreditCheckStageLabel(creditCheck.currentStage)}</p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">Status</p>
                                <Badge
                                    variant={creditCheck.status === 'COMPLETED' ? 'completed' : 'pending'}
                                >
                                    {creditCheck.status === 'COMPLETED' ? 'Completed' : 'Pending'}
                                </Badge>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col items-end space-y-2">
                        {(creditCheck.expiryDate || creditCheck.unusedExpiresAt) && (
                            <div className="text-right">
                                <p className="text-sm text-muted-foreground">{creditCheck.expiryDate ? 'Expired At' : 'Use Before'}</p>
                                <p className="font-medium flex items-center gap-1 justify-end">
                                    <Clock3 className="h-4 w-4" />
                                    {dateFormatter(creditCheck.expiryDate ?? creditCheck.unusedExpiresAt ?? undefined)}
                                </p>
                            </div>
                        )}
                        <Badge variant={creditCheck.isExpired ? 'destructive' : creditCheck.isUsed ? 'completed' : 'pending'}>
                            {creditCheck.isExpired ? 'Expired' : creditCheck.isUsed ? 'Used' : 'Unused'}
                        </Badge>
                        {creditCheck.id !== null && (
                            <Button asChild variant="ghost" size="sm">
                                <Link href={`/credit-checks/${creditCheck.id}`} className='flex items-center gap-2'>
                                    <Eye className="h-4 w-4 mr-2" />
                                    View Details
                                </Link>
                            </Button>
                        )}
                        {creditCheck.statementProcessingRequestId !== null && (
                            <StatementDownloadButton requestId={creditCheck.statementProcessingRequestId} />
                        )}
                    </div>
                </div>

                {/* Additional Info */}
                <div className="mt-4 pt-4 border-t grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-muted-foreground">Created</p>
                        <p>{dateFormatter(creditCheck.createdAt)}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">Last Updated</p>
                        <p>{dateFormatter(creditCheck.updatedAt)}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
