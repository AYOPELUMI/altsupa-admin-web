import { CreditCheck } from '@/app/(auth)/credit-checks/api/gett-all-credit-checks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { dateFormatter } from '@/lib/utils';
import { format } from 'path';

import React from 'react'

const CreditScoreTrend = ({ creditChecks }: { creditChecks: CreditCheck[] }) => {
    const getCreditScoreColor = (score: number) => {
        if (score >= 750) return "text-green-600 bg-green-50 border-green-200";
        if (score >= 650) return "text-amber-600 bg-amber-50 border-amber-200";
        return "text-red-600 bg-red-50 border-red-200";
    };
    return (
        <>
            {
                creditChecks.filter((check) => check.creditScore !== null).length > 1 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Credit Score Trend</CardTitle>
                            <CardDescription>
                                Historical progression of credit scores
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    {creditChecks.filter((check) => check.creditScore !== null).slice().reverse().map((check, index) => (
                                        <div key={check.id ?? `statement-${check.statementProcessingRequestId ?? index}`} className="text-center">
                                            <div className="flex flex-col items-center">
                                                <div
                                                    className={`w-8 h-8 rounded-full flex items-center justify-center ${getCreditScoreColor(check.creditScore!)}`}
                                                >
                                                    {check.creditScore}
                                                </div>
                                                <p className="text-xs mt-2">
                                                    {dateFormatter(check.assessmentDate)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="h-1 bg-linear-to-r from-red-400 via-amber-400 to-green-400 rounded-full"></div>
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>Poor</span>
                                    <span>Fair</span>
                                    <span>Good</span>
                                    <span>Excellent</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )
            }
        </>
    )
}

export default CreditScoreTrend
