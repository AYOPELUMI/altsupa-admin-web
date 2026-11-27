"use client"

import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface LoadingPageProps {
    title?: string;
    description?: string;
}

export function LoadingPage({ title = "Loading...", description }: LoadingPageProps) {
    return (
        <div className="container mx-auto py-8 space-y-6">
            {/* Header Skeleton */}
            <div className="flex items-center gap-4 mb-8">
                <Skeleton className="h-10 w-10 rounded-md" />
                <div className="space-y-2">
                    <Skeleton className="h-8 w-48" />
                    {description && <Skeleton className="h-4 w-72" />}
                </div>
            </div>

            {/* Card Skeletons */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Skeleton className="h-64 w-full rounded-lg" />
                <Skeleton className="h-64 w-full rounded-lg" />
                <Skeleton className="h-64 w-full rounded-lg" />
            </div>

            {/* Table Skeleton */}
            <Skeleton className="h-96 w-full rounded-lg" />
        </div>
    );
}

export function LoadingCard() {
    return (
        <div className="space-y-4 p-6">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-24 w-full" />
        </div>
    );
}
