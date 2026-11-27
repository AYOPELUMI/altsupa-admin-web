"use client"

import React from 'react';
import RepaymentCreateClient from '../../../../components/RepaymentCreateClient';
import withPermissions from '@/components/permissions/permission-protected-routes';
import { repaymentPermissions } from '../../facility-requests/[id]/LoanRequestHeader';

function CreateRepaymentSchedulePage() {
  // server wrapper — client logic is inside RepaymentCreateClient
  return (
    <React.Suspense fallback={<div className="p-6">Loading repayment editor...</div>}>
      <RepaymentCreateClient />
    </React.Suspense>
  );
}

export default withPermissions(CreateRepaymentSchedulePage, repaymentPermissions);