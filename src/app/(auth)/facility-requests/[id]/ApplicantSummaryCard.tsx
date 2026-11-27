'use client';

import { User, Mail, Hash } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';
import { LoanApplication } from '../api/get-all-loan-applications';

interface ApplicantSummaryCardProps {
    loanRequest: LoanApplication;
}

export default function ApplicantSummaryCard({ loanRequest }: ApplicantSummaryCardProps) {
    return (
        <Card>
            <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarFallback>
                                <User className="h-8 w-8" />
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                {loanRequest.userName || 'Applicant'}
                            </h2>
                            <p className="text-sm text-gray-600 mt-1">
                                Core Banking Deal Number: {loanRequest.coreBankingDealNumber || 'N/A'}
                            </p>
                            <div className="flex flex-col md:flex-row md:items-center gap-4 text-gray-600 mt-1">
                                {loanRequest.userEmail && (
                                    <span className="flex items-center gap-1">
                                        <Mail size={16} />
                                        {loanRequest.userEmail}
                                    </span>
                                )}
                                <Link href={`/user-management/profile/${loanRequest.userId}`} className="flex items-center gap-1">
                                    <Hash size={16} />
                                    User ID: {loanRequest.userId}
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold">
                            {formatCurrency(loanRequest.requestedAmount)}
                        </div>
                        <div className="text-sm text-gray-600">Facility Amount</div>
                        <div className="text-gray-600">{loanRequest.loanType}</div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
