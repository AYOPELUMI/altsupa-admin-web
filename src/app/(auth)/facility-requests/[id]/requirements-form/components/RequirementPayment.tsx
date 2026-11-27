'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Requirement } from '../../../api/get-all-loan-applications';
import { formatCurrency } from '@/lib/utils';
import { usePayLoanApplicationRequirementApi } from '../../../api/pay-loan-application-requirement';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useVerifyLoanApplicationRequirementApi } from '../../../api/verify-loan-application-requirement';

interface RequirementPaymentProps {
  requirement: Requirement;
  onStatusChange: (id: string | number, status: 'IN_PROGRESS' | 'COMPLETED') => void;
}

export function RequirementPayment({ requirement, onStatusChange }: RequirementPaymentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = useParams().id;
  const pay = usePayLoanApplicationRequirementApi();

  const [isPolling, setIsPolling] = useState(false);
  const [paymentReference, setPaymentReference] = useState<string | null>(
    // Check if we're returning from payment
    searchParams.get('payment_reference') || null
  );

  // Auto-start polling if we have a payment reference on mount
  useEffect(() => {
    if (paymentReference && requirement.status === 'IN_PROGRESS') {
      setIsPolling(true);
    }
  }, [paymentReference, requirement.status]);

  const verifyPay = useVerifyLoanApplicationRequirementApi(
    { paymentRefrence: paymentReference || '' },
    {
      enabled: isPolling && !!paymentReference,
      refetchInterval: 3000,
      refetchIntervalInBackground: true,
    }
  );

  const handlePayment = async () => {
    onStatusChange(requirement.id, 'IN_PROGRESS');
    try {
      const response = await pay.mutateAsync({
        id: requirement.id,
        redirectUrl: `${process.env.NEXT_PUBLIC_USER_SITE}`
      });

      setPaymentReference(response.data.payment.paymentReference ?? "");
      setIsPolling(true);

      router.push(response.data.paymentLink);
    } catch (error) {
      console.error('Payment failed:', error);
      setIsPolling(false);
      setPaymentReference(null);
    }
  };

  useEffect(() => {
    if (verifyPay.data) {
      const isConfirmed = verifyPay.data.status === 'COMPLETED' ||
        verifyPay.data.status === 'SUCCESS' ||
        verifyPay.data.isVerified === true;


      console.log("checking")
      if (isConfirmed) {
        setIsPolling(false)
        onStatusChange(requirement.id, "COMPLETED")
      }
    }
  }, [verifyPay.data, router]);

  useEffect(() => {
    if (verifyPay.error) {
      console.error('Verification failed:', verifyPay.error);
    }
  }, [verifyPay.error]);


  const isCompleted = requirement.status === 'COMPLETED' || requirement.status === 'SATISFIED';
  const isLoading = pay.isPending || isPolling;

  return (
    <>
      <div className="flex items-center justify-between p-4 bg-background border border-border rounded-lg">
        <div className="flex-1">
          <h4 className="font-semibold text-foreground mb-1">{requirement.name}</h4>
          <p className="text-sm text-muted-foreground">{requirement.description}</p>
          {requirement.amountDue && (
            <p className="text-sm font-medium text-foreground mt-2">
              {formatCurrency(requirement.amountDue)}
            </p>
          )}

          {isPolling && (
            <p className="text-sm text-blue-600 mt-2">
              {verifyPay.isLoading ? 'Verifying payment...' : 'Waiting for payment confirmation...'}
            </p>
          )}
        </div>

        <Button
          onClick={handlePayment}
          disabled={isLoading || isCompleted}
          className="ml-4 whitespace-nowrap"
          variant={isCompleted ? 'secondary' : 'default'}
        >
          {isLoading ? (
            <>
              <Spinner className="mr-2 h-4 w-4" />
              {pay.isPending ? 'Processing' : 'Verifying...'}
            </>
          ) : isCompleted ? (
            '✓ Paid'
          ) : (
            'Pay Now'
          )}
        </Button>
      </div>
      {isLoading && (<p className=''>
        A payment link is sent to the user email, waiting for verification
      </p>)}
      {requirement.metadata && (

        (requirement.metadata.breakdown ?? []).map((requirement) => (
          <div className="flex p-4 justify-between">
            <p>{requirement.name}</p>
            <p>{formatCurrency(requirement.amount)}</p>
          </div>
        ))

      )}
    </>
  );
}