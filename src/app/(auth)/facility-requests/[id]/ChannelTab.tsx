'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { dateFormatter } from '@/lib/utils';
import { LoanApplication } from '../api/get-all-loan-applications';
import Link from 'next/link';

interface ChannelTabProps {
    loanRequest: LoanApplication;
}

export default function ChannelTab({ loanRequest }: ChannelTabProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Channel Information</CardTitle>
            </CardHeader>
            <CardContent>
                {!loanRequest.channel && (<div className='w-full p-10 flex items-center justify-center '>
                    No Channel was associated
                </div>)}
                {loanRequest.channel && (<div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Channel ID:</span>
                                <span className="font-medium">{loanRequest.channel.id}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Channel Name:</span>
                                <Link href={`/channels/${loanRequest.channel.id}`} className="font-medium">
                                    {loanRequest.channel.name}
                                </Link>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Application Created:</span>
                                <span className="font-medium">
                                    {loanRequest.createdAt ? dateFormatter(loanRequest.createdAt) : 'N/A'}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Last Updated:</span>
                                <span className="font-medium">
                                    {loanRequest.updatedAt ? dateFormatter(loanRequest.updatedAt) : 'N/A'}
                                </span>
                            </div>
                        </div>
                    </div>
                    <Separator />
                    <div>
                        <h4 className="font-medium mb-2">Application Summary</h4>
                        <div className="text-sm text-gray-700">
                            This application was submitted through channel "{loanRequest.channel.name}".
                            The application process includes product/item selection, proforma invoice verification,
                            and financial review.
                        </div>
                    </div>
                </div>)}
            </CardContent>
        </Card>
    );
}