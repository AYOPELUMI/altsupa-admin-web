'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { dateFormatter, formatCurrency } from '@/lib/utils';
import { getStatusConfig } from './status-config';
import { LoanApplication } from '../api/get-all-loan-applications';
import Link from 'next/link';
import { EquityContributionSection } from '../components/EquityContributionSection';

interface OverviewTabProps {
    loanRequest: LoanApplication;
}

export default function OverviewTab({ loanRequest }: OverviewTabProps) {
    const statusInfo = getStatusConfig(loanRequest.status);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Application Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Application Details */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Application Details</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Application Number:</span>
                                <span className="font-medium">{loanRequest.applicationNumber}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Core Banking Deal Number:</span>
                                <span className="font-medium">{loanRequest.coreBankingDealNumber || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Type:</span>
                                <span className="font-medium">{loanRequest.loanType}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Request Type:</span>
                                <span className="font-medium">{loanRequest?.categories ?? ""}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Status:</span>
                                <Badge variant="outline" className={statusInfo.color}>
                                    {loanRequest.status}
                                </Badge>
                            </div>
                            {loanRequest.channel && (<div className="flex justify-between">
                                <span className="text-gray-600">Channel:</span>
                                <Link href={`/channels/${loanRequest.channel.id}`}>
                                    <span className="font-medium">{loanRequest.channel?.name}</span>
                                </Link>
                            </div>)}
                            <div className="flex justify-between">
                                <span className="text-gray-600">Purpose:</span>
                                <span className="font-medium text-right max-w-xs">{loanRequest.purpose}</span>
                            </div>
                        </div>
                    </div>

                    {/* Financial Details */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Financial Details</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Facility Amount:</span>
                                <span className="font-medium">{formatCurrency(loanRequest.requestedAmount)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Approved Amount:</span>
                                <span className="font-medium">
                                    {loanRequest.approvedAmount ? formatCurrency(loanRequest.approvedAmount) : 'Not Approved'}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Tenure:</span>
                                <span className="font-medium">{loanRequest.tenureMonths} months</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Markup :</span>
                                <span className="font-medium">{formatCurrency(loanRequest.interestRate, { showCurrency: false })}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Total Amount:</span>
                                <span className="font-medium">{formatCurrency(loanRequest.totalAmount)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <EquityContributionSection application={loanRequest} />

                {/* Review & Approval Information */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Review & Approval</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-4 border rounded-lg">
                            <div className="text-sm text-gray-600">Submitted At</div>
                            <div className="font-medium">
                                {loanRequest.submittedAt ? dateFormatter(loanRequest.submittedAt) : 'N/A'}
                            </div>
                        </div>
                        <div className="p-4 border rounded-lg">
                            <div className="text-sm text-gray-600">Reviewed At</div>
                            <div className="font-medium">
                                {loanRequest.reviewedAt ? dateFormatter(loanRequest.reviewedAt) : 'Not Reviewed'}
                            </div>
                        </div>
                        <div className="p-4 border rounded-lg">
                            <div className="text-sm text-gray-600">Approved At</div>
                            <div className="font-medium">
                                {loanRequest.approvedAt ? dateFormatter(loanRequest.approvedAt) : 'Not Approved'}
                            </div>
                        </div>
                        <div className="p-4 border rounded-lg">
                            <div className="text-sm text-gray-600">Disbursed At</div>
                            <div className="font-medium">
                                {loanRequest.disbursedAt ? dateFormatter(loanRequest.disbursedAt) : 'Not Disbursed'}
                            </div>
                        </div>
                    </div>
                    {loanRequest.reviewerName && (
                        <div className="p-4 border rounded-lg">
                            <div className="text-sm text-gray-600">Reviewed By</div>
                            <div className="font-medium">{loanRequest.reviewerName}</div>
                            {loanRequest.approvalNotes && (
                                <div className="mt-2 text-sm text-gray-700">
                                    <div className="font-medium">Notes:</div>
                                    {loanRequest.approvalNotes}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
