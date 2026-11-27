import React from 'react';
import RepaymentViewClient from '../../../../components/RepaymentViewClient';

export default function ViewRepaymentPage() {
    return (
        <React.Suspense fallback={<div className="p-6">Loading schedule...</div>}>
            <RepaymentViewClient />
        </React.Suspense>
    );
}
