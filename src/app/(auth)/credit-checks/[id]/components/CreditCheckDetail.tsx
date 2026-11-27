
"use client";

import { useState } from 'react';
import { getStatusColor, getStatusIcon } from './credit-check-utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    BanIcon,
    CalendarIcon,
    CreditCardIcon,
    UserIcon,
    CheckCircleIcon,
    ClockIcon,
    CheckCircle,
    ChevronLeftIcon,
    ChevronRightIcon,
    DownloadIcon,
    FileJsonIcon,
    FileTextIcon,
    Loader2Icon,
    RefreshCwIcon
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { CreditCheck } from '../../api/gett-all-credit-checks';
import { getCreditCheckStageLabel } from '../../api/credit-check-types';
import { dateFormatter, formatCurrency } from '@/lib/utils';
import { useGetStatementAnalysisApi } from '../../api/get-statement-analysis';
import { useGetAffordabilityAnalysisApi } from '../../api/get-affordability-analysis';
import {
    downloadLimitReportPdf,
    getAxiosErrorMessage,
    viewLimitReportHtml,
} from '../../components/download-utils';
import { StatementPreviewCard } from '../../components/StatementPreviewCard';
import { useExpireCreditCheckApi } from '../../api/expire-credit-check';
import {
    ChannelEligibility,
    useGetChannelEligibilitiesApi,
    useRecalculateChannelEligibilitiesApi,
} from '../../api/channel-eligibilities';
import { useAxios } from '@/hooks/useAxios';

interface CreditCheckDetailProps {
    data: CreditCheck;
}

export default function CreditCheckDetail({ data }: CreditCheckDetailProps) {
    const axiosInstance = useAxios();
    const StatusIcon = getStatusIcon(data.status);
    const statusColor = getStatusColor(data.status);
    const [expireDialogOpen, setExpireDialogOpen] = useState(false);
    const [limitReportAction, setLimitReportAction] = useState<"pdf" | "html" | "recalculate" | null>(null);
    const requestId = data.statementProcessingRequestId;
    const creditCheckId = data.id;
    const statementAnalysis = useGetStatementAnalysisApi(requestId);
    const affordabilityAnalysis = useGetAffordabilityAnalysisApi(requestId);
    const channelEligibilities = useGetChannelEligibilitiesApi(creditCheckId);
    const recalculateChannelEligibilities = useRecalculateChannelEligibilitiesApi();
    const expireCreditCheck = useExpireCreditCheckApi();
    const canExpire = data.status !== "EXPIRED" && (creditCheckId !== null || requestId !== null);
    const canGenerateLimitReport = data.status === "COMPLETED" && creditCheckId !== null;

    const handleLimitReport = async (action: "pdf" | "html" | "recalculate") => {
        if (creditCheckId === null) {
            return;
        }

        setLimitReportAction(action);

        try {
            if (action === "html") {
                await viewLimitReportHtml(axiosInstance, creditCheckId);
                return;
            }

            await downloadLimitReportPdf(axiosInstance, creditCheckId, {
                recalculate: action === "recalculate",
            });
        } catch (error) {
            toast.error(
                await getAxiosErrorMessage(
                    error,
                    "Unable to generate credit limit report."
                )
            );
        } finally {
            setLimitReportAction(null);
        }
    };

    const handleExpireCreditCheck = async () => {
        if (!canExpire) {
            return;
        }

        try {
            const response = await expireCreditCheck.mutateAsync(
                creditCheckId !== null
                    ? { creditCheckId }
                    : { statementProcessingRequestId: requestId! }
            );
            toast.success(response.message || "Credit check expired successfully.");
            setExpireDialogOpen(false);
        } catch (error) {
            toast.error(await getAxiosErrorMessage(error, "Unable to expire credit check."));
        }
    };

    const handleRecalculateLimits = async () => {
        if (creditCheckId === null) {
            return;
        }

        try {
            await recalculateChannelEligibilities.mutateAsync({ creditCheckId });
            toast.success("Channel credit limits recalculated successfully.");
        } catch (error) {
            toast.error(
                await getAxiosErrorMessage(
                    error,
                    "Unable to recalculate channel credit limits."
                )
            );
        }
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">


                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                                Credit Check Details
                            </h1>
                            <p className="text-gray-600 mt-2">
                                {data.id !== null ? "Application ID" : "Statement Request ID"}:{" "}
                                <span className="font-mono">
                                    {data.id ?? data.statementProcessingRequestId ?? "-"}
                                </span>
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {canGenerateLimitReport && (
                                <>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={limitReportAction !== null}
                                        onClick={() => handleLimitReport("html")}
                                    >
                                        {limitReportAction === "html" ? (
                                            <Loader2Icon className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <FileTextIcon className="h-4 w-4" />
                                        )}
                                        View Limit Report
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={limitReportAction !== null}
                                        onClick={() => handleLimitReport("pdf")}
                                    >
                                        {limitReportAction === "pdf" ? (
                                            <Loader2Icon className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <DownloadIcon className="h-4 w-4" />
                                        )}
                                        Download PDF
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={limitReportAction !== null}
                                        onClick={() => handleLimitReport("recalculate")}
                                    >
                                        {limitReportAction === "recalculate" ? (
                                            <Loader2Icon className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <RefreshCwIcon className="h-4 w-4" />
                                        )}
                                        Recalculate Report
                                    </Button>
                                </>
                            )}
                            {canExpire && (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    disabled={expireCreditCheck.isPending}
                                    onClick={() => setExpireDialogOpen(true)}
                                >
                                    {expireCreditCheck.isPending ? (
                                        <Loader2Icon className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <BanIcon className="h-4 w-4" />
                                    )}
                                    Expire Credit Check
                                </Button>
                            )}
                            <Badge
                                className={`px-4 py-2 text-sm font-medium ${statusColor}`}
                            >
                                <StatusIcon className="h-4 w-4 mr-2" />
                                {data.status}
                            </Badge>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - User Info */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* User Card */}
                        <Card className="shadow-lg border-gray-200">
                            <CardHeader className="bg-linear-to-r from-blue-50 to-indigo-50">
                                <CardTitle className="flex items-center gap-2 text-gray-800">
                                    <UserIcon className="h-5 w-5" />
                                    Applicant Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-sm text-gray-500">Full Name</p>
                                        <p className="font-semibold text-gray-900">
                                            {data.user.firstName} {data.user.lastName}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Email</p>
                                        <p className="font-semibold text-gray-900">
                                            {data.user.email}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">User ID</p>
                                        <p className="font-mono text-sm text-gray-700">
                                            {data.user.id}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Timeline */}
                        <Card className="shadow-lg border-gray-200">
                            <CardHeader className="bg-linear-to-r from-gray-50 to-gray-100">
                                <CardTitle className="flex items-center gap-2 text-gray-800">
                                    <ClockIcon className="h-5 w-5" />
                                    Timeline
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-sm text-gray-500">Created At</p>
                                        <p className="font-semibold text-gray-900">
                                            {dateFormatter(data.createdAt)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Last Updated</p>
                                        <p className="font-semibold text-gray-900">
                                            {dateFormatter(data.updatedAt)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Assessment Date</p>
                                        <p className="font-semibold text-gray-900">
                                            {dateFormatter(data.assessmentDate)}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Credit Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Credit Score & Amount */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card className="shadow-lg border-gray-200">
                                <CardHeader className="bg-linear-to-r from-emerald-50 to-green-50">
                                    <CardTitle className="flex items-center gap-2 text-gray-800">
                                        <CheckCircle className="h-5 w-5" />
                                        Credit Score
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="flex items-end justify-between">
                                        <div>
                                            <p className="text-4xl md:text-5xl font-bold text-gray-900">
                                                {data.creditScore ?? "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="shadow-lg border-gray-200">
                                <CardHeader className="bg-linear-to-r from-purple-50 to-violet-50">
                                    <CardTitle className="flex items-center gap-2 text-gray-800">
                                        <CreditCardIcon className="h-5 w-5" />
                                        Eligible Amount
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="space-y-4">
                                        <p
                                            className="max-w-full break-all text-3xl font-bold leading-tight text-gray-900 md:text-4xl 2xl:text-5xl"
                                            title={formatCurrency(data.eligibleAmount)}
                                        >
                                            {formatCurrency(data.eligibleAmount)}
                                        </p>
                                        <div className="pt-4 border-t border-gray-200">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-gray-500">{data.expiryDate ? 'Expired At' : 'Unused Deadline'}</span>
                                                <span className="font-semibold text-gray-900 flex items-center gap-1">
                                                    <CalendarIcon className="h-4 w-4" />
                                                    {dateFormatter(data.expiryDate ?? data.unusedExpiresAt ?? undefined)}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-400 mt-2">
                                                {data.isUsed ? `First used ${dateFormatter(data.firstUsedAt ?? undefined)}` : 'Must be attached to an application before this deadline'}
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Status Details */}
                        <Card className="shadow-lg border-gray-200">
                            <CardHeader className="bg-linear-to-r from-amber-50 to-orange-50">
                                <CardTitle className="flex items-center gap-2 text-gray-800">
                                    <CheckCircleIcon className="h-5 w-5" />
                                    Status Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200">
                                        <div>
                                            <p className="font-semibold text-gray-900">Current Status</p>
                                            <p className="text-sm text-gray-500">Application processing stage</p>
                                        </div>
                                        <Badge className={`px-3 py-1 ${statusColor}`}>
                                            {data.status}
                                        </Badge>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                        <DetailItem label="Record Type" value={formatDisplayValue(data.recordType)} />
                                        <DetailItem label="Current Stage" value={getCreditCheckStageLabel(data.currentStage)} />
                                        {data.provider && (
                                            <DetailItem label="Provider" value={formatDisplayValue(data.provider)} />
                                        )}
                                        {data.referenceId && (
                                            <DetailItem label="Reference ID" value={data.referenceId} />
                                        )}
                                        {data.statementProcessingRequestId !== null && (
                                            <DetailItem label="Statement Request ID" value={data.statementProcessingRequestId} />
                                        )}
                                        {data.errorClass && (
                                            <DetailItem label="Error Class" value={formatDisplayValue(data.errorClass)} />
                                        )}
                                    </div>

                                    {data.status === 'PENDING' && (
                                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                                            <p className="text-blue-800 font-medium">
                                                ⏳ Your application is being reviewed
                                            </p>
                                            <p className="text-blue-600 text-sm mt-1">
                                                We'll notify you once the assessment is complete.
                                            </p>
                                        </div>
                                    )}

                                    {data.status === 'COMPLETED' && (
                                        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                                            <p className="text-green-800 font-medium">
                                                ✅ Congratulations! Your application has been approved
                                            </p>
                                            <p className="text-green-600 text-sm mt-1">
                                                You're eligible for {formatCurrency(data.eligibleAmount)}
                                            </p>
                                        </div>
                                    )}

                                    {data.status === 'FAILED' && (
                                        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                                            <p className="font-semibold text-red-800">
                                                Credit check workflow failed
                                            </p>
                                            <p className="mt-1 text-sm text-red-700">
                                                {data.failureReason || data.errorClass || "No failure reason was provided."}
                                            </p>
                                        </div>
                                    )}

                                    {data.statementIdentity && (
                                        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                                            <div className="mb-3 flex items-center justify-between gap-3">
                                                <div>
                                                    <p className="font-semibold text-gray-900">Statement identity check</p>
                                                    <p className="text-sm text-gray-500">Sanitized values returned by the statement provider</p>
                                                </div>
                                                <Badge variant="outline">
                                                    {formatDisplayValue(data.statementIdentity.matchStatus)}
                                                </Badge>
                                            </div>
                                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                                <DetailItem label="Expected account name" value={data.statementIdentity.expectedAccountName} />
                                                <DetailItem label="Extracted account name" value={data.statementIdentity.extractedAccountName || "Not available"} />
                                                <DetailItem label="Extracted name source" value={data.statementIdentity.extractedNameSource || "Not available"} />
                                                <DetailItem label="Match reason" value={data.statementIdentity.matchReason} />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="shadow-lg border-gray-200">
                            <CardHeader className="bg-linear-to-r from-sky-50 to-blue-50">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <CardTitle className="flex items-center gap-2 text-gray-800">
                                        <CreditCardIcon className="h-5 w-5" />
                                        Channel Credit Limits
                                    </CardTitle>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={creditCheckId === null || recalculateChannelEligibilities.isPending}
                                        onClick={handleRecalculateLimits}
                                    >
                                        <RefreshCwIcon className={recalculateChannelEligibilities.isPending ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
                                        Recalculate Limits
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-6">
                                {channelEligibilities.isLoading ? (
                                    <p className="text-sm text-gray-500">Loading channel credit limits...</p>
                                ) : channelEligibilities.error ? (
                                    <p className="text-sm text-red-600">
                                        {channelEligibilities.error.message || "Unable to load channel credit limits."}
                                    </p>
                                ) : channelEligibilities.data?.length ? (
                                    <ChannelEligibilityCarousel eligibilities={channelEligibilities.data} />
                                ) : (
                                    <p className="text-sm text-gray-500">
                                        No channel credit limits available yet.
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {requestId !== null && (
                    <div className="mt-6 grid grid-cols-1 gap-6">
                        <StatementPreviewCard requestId={requestId} statementPassword={data.statementPassword} />

                        <Card className="shadow-lg border-gray-200">
                            <CardHeader className="bg-linear-to-r from-blue-50 to-cyan-50">
                                <CardTitle className="flex items-center gap-2 text-gray-800">
                                    <FileJsonIcon className="h-5 w-5" />
                                    Statement Analysis
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                {statementAnalysis.isLoading ? (
                                    <p className="text-sm text-gray-500">Loading statement analysis...</p>
                                ) : statementAnalysis.error ? (
                                    <p className="text-sm text-red-600">
                                        {statementAnalysis.error.message || "Statement analysis is not available yet."}
                                    </p>
                                ) : statementAnalysis.data ? (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <DetailItem label="Request ID" value={statementAnalysis.data.statementProcessingRequestId} />
                                            <DetailItem label="Provider" value={statementAnalysis.data.provider} />
                                            <DetailItem label="Status" value={statementAnalysis.data.processingStatus} />
                                            <DetailItem label="Statement Key" value={statementAnalysis.data.statementKey} />
                                            <DetailItem label="Periculum Key" value={statementAnalysis.data.periculumStatementKey ?? "-"} />
                                            <DetailItem label="Completed At" value={dateFormatter(statementAnalysis.data.completedAt ?? undefined)} />
                                        </div>
                                        <JsonBlock
                                            title="Analysis JSON"
                                            data={statementAnalysis.data.analysis}
                                        />
                                    </div>
                                ) : null}
                            </CardContent>
                        </Card>

                        <Card className="shadow-lg border-gray-200">
                            <CardHeader className="bg-linear-to-r from-green-50 to-emerald-50">
                                <CardTitle className="flex items-center gap-2 text-gray-800">
                                    <CreditCardIcon className="h-5 w-5" />
                                    Affordability Analysis
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                {affordabilityAnalysis.isLoading ? (
                                    <p className="text-sm text-gray-500">Loading affordability analysis...</p>
                                ) : affordabilityAnalysis.error ? (
                                    <p className="text-sm text-red-600">
                                        {affordabilityAnalysis.error.message || "Affordability analysis is not available yet."}
                                    </p>
                                ) : affordabilityAnalysis.data ? (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <DetailItem label="DTI" value={affordabilityAnalysis.data.dti} />
                                            <DetailItem label="Loan Tenure" value={`${affordabilityAnalysis.data.loanTenure} months`} />
                                            <DetailItem label="Affordability Amount" value={formatCurrency(affordabilityAnalysis.data.affordabilityAmount)} />
                                            <DetailItem
                                                label="Monthly Affordability"
                                                value={formatCurrency(affordabilityAnalysis.data.monthlyDisposableIncomeOrMonthlyAffordabilityAmount)}
                                            />
                                            <DetailItem
                                                label="Avg Monthly Repayment"
                                                value={formatCurrency(affordabilityAnalysis.data.averageMonthlyLoanRepaymentAmount)}
                                            />
                                            <DetailItem label="Assessed At" value={dateFormatter(affordabilityAnalysis.data.assessedAt)} />
                                            <DetailItem label="Provider" value={affordabilityAnalysis.data.provider} />
                                            <DetailItem label="Source" value={affordabilityAnalysis.data.source} />
                                            <DetailItem label="Statement Key" value={affordabilityAnalysis.data.statementKey} />
                                        </div>
                                        <JsonBlock
                                            title="Raw Response JSON"
                                            data={affordabilityAnalysis.data.rawResponse}
                                        />
                                    </div>
                                ) : null}
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>

            <AlertDialog open={expireDialogOpen} onOpenChange={setExpireDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Expire credit check?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will expire the selected {creditCheckId !== null ? "completed credit assessment" : "statement workflow"}.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={expireCreditCheck.isPending}>
                            Cancel
                        </AlertDialogCancel>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={expireCreditCheck.isPending}
                            onClick={handleExpireCreditCheck}
                        >
                            {expireCreditCheck.isPending && <Loader2Icon className="h-4 w-4 animate-spin" />}
                            Expire
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

const DetailItem = ({ label, value }: { label: string; value: string | number }) => (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 break-words font-semibold text-gray-900">{value}</p>
    </div>
);

const formatDisplayValue = (value: string) =>
    value
        .split("_")
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(" ");

const ChannelEligibilityCarousel = ({ eligibilities }: { eligibilities: ChannelEligibility[] }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const activeEligibility = eligibilities[Math.min(activeIndex, eligibilities.length - 1)];
    const hasMultiple = eligibilities.length > 1;

    const goToPrevious = () => {
        setActiveIndex((currentIndex) =>
            currentIndex === 0 ? eligibilities.length - 1 : currentIndex - 1
        );
    };

    const goToNext = () => {
        setActiveIndex((currentIndex) =>
            currentIndex === eligibilities.length - 1 ? 0 : currentIndex + 1
        );
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 rounded-lg border border-blue-100 bg-blue-50/60 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-900">
                        Showing {activeIndex + 1} of {eligibilities.length} channel limit{eligibilities.length === 1 ? "" : "s"}
                    </p>
                    <p className="text-xs text-gray-500">
                        Use the controls to review each channel without expanding the page.
                    </p>
                </div>
                {hasMultiple && (
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={goToPrevious}
                        >
                            <ChevronLeftIcon className="h-4 w-4" />
                            Previous
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={goToNext}
                        >
                            Next
                            <ChevronRightIcon className="h-4 w-4" />
                        </Button>
                    </div>
                )}
            </div>

            <ChannelEligibilityCard eligibility={activeEligibility} />

            {hasMultiple && (
                <div className="flex flex-wrap gap-2">
                    {eligibilities.map((eligibility, index) => (
                        <button
                            key={eligibility.id}
                            type="button"
                            onClick={() => setActiveIndex(index)}
                            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${index === activeIndex
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                                }`}
                        >
                            {eligibility.channelName}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

const ChannelEligibilityCard = ({ eligibility }: { eligibility: ChannelEligibility }) => (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-gray-900">
                        {eligibility.channelName}
                    </h3>
                    {eligibility.productName && (
                        <Badge variant="secondary">{eligibility.productName}</Badge>
                    )}
                    <Badge variant={eligibility.isEligible ? "accepted" : "rejected"}>
                        {eligibility.isEligible ? "Eligible" : "Not eligible"}
                    </Badge>
                </div>
                {!eligibility.isEligible && eligibility.reason && (
                    <p className="mt-2 text-sm text-red-600">{eligibility.reason}</p>
                )}
            </div>
            <p className="text-sm text-gray-500">
                Calculated {dateFormatter(eligibility.calculatedAt)}
            </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <DetailItem
                label="Final Eligible Amount"
                value={formatCurrency(eligibility.eligibleAmount)}
            />
            <DetailItem
                label="Raw Eligible Amount"
                value={formatCurrency(eligibility.rawEligibleAmount)}
            />
            <DetailItem
                label="Channel Minimum"
                value={formatCurrency(eligibility.channelMinimumAmount)}
            />
            <DetailItem
                label="Channel Maximum"
                value={formatCurrency(eligibility.channelMaximumAmount)}
            />
        </div>

        <details className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3">
            <summary className="cursor-pointer text-sm font-semibold text-gray-800">
                View calculation data
            </summary>
            <div className="mt-3">
                <JsonBlock
                    title="Calculation Data"
                    data={eligibility.calculationData}
                />
            </div>
        </details>
    </div>
);

const JsonBlock = ({ title, data }: { title: string; data: unknown }) => (
    <div>
        <p className="mb-2 text-sm font-semibold text-gray-900">{title}</p>
        <pre className="max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-100">
            {JSON.stringify(data, null, 2)}
        </pre>
    </div>
);
