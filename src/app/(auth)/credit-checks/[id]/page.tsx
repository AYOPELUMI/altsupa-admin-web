'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import CreditCheckSkeleton from './components/CreditCheckSkeleton';
import { CreditCheck } from '../api/gett-all-credit-checks';
import ErrorDisplay from './components/ErrorComponent';
import CreditCheckDetail from './components/CreditCheckDetail';
import { useGetACreditCheckApi } from '../api/get-a-credit-check';

export default function CreditCheckDetailPage() {
    return (
        <Suspense fallback={<CreditCheckSkeleton />}>
            <CreditCheckDetailContent />
        </Suspense>
    );
}

function CreditCheckDetailContent() {
    const params = useParams();
    const router = useRouter();
    const [data, setData] = useState<CreditCheck | null>(null);

    const [error, setError] = useState<string | null>(null);
    const creditcheck = useGetACreditCheckApi((params?.id as string) ?? "")
    const loading = creditcheck.isLoading

    useEffect(() => {
        const fetchCreditCheck = async () => {
            try {
                if (creditcheck?.data) {
                    setData(creditcheck?.data)
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
            } finally {

            }
        };

        if (params?.id) {
            fetchCreditCheck();
        }
    }, [params?.id, creditcheck?.data]);

    if (loading) {
        return <CreditCheckSkeleton />;
    }

    if (error) {
        return (
            <ErrorDisplay
                message={error}
                onRetry={() => window.location.reload()}
            />
        );
    }

    if (!data) {
        return (
            <ErrorDisplay
                message="Credit check not found"
                onRetry={() => router.refresh()}
            />
        );
    }

    return <CreditCheckDetail data={data} />;
}