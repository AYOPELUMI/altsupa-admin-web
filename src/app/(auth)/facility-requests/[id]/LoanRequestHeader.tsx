'use client';

import { ArrowLeft, MoreHorizontal, CheckCircle, XCircle, Eye, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { getStatusConfig } from './status-config';
import { LoanApplication } from '../api/get-all-loan-applications';
import PermissionGuard from '@/components/permissions/permission-protected-components';
import useModal from '@/hooks/useModal';
import ApprovalModal from '../components/ApprovalModal';
import { useState } from 'react';
import RejectModal from '../components/RejectModal';
import Link from 'next/link';
import { useResendLoanApplicationApprovalEmailApi } from '../api/resend-approval-email';
import { useDisburseLoanApplicationApi } from '../api/initiate-disburse-loan-approval';
import toast from 'react-hot-toast';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useCancelLoanApplicationApi } from '../api/cancel-loan-application';
import { useForm } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useVerifyDisburseLoanApplicationApi } from '../api/verify-disburse-loan-approval';
import LoanApplicationPreviewModal from '../../user-management/profile/[id]/self-request/components/LoanApplicationPreviewModal';
import { useConfirmSelfRequestApi } from '../../user-management/profile/[id]/self-request/api/confirm-self-request';
import { useConfirmCheckoutSelfRequestApi } from '../../user-management/profile/[id]/self-request/api/confirm-checkout-self-request';
import { PlatformFeeCalculator } from '../components/PlatformFeeCalculator';
import AddRepaymentAccountModal from '../components/AddRepaymentAccountModal';

interface LoanRequestHeaderProps {
    loanRequest: LoanApplication;
    onBack: () => void;
    showStatusModal: boolean;
    refetech: () => void;
    setShowStatusModal: (show: boolean) => void;
    newStatus: string;
    setNewStatus: (status: string) => void;
    notes: string;
    setNotes: (notes: string) => void;
    onStatusChange: () => void;
    onPerformStatusChange: (status: string) => void;
    onViewRepayment: (loanId: string) => void;
    onCreateSchedule: (loanId: number) => void;
}


export const repaymentPermissions = [
    // "create_loanapproval:id:int/executive-director/approve",
    // "create_loanapproval:id:int/executive-director/reject",
    "create_loanapproval:id:int/product-manager/approve",
    "create_loanapproval:id:int/product-manager/reject",
    // "create_loanapproval:id:int/risk-assessment/approve",
    // "create_loanapproval:id:int/risk-assessment/reject",
    // "create_loanapproval:id:int/sharia-compliance/approve",
    // "create_loanapproval:id:int/sharia-compliance/reject"
];

export default function LoanRequestHeader({
    loanRequest,
    onBack,
    showStatusModal,
    setShowStatusModal,
    newStatus,
    setNewStatus,
    notes,
    setNotes,
    onStatusChange,
    onPerformStatusChange,
    refetech,
    onViewRepayment,
    onCreateSchedule
}: LoanRequestHeaderProps) {
    const statusInfo = getStatusConfig(loanRequest.status);
    const StatusIcon = statusInfo.icon;
    const { isOpen: approveOpen, toggle: approveToggle } = useModal()
    const { isOpen: rejectOpen, toggle: rejectToggle } = useModal()
    const { isOpen: cancelOpen, toggle: cancelToggle } = useModal()
    const {
        isOpen: repaymentAccountOpen,
        toggle: repaymentAccountToggle,
        setIsOpen: setRepaymentAccountOpen,
    } = useModal()
    const [roleName, setRoleName] = useState<string>("")
    const resendEmail = useResendLoanApplicationApprovalEmailApi()
    const disburseLoanAplication = useDisburseLoanApplicationApi()
    const verifyDisburse = useVerifyDisburseLoanApplicationApi()
    const cancelLoanRequest = useCancelLoanApplicationApi()
    const [reason, setReason] = useState("")
    const [error, setError] = useState<String | null>("")
    const [transferReference, setTransferReference] = useState<string | null>(null)


    const { isOpen, toggle } = useModal()
    const confirmRequest = useConfirmSelfRequestApi()
    const cartConfirm = useConfirmCheckoutSelfRequestApi()
    const applicationStatus = loanRequest.status.toUpperCase()
    const internalStatus = loanRequest.internalStatus.toUpperCase()
    const hasDisbursementStarted =
        applicationStatus.includes("DISBURSEMENT") ||
        internalStatus.includes("DISBURSEMENT") ||
        applicationStatus.includes("DISBURSED") ||
        internalStatus.includes("DISBURSED") ||
        Boolean(loanRequest.disbursementReference || transferReference)
    const canInitiateDisbursement =
        applicationStatus === "USER_ACCEPTED" &&
        !["INTERNAL_APPROVAL_MAKER", "INTERNAL_APPROVAL_CHECKER"].includes(internalStatus) &&
        !hasDisbursementStarted

    const handleInitiateDisbursement = async () => {
        try {
            const response = await disburseLoanAplication.mutateAsync({ id: loanRequest.id });
            const ref = response.data.transferReference as string;
            setTransferReference(ref);
            refetech()
            toast.success("Disbursement initiated!");
        } catch (error) {

        }
    }

    const handleApproveDisbursement = async () => {
        if (!loanRequest.disbursementReference) return;
        try {
            await verifyDisburse.mutateAsync({ id: loanRequest.id, transferReference: loanRequest.disbursementReference ?? "" });
            toast.success("Disbursement approved!");
            setTransferReference(null);
            refetech();
        } catch (error) {

        }
    }

    const handleResendEmail = async () => {
        try {
            await resendEmail.mutateAsync({ id: loanRequest.id });
            toast.success("Email resent!");
            refetech()
        } catch (error) {

        }
    }

    const handleCancelLoanRequest = async () => {
        if (reason.trim() == "") {
            return setError("Cancel reason is required!");
        }
        try {
            await cancelLoanRequest.mutateAsync({ id: loanRequest.id, reason: "" });
            toast.success("Request Cancelled!");
            cancelToggle()
            refetech()
        } catch (error) {

        }
    }



    const handleApprove = (role: string) => {
        setRoleName(role)
        approveToggle();
    }
    const handleReject = (role: string) => {
        setRoleName(role)
        rejectToggle();
    }

    return (
        <>
            {isOpen && (<LoanApplicationPreviewModal loading={confirmRequest.isPending} isOpen={loanRequest.status.toLocaleUpperCase() == "DRAFT"} onClose={toggle} application={loanRequest} onSubmit={async () => {
                try {
                    if (loanRequest.loanType == "BUY_FACILITY") {

                        await cartConfirm.mutateAsync({ userId: loanRequest?.userId ?? "", loanApplicationIds: [loanRequest.id] })
                    }
                    else {

                        await confirmRequest.mutateAsync({ userId: loanRequest?.userId ?? "", id: loanRequest?.id })
                    }
                    toast.success("Request Confirmed!");
                    refetech();
                    toggle()

                } catch (error) {

                }
            }} />)}
            {approveOpen && (
                <ApprovalModal refetch={refetech} application={loanRequest} isOpen={approveOpen} toggle={approveToggle} rule={loanRequest.rules} roleName={roleName} />
            )}
            {rejectOpen && (
                <RejectModal refetch={refetech} applicationId={loanRequest.id} isOpen={rejectOpen} toggle={rejectToggle} roleName={roleName} />
            )}
            {repaymentAccountOpen && (
                <AddRepaymentAccountModal
                    applicationId={loanRequest.id}
                    isOpen={repaymentAccountOpen}
                    toggle={setRepaymentAccountOpen}
                    refetch={refetech}
                />
            )}
            <ConfirmDialog
                title={'Cancel Request Application'}
                description={'Are you sure you want to cancel the facility request application?'}
                confirmText={'Yes, cancel'}
                cancelText={'No'}
                isOpen={cancelOpen}
                onOpenChange={cancelToggle}
                loading={cancelLoanRequest.isPending}
                onConfirm={handleCancelLoanRequest}
                variant={"destructive"}
                children={
                    <>
                        <Label
                            className={cn(error && "text-destructive")}
                            id='reason'>Reason</Label>

                        <Textarea id='reason' name='reason' value={reason} onChange={(e) => { setReason(e.target.value); setError(null); }} className={cn(error && ("border-red-500 focus-visible:ring-red-500. placeholder:text-red-500"))} />
                        {error && (
                            <p className={cn("text-[0.8rem] font-medium text-destructive")}>
                                {error}
                            </p>
                        )}
                    </>

                }
                buttonText={""} />
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div onClick={onBack} className="flex items-center gap-2 cursor-pointer">
                        <ArrowLeft size={20} />
                        Back
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Facility Request Details</h1>
                        <p className="text-gray-600">REQUEST ID: {loanRequest.applicationNumber}</p>
                        <p className="text-gray-600">ID: {loanRequest.id}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                    <Badge variant={loanRequest.internalStatus.toLocaleLowerCase() as any} >

                        {loanRequest.internalStatus}
                    </Badge>

                    <PlatformFeeCalculator
                        applicationId={loanRequest.id}
                        applicationNumber={loanRequest.applicationNumber}
                    />

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => repaymentAccountToggle()}>
                                Add Repayment Account
                            </DropdownMenuItem>
                            {/* <DropdownMenuItem onClick={() => onPerformStatusChange('approved')}>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Approve
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onPerformStatusChange('rejected')}>
                            <XCircle className="mr-2 h-4 w-4" />
                            Reject
                        </DropdownMenuItem>
                        <Separator /> */}
                            <DropdownMenuItem onClick={() => onViewRepayment(loanRequest.applicationNumber)}>
                                <Eye className="mr-2 h-4 w-4" />
                                View Repayment
                            </DropdownMenuItem>
                            {!["INITIATED", "SUBMITTED"].includes(loanRequest.internalStatus) && (<PermissionGuard requiredPermissions={["create_repaymentschedule:reschedule"]}>
                                <DropdownMenuItem>
                                    <Link href={"./reschedule"}>
                                        Reschedule Repayment
                                    </Link>
                                </DropdownMenuItem>
                            </PermissionGuard>)}
                            <PermissionGuard requiredPermissions={repaymentPermissions}>

                                {(loanRequest.internalStatus == "SUBMITTED" && (loanRequest.status == "SUBMITTED" || loanRequest.status == "UNDER_REVIEW")) && (<DropdownMenuItem onClick={() => onCreateSchedule(loanRequest.id)}>
                                    <Calendar className="mr-2 h-4 w-4" />
                                    Create Repayment Schedule
                                </DropdownMenuItem>)}
                            </PermissionGuard>
                            {loanRequest.internalStatus == "INTERNAL_APPROVAL_MAKER" && (<PermissionGuard requiredPermissions={[
                                "create_loanapproval:id:int/internal-approval/maker/approve",
                                "create_loanapproval:id:int/internal-approval/maker/reject",
                            ]}>
                                <DropdownMenuSeparator />

                                <DropdownMenuItem className='text-chart-2' onSelect={() => handleApprove("maker")}>
                                    Internal Approval Maker — Approve
                                </DropdownMenuItem>
                                <DropdownMenuItem className='text-destructive' onSelect={() => handleReject("maker")}>

                                    Internal Approval Maker — Reject
                                </DropdownMenuItem>
                            </PermissionGuard>)}
                            {loanRequest.internalStatus == "INTERNAL_APPROVAL_CHECKER" && (<PermissionGuard requiredPermissions={[
                                "create_loanapproval:id:int/internal-approval/checker/approve",
                                "create_loanapproval:id:int/internal-approval/checker/reject",]}>
                                <DropdownMenuSeparator />

                                <DropdownMenuItem className='text-chart-2' onSelect={() => handleApprove("checker")}>
                                    Internal Approval Checker — Approve
                                </DropdownMenuItem>
                                <DropdownMenuItem className='text-destructive' onSelect={() => handleReject("checker")}>
                                    Internal Approval Checker — Reject
                                </DropdownMenuItem>
                            </PermissionGuard>)}
                            {loanRequest.status == "APPROVED" && (<PermissionGuard requiredPermissions={["create_loanapproval:id:int/resend-approval-email"]}>
                                <DropdownMenuSeparator />

                                <DropdownMenuItem onClick={handleResendEmail}>Resend Approval Email</DropdownMenuItem>
                            </PermissionGuard>)}
                            {loanRequest.internalStatus == "EXECUTIVE_DIRECTOR" && (
                                <>
                                    <PermissionGuard requiredPermissions={[
                                        "create_loanapproval:id:int/executive-director/approve",
                                        "create_loanapproval:id:int/executive-director/reject",]}>
                                        <DropdownMenuSeparator />

                                        <DropdownMenuItem className='text-chart-2' onSelect={() => handleApprove("executive-director")}>
                                            Executive Director Approve
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className='text-destructive' onSelect={() => handleReject("executive-director")}>

                                            Executive Director Reject
                                        </DropdownMenuItem>

                                    </PermissionGuard>
                                </>
                            )}
                            {loanRequest.status == "AWAITING_USER_ACCEPTANCE" && (
                                <DropdownMenuItem>
                                    <Link href={`/facility-requests/${loanRequest.id}/requirements-form`}>
                                        Accept & Pay Request Requirements
                                    </Link>
                                </DropdownMenuItem>
                            )}
                            {canInitiateDisbursement && (
                                <>
                                    <PermissionGuard requiredPermissions={["create_loanapproval:id:int/disburse/initiate"]}>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={handleInitiateDisbursement}
                                            disabled={disburseLoanAplication.isPending}
                                        >
                                            Initiate Disbursement
                                        </DropdownMenuItem>
                                    </PermissionGuard>
                                </>
                            )}
                            {(applicationStatus === "DISBURSEMENT_INITIATED" || internalStatus === "DISBURSEMENT_INITIATED") && (
                                <PermissionGuard requiredPermissions={["create_loanapproval:id:int/disburse/verify"]}>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={handleApproveDisbursement}
                                        disabled={verifyDisburse.isPending}
                                    >
                                        Final AltSupa Disbursement Approval
                                    </DropdownMenuItem>
                                </PermissionGuard>)}

                            {!hasDisbursementStarted && (
                                <PermissionGuard requiredPermissions={["create_loanapproval:id:int/cancel"]}>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem className='text-destructive' onClick={() => cancelToggle()}>Cancel Request</DropdownMenuItem>
                                </PermissionGuard>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </>
    );
}
