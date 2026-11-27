import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, dateFormatter } from '@/lib/utils'
import { FileCheck } from 'lucide-react'
import React, { useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { LoanApplication } from '@/app/(auth)/facility-requests/api/get-all-loan-applications'
import LoanApplicationCard from '../cards/LoanApplicationCard'
import { Select, SelectItem, SelectTrigger, SelectContent } from '@/components/ui/select'
import { useGetAllChannelsApi } from '@/app/(auth)/channels/api/get-all-channels'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

const LoanApplicationsTab = ({
    loanApplications, isLoadingLoanApplications, hasLoanApplications, totalLoanApplications,
    approvedApplications,
    pendingApplications,
    totalRequestedAmount,
    totalApprovedAmount,
    userId,
    eligibilityAmount,
    onRefresh
}: {
    loanApplications: LoanApplication[], isLoadingLoanApplications: boolean, hasLoanApplications: boolean, totalLoanApplications: number,
    approvedApplications: number,
    pendingApplications: number,
    totalRequestedAmount: number,
    totalApprovedAmount: number
    userId: string | number,
    eligibilityAmount: number,
    onRefresh: () => Promise<void>
}) => {
    const router = useRouter()
    const { data, isLoading } = useGetAllChannelsApi({});

    const channels = useMemo(() => {
        return data?.data.map((channel) => ({
            label: channel.slug,
            value: channel.id,
            max: channel?.configuration?.maximumTenorMonths ?? 1,
            min: channel?.configuration?.minimumTenorMonths ?? 1,
            isCartable: channel.isCartable ?? false,
            showInvoice: channel.self_request_require_invoice ?? false
        }))
    }, [data])
    const renderSelect = () => {
        return (
            <DropdownMenu>
                <DropdownMenuTrigger className='w-fit mx-auto'>
                    Create Request
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    {channels?.map((channel) => (
                        <Link key={channel.label} href={`/user-management/profile/${userId}/self-request?id=${channel.value}&name=${channel.label}&min=${channel.min}&max=${channel.max}&eligibilityamount=${eligibilityAmount}&cart=${channel.isCartable}&show=${channel.showInvoice}`}>
                            <DropdownMenuItem key={channel.label} >
                                {channel.label}
                            </DropdownMenuItem>
                        </Link>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu >
        )
    }


    return (
        <Card>
            <CardHeader>
                <CardTitle>Request Applications</CardTitle>
                <CardDescription>
                    Complete history of request applications and status
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {isLoadingLoanApplications ? (
                    <div className="space-y-4">
                        {[...Array(2)].map((_, i) => (
                            <Card key={i}>
                                <CardContent className="pt-6">
                                    <div className="space-y-3">
                                        <Skeleton className="h-5 w-64" />
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            {[...Array(4)].map((_, j) => (
                                                <div key={j} className="space-y-2">
                                                    <Skeleton className="h-4 w-24" />
                                                    <Skeleton className="h-6 w-full" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : !hasLoanApplications ? (
                    <div className="text-center py-12 space-y-4">
                        <div className="p-4 rounded-full bg-muted inline-flex">
                            <FileCheck className="h-12 w-12 text-muted-foreground" />
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg mb-2">No Request Applications</h4>
                            <p className="text-muted-foreground">
                                This user hasn't submitted any request applications yet.
                            </p>
                        </div>
                        {renderSelect()}
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Loan Applications List */}
                        <div className="space-y-4">
                            <div className='flex items-center justify-between '>

                                <h3 className="font-semibold text-lg">Recent Applications</h3>
                                <div>
                                    {renderSelect()}
                                </div>
                            </div>
                            {loanApplications.map((application) => (
                                <LoanApplicationCard application={application} onRefresh={onRefresh} />
                            ))}
                        </div>

                        {/* Loan Applications Summary */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Request Applications Summary</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="text-center p-4 border rounded-lg">
                                        <p className="text-sm text-muted-foreground mb-1">Total Applications</p>
                                        <p className="text-2xl font-bold">{totalLoanApplications}</p>
                                    </div>

                                    <div className="text-center p-4 border rounded-lg">
                                        <p className="text-sm text-muted-foreground mb-1">Approved</p>
                                        <p className="text-2xl font-bold text-green-600">{approvedApplications}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {totalLoanApplications > 0 ? `${((approvedApplications / totalLoanApplications) * 100).toFixed(1)}%` : '0%'}
                                        </p>
                                    </div>

                                    <div className="text-center p-4 border rounded-lg">
                                        <p className="text-sm text-muted-foreground mb-1">Pending</p>
                                        <p className="text-2xl font-bold text-amber-600">{pendingApplications}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {totalLoanApplications > 0 ? `${((pendingApplications / totalLoanApplications) * 100).toFixed(1)}%` : '0%'}
                                        </p>
                                    </div>

                                    <div className="text-center p-4 border rounded-lg">
                                        <p className="text-sm text-muted-foreground mb-1">Total Facility Exposure</p>
                                        <p className="text-2xl font-bold xt-ellipsis line-clamp-1">{formatCurrency(totalRequestedAmount)}</p>
                                        <p className="text-xs text-muted-foreground text-ellipsis line-clamp-1 \">
                                            Approved: {formatCurrency(totalApprovedAmount)}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </CardContent>
        </Card >
    )
}

export default LoanApplicationsTab
