import React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge, BadgeProps, badgeVariants } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CalendarIcon, UserIcon, FileTextIcon } from "lucide-react";
import { LoanApplication } from "@/app/(auth)/facility-requests/api/get-all-loan-applications";
import { formatCurrency } from "@/lib/utils";
import { EquityContributionSection } from "@/app/(auth)/facility-requests/components/EquityContributionSection";
import { TbCurrencyNaira } from "react-icons/tb";
import { AssistedEquityEditor } from "./AssistedEquityEditor";

interface LoanApplicationPreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    application: LoanApplication | null;
    onSubmit?: () => void;
    loading: boolean
}

const statusColors = {
    SUBMITTED: "bg-blue-100 text-blue-800",
    APPROVED: "bg-green-100 text-green-800",
    DRAFT: "bg-gray-100 text-gray-800",
    UNDER_REVIEW: "bg-yellow-100 text-yellow-800",
    USER_ACCEPTED: "bg-purple-100 text-purple-800",
    USER_REJECTED: "bg-red-100 text-red-800",
};

const LoanApplicationPreviewModal: React.FC<LoanApplicationPreviewModalProps> = ({
    isOpen,
    onClose,
    application,
    onSubmit,
    loading
}) => {
    if (!application) return null;

    const formatDate = (date?: Date) => {
        if (!date) return "Not set";
        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };


    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">
                        Request Application Preview
                    </DialogTitle>
                    <DialogDescription>
                        Application #{application.applicationNumber}
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="h-[calc(90vh-120px)] pr-4">
                    <div className="space-y-6">
                        {/* Status Badge */}
                        <div className="flex justify-between items-center">
                            <Badge variant={application.status.toLocaleLowerCase() as BadgeProps["variant"]}>
                                {application.status.replace("_", " ")}
                            </Badge>
                            <span className="text-sm text-gray-500">
                                Internal Status: {application.internalStatus}
                            </span>
                        </div>

                        {/* Basic Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <FileTextIcon className="h-5 w-5" />
                                    Basic Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Application Number</p>
                                    <p className="text-base">{application.applicationNumber}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Core Banking Deal Number</p>
                                    <p className="text-base">{application.coreBankingDealNumber || "N/A"}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Request Type</p>
                                    <p className="text-base">{application.loanType.replace("_", " ")}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Channel</p>
                                    <p className="text-base">{application.channel?.name}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Purpose</p>
                                    <p className="text-base">{application.purpose ?? "No description"}</p>
                                </div>
                                {application.categories && (
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Categories</p>
                                        <p className="text-base">{application.categories}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* User Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <UserIcon className="h-5 w-5" />
                                    Applicant Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Name</p>
                                    <p className="text-base">{application.userName}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Email</p>
                                    <p className="text-base">{application.userEmail}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">User ID</p>
                                    <p className="text-base">{application.userId}</p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Financial Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <TbCurrencyNaira className="h-5 w-5" />
                                    Financial Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Facility Amount</p>
                                    <p className="text-base font-semibold text-blue-600">
                                        {formatCurrency(application.requestedAmount)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Approved Amount</p>
                                    <p className="text-base font-semibold text-green-600">
                                        {application.approvedAmount ? formatCurrency(application.approvedAmount) : "Not approved"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Total Amount</p>
                                    <p className="text-base font-semibold">
                                        {formatCurrency(application.totalAmount)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Tenure</p>
                                    <p className="text-base">{application.tenureMonths} months</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Markup Rate</p>
                                    <p className="text-base">{application.interestRate}%</p>
                                </div>
                            </CardContent>
                        </Card>

                        <AssistedEquityEditor
                            userId={application.userId}
                            applicationId={application.id}
                            isDraft={application.status === "DRAFT"}
                        />
                        <EquityContributionSection application={application} />

                        {/* Timeline */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <CalendarIcon className="h-5 w-5" />
                                    Timeline
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Submitted At</p>
                                    <p className="text-base">{formatDate(application.submittedAt)}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Reviewed At</p>
                                    <p className="text-base">{formatDate(application.reviewedAt)}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Approved At</p>
                                    <p className="text-base">{formatDate(application.approvedAt)}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Disbursed At</p>
                                    <p className="text-base">{formatDate(application.disbursedAt)}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Created At</p>
                                    <p className="text-base">{formatDate(application.createdAt)}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Updated At</p>
                                    <p className="text-base">{formatDate(application.updatedAt)}</p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Review Information */}
                        {(application.reviewedBy || application.reviewerName || application.approvalNotes) && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Review Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {application.reviewerName && (
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">Reviewer</p>
                                            <p className="text-base">{application.reviewerName}</p>
                                        </div>
                                    )}
                                    {application.approvalNotes && (
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">Approval Notes</p>
                                            <p className="text-base">{application.approvalNotes}</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Loan Application Items */}
                        {application.loanApplicationItems && application.loanApplicationItems.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Request Items</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {application.loanApplicationItems.map((item, index) => (
                                            <div key={index} className="p-2 bg-gray-50 rounded">
                                                <pre className="text-sm">{JSON.stringify(item, null, 2)}</pre>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Proforma Invoices */}
                        {application.proformaInvoices && application.proformaInvoices.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Proforma Invoices</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {application.proformaInvoices.map((invoice, index) => (
                                            <div key={index} className="p-2 bg-gray-50 rounded">
                                                <pre className="text-sm">{JSON.stringify(invoice, null, 2)}</pre>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Rules */}
                        {application.rules && application.rules.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Rules</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {application.rules.map((rule, index) => (
                                            <div key={index} className="p-2 bg-gray-50 rounded">
                                                <pre className="text-sm">{JSON.stringify(rule, null, 2)}</pre>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Activities */}
                        {application.activities && application.activities.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Activities</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {application.activities.map((activity, index) => (
                                            <div key={index} className="p-2 bg-gray-50 rounded">
                                                <pre className="text-sm">{JSON.stringify(activity, null, 2)}</pre>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Manual Schedule */}
                        {application.manualSchedule && Object.keys(application.manualSchedule).length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Manual Schedule</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {Object.entries(application.manualSchedule).map(([date, amount]) => (
                                            <div key={date} className="flex justify-between p-2 bg-gray-50 rounded">
                                                <span className="font-medium">{new Date(date).toLocaleDateString()}</span>
                                                <span>{formatCurrency(amount)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    <DialogFooter className="flex gap-2 sm:gap-0 mt-5">
                        <Button disabled={loading} variant="outline" onClick={onClose}>
                            Close
                        </Button>
                        {onSubmit && (
                            <Button disabled={loading} onClick={onSubmit} className="bg-blue-600 hover:bg-blue-700">
                                Submit Application
                            </Button>
                        )}
                    </DialogFooter>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
};

export default LoanApplicationPreviewModal;
