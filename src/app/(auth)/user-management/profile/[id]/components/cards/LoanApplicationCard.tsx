import { LoanApplication } from '@/app/(auth)/facility-requests/api/get-all-loan-applications'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { dateFormatter, formatCurrency } from '@/lib/utils'
import { CalendarRange, Percent, Calendar, Package, Receipt, Download, User, Eye, FileCheck, ChevronRight, MoreVertical } from 'lucide-react'
import Link from 'next/link'
import React from 'react'
import LoanApplicationPreviewModal from '../../self-request/components/LoanApplicationPreviewModal'
import useModal from '@/hooks/useModal'
import toast from 'react-hot-toast'
import { useConfirmSelfRequestApi } from '../../self-request/api/confirm-self-request'
import { useConfirmCheckoutSelfRequestApi } from '../../self-request/api/confirm-checkout-self-request'
import { TbCurrencyNaira } from "react-icons/tb";

const LoanApplicationCard = ({ application, onRefresh }: {
    application: LoanApplication,
    onRefresh: () => Promise<void>

}) => {
    const { isOpen, toggle } = useModal()
    const confirmRequest = useConfirmSelfRequestApi()
    const cartConfirm = useConfirmCheckoutSelfRequestApi()

    const getLoanStatusColor = (status: string) => {
        switch (status) {
            case 'APPROVED':
                return "bg-green-100 text-green-800 hover:bg-green-100";
            case 'UNDER_REVIEW':
                return "bg-amber-100 text-amber-800 hover:bg-amber-100";
            case 'REJECTED':
                return "bg-red-100 text-red-800 hover:bg-red-100";
            case 'DISBURSED':
                return "bg-blue-100 text-blue-800 hover:bg-blue-100";
            case 'SUBMITTED':
                return "bg-purple-100 text-purple-800 hover:bg-purple-100";
            default:
                return "bg-gray-100 text-gray-800 hover:bg-gray-100";
        }
    };

    return (
        <Card key={application.id} className="hover:shadow-md transition-shadow">

            {isOpen && (<LoanApplicationPreviewModal loading={confirmRequest.isPending} isOpen={application.status.toLocaleUpperCase() == "DRAFT"} onClose={toggle} application={application} onSubmit={async () => {
                try {
                    if (application.loanType == "BUY_FACILITY") {

                        await cartConfirm.mutateAsync({ userId: application?.userId ?? "", loanApplicationIds: [application.id] })
                    }
                    else {

                        await confirmRequest.mutateAsync({ userId: application?.userId ?? "", id: application?.id })
                    }
                    toast.success("Request Confirmed!");
                    onRefresh();
                    toggle()

                } catch (error) {

                }
            }} />)}
            <CardContent className="pt-6">
                {/* Mobile Header (Hidden on md and above) */}
                <div className="md:hidden mb-4">
                    <div className="flex items-start justify-between mb-3">
                        <div>
                            <Link href={`/facility-requests/${application.id}`} className='cursor-pointer'>
                                <h4 className="font-semibold text-base">
                                    {application.applicationNumber}
                                </h4>
                            </Link>
                            <p className="text-xs text-muted-foreground mt-1">
                                {application.loanType} • {application?.channel?.name ?? ""}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                                Core Banking Deal Number: {application.coreBankingDealNumber || 'N/A'}
                            </p>
                        </div>
                        <div className='flex gap-4'>

                            <Badge className={`${getLoanStatusColor(application.status)} text-xs`}>
                                {application.status.replace('_', ' ')}
                            </Badge>
                            {application.status.toLocaleUpperCase() == "DRAFT" && (<Button variant={"outline"} size={"sm"} onClick={() => toggle()}>
                                Confirm Request
                            </Button>)}
                        </div>
                    </div>

                    <div className="text-center mb-4">
                        <p className="text-xs text-muted-foreground">Facility Amount</p>
                        <p className="font-bold text-xl">{formatCurrency(application.requestedAmount)}</p>
                        <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                            <div>
                                <p className="text-xs text-muted-foreground">Purchase Amount</p>
                                <p className="font-medium">{formatCurrency(application.purchaseAmount)}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Customer Equity</p>
                                <p className="font-medium">{formatCurrency(application.equityContributionAmount)}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Desktop Header (Hidden on mobile) */}
                <div className="hidden md:flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
                    <div className="space-y-3 flex-1">
                        <div className="flex items-start justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-semibold text-lg">
                                        {application.applicationNumber}
                                    </h4>
                                    <div className='flex gap-4'>

                                        <Badge className={`${getLoanStatusColor(application.status)} text-xs`}>
                                            {application.status.replace('_', ' ')}
                                        </Badge>
                                        {application.status.toLocaleUpperCase() == "DRAFT" && (<Button variant={"outline"} size={"sm"} onClick={() => toggle()}>
                                            Confirm Request
                                        </Button>)}
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    {application.loanType} • {application?.channel?.name ?? ""}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Core Banking Deal Number: {application.coreBankingDealNumber || 'N/A'}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-muted-foreground">Facility Amount</p>
                                <p className="font-bold text-lg">{formatCurrency(application.requestedAmount)}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6 mb-6">
                    {/* Key Information Cards */}
                    <div className="space-y-4 md:col-span-2 lg:col-span-3">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">
                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-xs text-muted-foreground mb-1">Purchase Amount</p>
                                <p className="font-medium truncate">
                                    {formatCurrency(application.purchaseAmount)}
                                </p>
                            </div>

                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-xs text-muted-foreground mb-1">Customer Equity</p>
                                <p className="font-medium truncate">
                                    {formatCurrency(application.equityContributionAmount)}
                                </p>
                            </div>

                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-xs text-muted-foreground mb-1">Facility Amount</p>
                                <p className="font-medium truncate">
                                    {formatCurrency(application.requestedAmount)}
                                </p>
                            </div>

                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-xs text-muted-foreground mb-1">Approved Amount</p>
                                <p className="font-medium flex items-center gap-1">
                                    <TbCurrencyNaira className="h-3 w-3 md:h-4 md:w-4 text-green-600 flex-shrink-0" />
                                    <span className="truncate">
                                        {application.approvedAmount ? formatCurrency(application.approvedAmount) : 'Pending'}
                                    </span>
                                </p>
                            </div>

                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-xs text-muted-foreground mb-1">Tenure</p>
                                <p className="font-medium flex items-center gap-1">
                                    <CalendarRange className="h-3 w-3 md:h-4 md:w-4 text-blue-600 flex-shrink-0" />
                                    {application.tenureMonths} months
                                </p>
                            </div>

                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-xs text-muted-foreground mb-1">Markup</p>
                                <p className="font-medium flex items-center gap-1">
                                    <Percent className="h-3 w-3 md:h-4 md:w-4 text-purple-600 shrink-0" />
                                    {application.interestRate}%
                                </p>
                            </div>

                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-xs text-muted-foreground mb-1">Submitted</p>
                                <p className="font-medium flex items-center gap-1">
                                    <Calendar className="h-3 w-3 md:h-4 md:w-4 text-gray-600 flex-shrink-0" />
                                    <span className="truncate">{dateFormatter(application.submittedAt)}</span>
                                </p>
                            </div>
                        </div>

                        {/* Purpose */}
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <p className="text-xs text-muted-foreground mb-1">Purpose</p>
                            <p className="text-sm line-clamp-2">{application.purpose || 'Not specified'}</p>
                        </div>

                        {/* Collapsible Sections for Mobile */}
                        <div className="space-y-4 md:hidden">
                            {/* Application Items - Mobile */}
                            {application.loanApplicationItems && application.loanApplicationItems.length > 0 && (
                                <div className="border rounded-lg p-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-sm font-medium flex items-center gap-2">
                                            <Package className="h-4 w-4" />
                                            Items ({application.loanApplicationItems.length})
                                        </p>
                                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                    <div className="space-y-1">
                                        {application.loanApplicationItems.slice(0, 2).map((item) => (
                                            <div key={item.id} className="flex justify-between items-center text-sm">
                                                <span className="truncate mr-2">{item.productName}</span>
                                                <span className="font-medium">{formatCurrency(item.totalPrice)}</span>
                                            </div>
                                        ))}
                                        {application.loanApplicationItems.length > 2 && (
                                            <p className="text-xs text-muted-foreground text-center">
                                                +{application.loanApplicationItems.length - 2} more items
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Proforma Invoices - Mobile */}
                            {application.proformaInvoices && application.proformaInvoices.length > 0 && (
                                <div className="border rounded-lg p-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-sm font-medium flex items-center gap-2">
                                            <Receipt className="h-4 w-4" />
                                            Invoices ({application.proformaInvoices.length})
                                        </p>
                                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                    <div className="space-y-1">
                                        {application.proformaInvoices.slice(0, 2).map((invoice) => (
                                            <div key={invoice.id} className="flex justify-between items-center text-sm">
                                                <span className="truncate mr-2">{invoice.vendorName}</span>
                                                <span className="font-medium">{formatCurrency(invoice.totalAmount)}</span>
                                            </div>
                                        ))}
                                        {application.proformaInvoices.length > 2 && (
                                            <p className="text-xs text-muted-foreground text-center">
                                                +{application.proformaInvoices.length - 2} more invoices
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Desktop Sections */}
                        <div className="hidden md:block space-y-4">
                            {/* Application Items - Desktop */}
                            {application.loanApplicationItems && application.loanApplicationItems.length > 0 && (
                                <div className="border rounded-lg p-4">
                                    <p className="text-sm font-medium mb-3 flex items-center gap-2">
                                        <Package className="h-4 w-4" />
                                        Request Items ({application.loanApplicationItems.length})
                                    </p>
                                    <div className="space-y-2">
                                        {application.loanApplicationItems.map((item) => (
                                            <div key={item.id} className="flex justify-between items-center text-sm">
                                                <div className="flex-1">
                                                    <span className="font-medium">{item.productName}</span>
                                                    <span className="text-muted-foreground ml-2">× {item.quantity}</span>
                                                </div>
                                                <span className="font-medium">{formatCurrency(item.totalPrice)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Proforma Invoices - Desktop */}
                            {application.proformaInvoices && application.proformaInvoices.length > 0 && (
                                <div className="border rounded-lg p-4">
                                    <p className="text-sm font-medium mb-3 flex items-center gap-2">
                                        <Receipt className="h-4 w-4" />
                                        Proforma Invoices ({application.proformaInvoices.length})
                                    </p>
                                    <div className="space-y-2">
                                        {application.proformaInvoices.map((invoice) => (
                                            <div key={invoice.id} className="flex justify-between items-center text-sm">
                                                <div className="flex-1">
                                                    <span className="font-medium">{invoice.vendorName}</span>
                                                    <span className="text-muted-foreground ml-2">- {invoice.productName}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium">{formatCurrency(invoice.totalAmount)}</span>
                                                    {invoice.invoiceFileUrl && (
                                                        <Button variant="ghost" size="sm" className="h-6  p-0 w-fit">
                                                            <Download className="h-3 w-3" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Side Panel - Responsive */}
                    <div className="md:col-span-1 lg:col-span-2">
                        <div className="bg-gray-50 rounded-lg p-4 md:p-5 h-full">
                            <div className="space-y-4">
                                <div className="text-center md:text-left">
                                    <p className="text-xs text-muted-foreground mb-1">Reviewer</p>
                                    <p className="font-medium flex items-center gap-2 justify-center md:justify-start">
                                        <User className="h-4 w-4 shrink-0" />
                                        <span className="truncate">{application.reviewerName || 'Not assigned'}</span>
                                    </p>
                                </div>

                                <div className="text-center md:text-left">
                                    <p className="text-xs text-muted-foreground mb-1">Reviewed At</p>
                                    <p className="font-medium">
                                        {application.reviewedAt ? dateFormatter(application.reviewedAt) : 'Pending'}
                                    </p>
                                </div>

                                {/* Mobile Action Buttons */}
                                <div className="flex flex-col gap-2 md:hidden">
                                    <Button className="w-full" size="sm" variant={"outline"}>
                                        <Link href={`/facility-requests/${application.id}`} className="flex items-center justify-center gap-2 w-full">
                                            <Eye className="h-4 w-4" />
                                            View Details
                                        </Link>
                                    </Button>
                                    {application.status === 'SUBMITTED' && (
                                        <Button variant="secondary" size="sm" className="w-full">
                                            <FileCheck className="h-4 w-4 mr-2" />
                                            Review Application
                                        </Button>
                                    )}

                                </div>

                                {/* Desktop Action Buttons */}
                                <div className="hidden md:flex flex-col gap-3 pt-2">
                                    <Button variant="outline" className="w-fit justify-start" asChild>
                                        <Link href={`/facility-requests/${application.id}`} className="flex items-center gap-2 w-full">
                                            <Eye className="h-4 w-4" />
                                            View Details
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Timeline - Responsive */}
                <div className="border-t pt-4 md:pt-6">
                    <p className="text-sm font-medium mb-3 md:mb-4">Application Timeline</p>
                    <div className="hidden md:flex items-center justify-between text-sm">
                        {/* Desktop Timeline */}
                        {[
                            { label: 'Draft', date: application.createdAt, iconColor: 'bg-gray-400' },
                            { label: 'Submitted', date: application.submittedAt, iconColor: 'bg-blue-500' },
                            { label: 'Reviewed', date: application.reviewedAt, iconColor: application.reviewedAt ? 'bg-purple-500' : 'bg-gray-300' },
                            { label: 'Approved', date: application.approvedAt, iconColor: application.approvedAt ? 'bg-green-500' : 'bg-gray-300' },
                            { label: 'Disbursed', date: application.disbursedAt, iconColor: application.disbursedAt ? 'bg-green-600' : 'bg-gray-300' }
                        ].map((stage, index) => (
                            <React.Fragment key={stage.label}>
                                <div className="text-center flex-1">
                                    <div className={`w-3 h-3 ${stage.iconColor} rounded-full mx-auto mb-2`}></div>
                                    <p className="text-xs font-medium">{stage.label}</p>
                                    <p className="text-xs text-muted-foreground truncate">
                                        {stage.date ? dateFormatter(stage.date) : 'Pending'}
                                    </p>
                                </div>
                                {index < 4 && <div className="flex-1 h-0.5 bg-gray-200"></div>}
                            </React.Fragment>
                        ))}
                    </div>

                    {/* Mobile Timeline */}
                    <div className="md:hidden overflow-x-auto pb-2">
                        <div className="flex items-center min-w-max space-x-8 px-2">
                            {[
                                { label: 'Draft', date: application.createdAt, iconColor: 'bg-gray-400' },
                                { label: 'Submitted', date: application.submittedAt, iconColor: 'bg-blue-500' },
                                { label: 'Reviewed', date: application.reviewedAt, iconColor: application.reviewedAt ? 'bg-purple-500' : 'bg-gray-300' },
                                { label: 'Approved', date: application.approvedAt, iconColor: application.approvedAt ? 'bg-green-500' : 'bg-gray-300' },
                                { label: 'Disbursed', date: application.disbursedAt, iconColor: application.disbursedAt ? 'bg-green-600' : 'bg-gray-300' }
                            ].map((stage) => (
                                <div key={stage.label} className="text-center min-w-16">
                                    <div className={`w-2 h-2 ${stage.iconColor} rounded-full mx-auto mb-1`}></div>
                                    <p className="text-xs font-medium">{stage.label}</p>
                                    <p className="text-xs text-muted-foreground truncate">
                                        {stage.date ? dateFormatter(stage.date).split(' ')[0] : '-'}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

export default LoanApplicationCard
