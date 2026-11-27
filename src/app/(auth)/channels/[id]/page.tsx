"use client"
import { useParams, useRouter } from 'next/navigation'
import React, { useEffect } from 'react'
import { ChannelDetailPage } from './components/ChannelDetailPage'
import { useGetAChannelApi } from '../api/get-a-channel'
import { Button } from '@/components/ui/button'

const Page = () => {
    const params = useParams()
    const router = useRouter()
    const id = params?.id as string

    const { data, isLoading, error, refetch } = useGetAChannelApi(id)

    // Handle loading state better
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        )
    }

    // Handle error state
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-full">
                <h2 className="text-2xl font-bold text-destructive mb-4">
                    Error Loading Channel
                </h2>
                <p className="text-muted-foreground mb-6">
                    {error.message || 'Failed to load channel details'}
                </p>
                <div>
                    <Button
                        variant={"outline"}
                        onClick={() => router.push('/channels')}
                    >
                        Back to Channels
                    </Button>
                    <Button
                        onClick={() => refetch()}
                    >
                        Refresh Page
                    </Button>
                </div>
            </div>
        )
    }

    // Handle case where data is undefined or null
    if (!data) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <h2 className="text-2xl font-bold mb-4">Channel Not Found</h2>
                <p className="text-muted-foreground mb-6">
                    The channel you're looking for doesn't exist or has been removed.
                </p>
                <Button
                    onClick={() => router.push('/channels')}
                >
                    Back to Channels
                </Button>
            </div>
        )
    }

    return <ChannelDetailPage channel={data} />
}

export default Page