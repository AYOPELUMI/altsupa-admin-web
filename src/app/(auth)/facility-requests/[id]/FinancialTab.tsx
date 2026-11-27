'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, AlertCircle, Landmark } from 'lucide-react';
import { formatCurrency, dateFormatter } from '@/lib/utils';
import { getStatusConfig } from './status-config';
import { LoanApplication } from '../api/get-all-loan-applications';

interface FinancialTabProps {
    loanRequest: LoanApplication;
}

export default function FinancialTab({ loanRequest }: FinancialTabProps) {
    const statusInfo = getStatusConfig(loanRequest.status);

    const calculateTotalItemsPrice = () => {
        if (!loanRequest.loanApplicationItems || loanRequest.loanApplicationItems.length === 0) {
            return 0;
        }
        return loanRequest.loanApplicationItems.reduce((total, item) => total + item.totalPrice, 0);
    };

    const totalItemsPrice = calculateTotalItemsPrice();

    return (
        <>
        <Card>
            <CardHeader>
                <CardTitle>Financial Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Loan Terms */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Facility Terms</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Facility Amount:</span>
                                <span className="font-medium">{formatCurrency(loanRequest.requestedAmount)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Approved Amount:</span>
                                <span className="font-medium">
                                    {loanRequest.approvedAmount ? formatCurrency(loanRequest.approvedAmount) : 'Pending Approval'}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Tenure:</span>
                                <span className="font-medium">{loanRequest.tenureMonths} months</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Markup:</span>
                                <span className="font-medium">{formatCurrency(loanRequest.interestRate, { showCurrency: false })} p.a.</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Total Payable:</span>
                                <span className="font-medium text-green-600">{formatCurrency(loanRequest.totalAmount)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Payment Calculation */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Payment Calculation</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Monthly Payment:</span>
                                <span className="font-medium">
                                    {formatCurrency(loanRequest.totalAmount / loanRequest.tenureMonths)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Markup Amount:</span>
                                <span className="font-medium">
                                    {formatCurrency(loanRequest.totalAmount - loanRequest.requestedAmount)}
                                </span>
                            </div>
                            {loanRequest.approvedAmount && loanRequest.approvedAmount !== loanRequest.requestedAmount && (
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Amount Difference:</span>
                                    <span className="font-medium">
                                        {formatCurrency(loanRequest.approvedAmount - loanRequest.requestedAmount)}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span className="text-gray-600">Items Total:</span>
                                <span className="font-medium">
                                    {formatCurrency(totalItemsPrice)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Status:</span>
                                <Badge variant="outline" className={statusInfo.color}>
                                    {loanRequest.status}
                                </Badge>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>

        <Card className="mt-6">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Landmark className="h-5 w-5" />
                    Repayment Account
                </CardTitle>
                <CardDescription>
                    The AltBank account verified for debiting this facility&apos;s repayments
                </CardDescription>
            </CardHeader>
            <CardContent>
                {loanRequest.repaymentAccount ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Account Number:</span>
                                <span className="font-medium font-mono">
                                    {loanRequest.repaymentAccount.accountNumber}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Account Name:</span>
                                <span className="font-medium">
                                    {loanRequest.repaymentAccount.accountName ?? 'Not available'}
                                </span>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Status:</span>
                                <Badge
                                    variant="outline"
                                    className={loanRequest.repaymentAccount.isVerified
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 gap-1'
                                        : 'bg-amber-50 text-amber-700 border-amber-200 gap-1'}
                                >
                                    {loanRequest.repaymentAccount.isVerified ? (
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                    ) : (
                                        <AlertCircle className="h-3.5 w-3.5" />
                                    )}
                                    {loanRequest.repaymentAccount.isVerified ? 'Verified' : 'Not Verified'}
                                </Badge>
                            </div>
                            {loanRequest.repaymentAccount.verifiedAt && (
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Verified At:</span>
                                    <span className="font-medium">
                                        {dateFormatter(loanRequest.repaymentAccount.verifiedAt)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <div className="inline-flex p-4 bg-slate-100 rounded-full mb-4">
                            <Landmark className="h-8 w-8 text-slate-400" />
                        </div>
                        <h3 className="font-medium mb-2">No repayment account added yet</h3>
                        <p className="text-sm text-muted-foreground">
                            The applicant hasn&apos;t verified a repayment account for this facility.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
        </>
    );
}
