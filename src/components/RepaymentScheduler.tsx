"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
// Import rrule defensively — some environments may not have it installed with types.
let RRuleImport: any;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  RRuleImport = require('rrule').RRule;
} catch (e) {
  RRuleImport = undefined;
}

type Repayment = { date: string; amount: number; loanId: string };

export default function RepaymentScheduler({
  loanId,
  amount,
  tenureMonths,
  onClose
}: {
  loanId: string;
  amount: number;
  tenureMonths: number;
  onClose: () => void;
}) {
  const [schedule, setSchedule] = useState<Repayment[]>([]);
  const router = useRouter();

  useEffect(() => {
    // Instead of rendering the modal here, redirect users to the richer create page.
    if (typeof window !== 'undefined') {
      router.push(`/repayments/create?loanId=${encodeURIComponent(loanId)}`);
      // call onClose to keep calling components behaviour consistent
      onClose && onClose();
    }
  }, [loanId]);

  // Component now only redirects to the dedicated creation page.
  return null;
}
