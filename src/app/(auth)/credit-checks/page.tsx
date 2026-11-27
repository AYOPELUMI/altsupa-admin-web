'use client';

import React from 'react';
import CreditCheckTable from './CreditCheckTable';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function TagsPage() {
    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Credit Checks</h1>
                    <p className="text-gray-600">All Credit Check in AltSupa</p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                        <Link href="/credit-checks/manual-statements">Manual Statement Queue</Link>
                    </Button>
                    <Button asChild>
                        <Link href="/credit-checks/business">Business Review Queue</Link>
                    </Button>
                </div>
            </div>

            <div className="bg-white rounded shadow p-4">
                <CreditCheckTable />
            </div>
        </div>
    );
}
