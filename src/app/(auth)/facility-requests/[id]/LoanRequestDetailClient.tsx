'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, Package, FileText, Store, CreditCard, Calendar, ClipboardList } from 'lucide-react';
import RepaymentScheduler from '../../../../components/RepaymentScheduler';
import RepaymentCalendar from '../../../../components/RepaymentCalendar';
import { useGetALoanApplicationApi } from '../api/get-a-loan-application';

// Shadcn UI Components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

// Extracted Components
import LoanRequestHeader from './LoanRequestHeader';
import ApplicantSummaryCard from './ApplicantSummaryCard';
import OverviewTab from './OverviewTab';
import ItemsTab from './ItemsTab';
import InvoicesTab from './InvoicesTab';
import ChannelTab from './ChannelTab';
import FinancialTab from './FinancialTab';
import ActivitiesTab from './ActivitiesTab';
import ScheduleTab from './ScheduleTab';
import RequirementsTab from './RequirementsTab';
import ApplicantVerificationCard from './ApplicantVerificationCard';
import PermissionGuard from '@/components/permissions/permission-protected-components';
import { useGetBvnAndBankAccountsApi } from '../api/get-bvn-and-bank-accounts';

export default function LoanRequestDetailClient({ id }: { id: string }) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('overview');
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [newStatus, setNewStatus] = useState('');
    const [notes, setNotes] = useState('');
    const [showSchedulerFor, setShowSchedulerFor] = useState<string | null>(null);
    const [showCalendar, setShowCalendar] = useState(false);
    const [selectedSchedule, setSelectedSchedule] = useState<any | null>(null);

    const { data: loanRequest, isLoading, error, refetch } = useGetALoanApplicationApi(id);
    const applicantVerification = useGetBvnAndBankAccountsApi(loanRequest?.userId ?? '', {
        enabled: Boolean(loanRequest?.userId),
    });

    const handleStatusChange = () => {
        // Implement actual API call here
        console.log(`Changing status to ${newStatus} with notes: ${notes}`);
        setShowStatusModal(false);
        setNewStatus('');
        setNotes('');
    };

    const performStatusChange = (status: string) => {
        console.log(`Performing status change: ${status} for ${loanRequest?.applicationNumber}`);
        // Implement actual API call here
    };

    const handleViewRepayment = (loanId: string) => {
        const url = `/facility-requests/${encodeURIComponent(id)}/schedule?tenure=${loanRequest?.tenureMonths}&amount=${encodeURIComponent(loanRequest?.totalAmount || '')}&status=${encodeURIComponent(loanRequest?.status ?? "")}`;
        router.push(url);
    };

    const handleCreateSchedule = (loanId: number) => {
        const url = `/repayments/create?loanId=${encodeURIComponent(loanId)}&tenure=${loanRequest?.tenureMonths}&amount=${encodeURIComponent(loanRequest?.totalAmount || '')}`;
        router.push(url);
    };
    const handleRefetch = () => {
        refetch();
    }
    if (isLoading) {
        return (
            <div className="p-6 space-y-6">
                <div className="flex items-center gap-4">
                    <Skeleton className="h-10 w-32" />
                    <Skeleton className="h-8 w-64" />
                </div>
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-96 w-full" />
            </div>
        );
    }

    if (error || !loanRequest) {
        return (
            <Card className="p-6">
                <CardHeader>
                    <CardTitle className="text-red-600">Error Loading Request Application</CardTitle>
                    <CardDescription>
                        Unable to load request application details. Please try again.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button variant={"secondary"} onClick={() => router.back()}>
                        Go Back
                    </Button>
                    <Button onClick={() => refetch()}>
                        Refresh
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <LoanRequestHeader
                loanRequest={loanRequest}
                onBack={() => router.back()}
                showStatusModal={showStatusModal}
                setShowStatusModal={setShowStatusModal}
                newStatus={newStatus}
                setNewStatus={setNewStatus}
                notes={notes}
                setNotes={setNotes}
                onStatusChange={handleStatusChange}
                onPerformStatusChange={performStatusChange}
                onViewRepayment={handleViewRepayment}
                onCreateSchedule={handleCreateSchedule}
                refetech={handleRefetch}
            />

            {/* Applicant Summary Card */}
            <ApplicantSummaryCard loanRequest={loanRequest} />

            <PermissionGuard requiredPermissions={["read_kyc:admin/userid/bvn-and-bank-accounts"]}>

                <ApplicantVerificationCard
                    userId={loanRequest.userId}
                    data={applicantVerification.data}
                    isLoading={applicantVerification.isLoading}
                    error={applicantVerification.error}
                    onRetry={() => applicantVerification.refetch()}
                />
            </PermissionGuard>

            {/* Main Content Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList className="grid grid-cols-8 w-full max-w-2xl">
                    <TabsTrigger value="overview" className="flex items-center gap-2">
                        <Eye className="h-4 w-4" />
                        Overview
                    </TabsTrigger>
                    <TabsTrigger value="items" className="flex items-center gap-2">
                        <Package className="h-4 w-4" />
                        Items
                    </TabsTrigger>
                    <TabsTrigger value="invoices" className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Invoices
                    </TabsTrigger>
                    <TabsTrigger value="channel" className="flex items-center gap-2">
                        <Store className="h-4 w-4" />
                        Channel
                    </TabsTrigger>
                    <TabsTrigger value="financial" className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4" />
                        Financial
                    </TabsTrigger>
                    <TabsTrigger value="activities" className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Activities
                    </TabsTrigger>
                    {loanRequest.requirements && loanRequest.requirements.length > 0 && (
                        <TabsTrigger value="requirements" className="flex items-center gap-2">
                            <ClipboardList className="h-4 w-4" />
                            Requirements
                        </TabsTrigger>
                    )}
                    <PermissionGuard requiredPermissions={["read_repaymentschedule:loan-application/loanapplicationid:int"]}>

                        <TabsTrigger value="schedules" className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            Schedules
                        </TabsTrigger>
                    </PermissionGuard>
                </TabsList>

                <TabsContent value="overview">
                    <OverviewTab loanRequest={loanRequest} />
                </TabsContent>

                <TabsContent value="items">
                    <ItemsTab loanRequest={loanRequest} />
                </TabsContent>

                <TabsContent value="invoices">
                    <InvoicesTab loanRequest={loanRequest} />
                </TabsContent>

                <TabsContent value="channel">
                    <ChannelTab loanRequest={loanRequest} />
                </TabsContent>

                <TabsContent value="financial">
                    <FinancialTab loanRequest={loanRequest} />
                </TabsContent>
                <TabsContent value="activities">
                    <ActivitiesTab loanRequest={loanRequest} />
                </TabsContent>
                {loanRequest.requirements && loanRequest.requirements.length > 0 && (
                    <TabsContent value="requirements">
                        <RequirementsTab loanRequest={loanRequest} />
                    </TabsContent>
                )}
                <TabsContent value="schedules">
                    <ScheduleTab id={loanRequest.id} />
                </TabsContent>
            </Tabs>

            {/* Modals for repayment schedule */}
            {
                showSchedulerFor && (
                    <RepaymentScheduler
                        loanId={showSchedulerFor}
                        amount={loanRequest.approvedAmount || loanRequest.requestedAmount}
                        tenureMonths={loanRequest.tenureMonths}
                        onClose={() => setShowSchedulerFor(null)}
                    />
                )
            }

            {
                showCalendar && (
                    <RepaymentCalendar
                        onView={(r) => {
                            if (r?.type === 'single') handleViewRepayment(r.loanId);
                            if (r?.type === 'day') setSelectedSchedule({ loanId: null, schedule: r.items, date: r.date });
                            setShowCalendar(false);
                        }}
                        onClose={() => setShowCalendar(false)}
                    />
                )
            }
        </div>
    );
}
