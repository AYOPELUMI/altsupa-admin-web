// app/self-request/[id]/page.tsx
'use client';

import { Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { SelfRequestForm } from './Self_Request_Form';

export default function SelfRequestPage() {
    const params = useSearchParams();
    const channelId = Number(params.get("id"));
    const channelName = params.get("name");
    const maximumTenure = Number(params.get("max") ?? 1);
    const minimumTenure = Number(params.get("min") ?? 1);
    const isCartable = params.get("cart") == "true";
    const showInvoice = params.get("show") == "true";


    const getTitle = () => {
        switch (channelName) {
            case 'altmobile':
                return 'Self Request on Altmobile';
            case 'altdrive':
                return 'Self Request on Altdrive';
            case 'altpower':
                return 'Self Request on Altpower';
            default:
                return `Self Request on ${channelName}`;
        }
    };
    const requestType = channelName?.toLocaleLowerCase()?.startsWith("wakeel") ? "wakeel" : channelName
    console.log(channelName?.startsWith("wakeel"))
    return (
        <div className="container max-w-2xl mx-auto py-8 px-4">
            <Card>
                <CardHeader>
                    <CardTitle>{getTitle()}</CardTitle>
                    <CardDescription>
                        Fill in the details below to submit your self-request
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Suspense fallback={<Skeleton className="h-150 w-full" />}>
                        <SelfRequestForm
                            requestType={requestType ?? ""}
                            maxTenureMonths={maximumTenure}
                            minTenureMonths={minimumTenure}
                            channelId={channelId}
                            showInvoice={showInvoice}
                            isCartable={isCartable}

                        />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    );
}