"use client"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useParams, useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import React, { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button';
import { useGetLoanApplicationAllRepaymentSchedulesApi } from '../../repayments/api/get-loan-application-repayment-schedules';
import {
    CalendarPlus,
    AlertCircle,
    ArrowLeft,
    Layers,
    Clock,
    Archive,
    CheckCircle2
} from 'lucide-react';
import { ScheduleGroupCard } from './ScheduleGroupCard';
import { ScheduleStats, QuickStatsBar } from './ScheduleStats';

type ScheduleGroupType = 'current' | 'original' | 'archived';

export const ScheduleTab = ({
    id
}: { id: number | string }) => {
    const searchParams = useSearchParams()
    const router = useRouter()
    const tenureMonths = searchParams.get("tenure")
    const amount = searchParams.get("amount")
    const requestStatus = searchParams.get("status")
    const [activeTab, setActiveTab] = useState<ScheduleGroupType>('current');
    const { data, isLoading, error } = useGetLoanApplicationAllRepaymentSchedulesApi({
        id: id!,

    });

    // Categorize schedule groups
    const categorizedGroups = useMemo(() => {
        if (!data?.scheduleGroups) {
            return { current: [], original: [], archived: [] };
        }

        return {
            current: data.scheduleGroups.filter(g => (!g.isArchived && !g.isOriginal) || (g.isOriginal && !g.isArchived)),
            original: data.scheduleGroups.filter(g => g.isOriginal && !g.isArchived),
            archived: data.scheduleGroups.filter(g => g.isArchived),
        };
    }, [data?.scheduleGroups]);

    const canGenerateSchedule =
        categorizedGroups.current.length === 0 &&
        (requestStatus === 'SUBMITTED' || requestStatus === 'UNDER_REVIEW');


    const onGenerateSchedule = () => {
        console.log('Generate schedule clicked');
    };

    // Error State
    if (error) {
        return (
            <div className="w-full mx-auto py-8">
                <Card className="p-8 text-center">
                    <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-destructive mb-4">
                        Error Loading Repayment Schedules
                    </h2>
                    <p className="text-muted-foreground mb-6">{error.message}</p>

                    <Button variant="outline" onClick={() => router.back()}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Request
                    </Button>

                </Card>
            </div>
        );
    }

    // Loading State
    if (isLoading) {
        return (
            <div className="w-full mx-auto space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-32 w-full" />
                    ))}
                </div>
                <Skeleton className="h-12 w-full" />
                <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <Skeleton key={i} className="h-48 w-full" />
                    ))}
                </div>
            </div>
        );
    }

    const tabCounts = {
        current: categorizedGroups.current.length,
        original: categorizedGroups.original.length,
        archived: categorizedGroups.archived.length,
    };

    console.log({ categorizedGroups })
    return (
        <div className="w-full mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <QuickStatsBar groups={data?.scheduleGroups || []} />



            </div>

            {/* Stats Overview */}
            <ScheduleStats
                groups={data?.scheduleGroups || []}
                totalGroups={data?.totalScheduleGroups || 0}
                totalSchedules={data?.totalRepaymentSchedules || 0}
            />

            {/* Schedule Groups Tabs */}
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ScheduleGroupType)}>
                <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
                    <TabsTrigger value="current" className="gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Current
                        {tabCounts.current > 0 && (
                            <span className="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-primary/20">
                                {tabCounts.current}
                            </span>
                        )}
                    </TabsTrigger>
                    <TabsTrigger value="original" className="gap-2">
                        <Clock className="w-4 h-4" />
                        Original
                        {tabCounts.original > 0 && (
                            <span className="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-blue-500/20">
                                {tabCounts.original}
                            </span>
                        )}
                    </TabsTrigger>
                    <TabsTrigger value="archived" className="gap-2">
                        <Archive className="w-4 h-4" />
                        Archived
                        {tabCounts.archived > 0 && (
                            <span className="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-muted-foreground/20">
                                {tabCounts.archived}
                            </span>
                        )}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="current" className="mt-6 space-y-4">
                    {categorizedGroups.current.length > 0 ? (
                        categorizedGroups.current.map((group) => (
                            <ScheduleGroupCard key={group.id} group={group} variant="current" />
                        ))
                    ) : (
                        <EmptyState
                            icon={Layers}
                            title="No Active Schedule"
                            description="There's no active repayment schedule for this facility application."
                            action={
                                canGenerateSchedule && onGenerateSchedule ? (
                                    <Button onClick={onGenerateSchedule}>
                                        <CalendarPlus className="mr-2 h-4 w-4" />
                                        Generate Schedule
                                    </Button>
                                ) : undefined
                            }
                        />
                    )}
                </TabsContent>

                <TabsContent value="original" className="mt-6 space-y-4">
                    {categorizedGroups.original.length > 0 ? (
                        categorizedGroups.original.map((group) => (
                            <ScheduleGroupCard key={group.id} group={group} variant="original" />
                        ))
                    ) : (
                        <EmptyState
                            icon={Clock}
                            title="No Original Schedule"
                            description="The original schedule hasn't been preserved or doesn't exist."
                        />
                    )}
                </TabsContent>

                <TabsContent value="archived" className="mt-6 space-y-4">
                    {categorizedGroups.archived.length > 0 ? (
                        categorizedGroups.archived.map((group) => (
                            <ScheduleGroupCard key={group.id} group={group} variant="archived" />
                        ))
                    ) : (
                        <EmptyState
                            icon={Archive}
                            title="No Archived Schedules"
                            description="There are no archived schedule groups for this facility application."
                        />
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
};

interface EmptyStateProps {
    icon: React.ElementType;
    title: string;
    description: string;
    action?: React.ReactNode;
}

const EmptyState = ({ icon: Icon, title, description, action }: EmptyStateProps) => (
    <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="p-3 rounded-full bg-muted mb-4">
                <Icon className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-4">{description}</p>
            {action}
        </CardContent>
    </Card>
);

export default ScheduleTab;
