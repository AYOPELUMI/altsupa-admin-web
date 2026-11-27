"use client";

import { useMemo, useState } from "react";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { EyeIcon, Loader2Icon } from "lucide-react";
import toast from "react-hot-toast";

import { StatementPreviewCard } from "@/app/(auth)/credit-checks/components/StatementPreviewCard";
import { DataTable } from "@/components/datatable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { dateFormatter } from "@/lib/utils";
import {
  BusinessCreditCheckReview,
  useGetBusinessCreditCheckReviewQueueApi,
} from "../api/get-review-queue";
import {
  useApproveBusinessCreditCheckApi,
  useRejectBusinessCreditCheckApi,
} from "../api/review-actions";
import BusinessDocumentButton from "./BusinessDocumentButton";

const columnHelper = createColumnHelper<BusinessCreditCheckReview>();

const getApplicantName = (review: BusinessCreditCheckReview) => {
  const fullName = [review.user?.firstName, review.user?.lastName]
    .filter(Boolean)
    .join(" ");
  return fullName || `User ${review.userId}`;
};

export default function BusinessReviewQueue() {
  const reviewQueue = useGetBusinessCreditCheckReviewQueueApi();
  const approveReview = useApproveBusinessCreditCheckApi();
  const rejectReview = useRejectBusinessCreditCheckApi();
  const [selectedReview, setSelectedReview] =
    useState<BusinessCreditCheckReview | null>(null);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [handledIds, setHandledIds] = useState<number[]>([]);

  const rows = useMemo(
    () =>
      (reviewQueue.data?.data ?? []).filter(
        (review) => !handledIds.includes(review.id)
      ),
    [handledIds, reviewQueue.data?.data]
  );

  const isSubmitting = approveReview.isPending || rejectReview.isPending;

  const closeReview = () => {
    if (isSubmitting) return;
    setSelectedReview(null);
    setShowRejectForm(false);
    setRejectionReason("");
  };

  const markHandled = (reviewId: number) => {
    setHandledIds((current) => [...current, reviewId]);
    setSelectedReview(null);
    setShowRejectForm(false);
    setRejectionReason("");
  };

  const approveSelectedReview = async () => {
    if (!selectedReview) return;

    try {
      const response = await approveReview.mutateAsync({
        requestId: selectedReview.id,
      });
      markHandled(selectedReview.id);
      toast.success(
        response.message ||
          "Business credit check approved and submitted for statement analysis."
      );
    } catch {
      // Errors are displayed by the Axios interceptor.
    }
  };

  const rejectSelectedReview = async () => {
    if (!selectedReview || !rejectionReason.trim()) return;

    try {
      const response = await rejectReview.mutateAsync({
        requestId: selectedReview.id,
        reason: rejectionReason.trim(),
      });
      markHandled(selectedReview.id);
      toast.success(response.message || "Business credit check rejected.");
    } catch {
      // Errors are displayed by the Axios interceptor.
    }
  };

  const columns = useMemo<ColumnDef<BusinessCreditCheckReview, any>[]>(
    () => [
      columnHelper.accessor("id", {
        header: "ID",
      }),
      columnHelper.display({
        id: "applicant",
        header: "Applicant",
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{getApplicantName(row.original)}</p>
            <p className="text-xs text-gray-500">
              {row.original.user?.email || `User ID: ${row.original.userId}`}
            </p>
          </div>
        ),
      }),
      columnHelper.display({
        id: "documents",
        header: "CAC Documents",
        cell: ({ row }) => (
          <span>{row.original.businessDocuments.length}</span>
        ),
      }),
      columnHelper.accessor("provider", {
        header: "Provider",
        cell: (info) => <span>{info.getValue() || "-"}</span>,
      }),
      columnHelper.display({
        id: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant="pending">
            {row.original.processingStatus}
          </Badge>
        ),
      }),
      columnHelper.display({
        id: "submittedAt",
        header: "Submitted At",
        cell: ({ row }) => (
          <span>
            {dateFormatter(row.original.submittedAt || row.original.createdAt)}
          </span>
        ),
      }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={(event) => {
              event.stopPropagation();
              setSelectedReview(row.original);
            }}
          >
            <EyeIcon />
            Review
          </Button>
        ),
      }),
    ],
    []
  );

  return (
    <>
      <DataTable
        columns={columns}
        data={rows}
        isLoading={reviewQueue.isLoading}
        tableHeader={{
          isSearchable: false,
          isExportable: false,
          isFilter: false,
          actionButton: <div />,
        }}
      />

      <Dialog open={selectedReview !== null} onOpenChange={closeReview}>
        <DialogContent className="max-h-[90vh] max-w-6xl overflow-y-auto">
          {selectedReview && (
            <>
              <DialogHeader>
                <DialogTitle>Review Business Credit Check</DialogTitle>
              </DialogHeader>

              <div className="grid gap-3 rounded-lg border bg-gray-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
                <ReviewValue
                  label="Applicant"
                  value={getApplicantName(selectedReview)}
                />
                <ReviewValue
                  label="Credit check type"
                  value={selectedReview.creditCheckType}
                />
                <ReviewValue
                  label="Provider"
                  value={selectedReview.provider || "Not provided"}
                />
                <ReviewValue
                  label="Submitted"
                  value={dateFormatter(
                    selectedReview.submittedAt || selectedReview.createdAt
                  )}
                />
                <ReviewValue
                  label="Status"
                  value={selectedReview.processingStatus}
                />
                <ReviewValue
                  label="Statement file"
                  value={selectedReview.fileName}
                />
                <ReviewValue
                  label="Statement password"
                  value={
                    selectedReview.statementPassword ||
                    "Not password protected"
                  }
                />
              </div>

              <StatementPreviewCard
                requestId={selectedReview.statementProcessingRequestId}
                statementPassword={selectedReview.statementPassword}
              />

              <div className="space-y-3 rounded-lg border p-4">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    CAC Registration Documents
                  </h3>
                  <p className="text-sm text-gray-500">
                    Review every document before approving this credit check.
                  </p>
                </div>
                {selectedReview.businessDocuments.length ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {selectedReview.businessDocuments.map((document) => (
                      <BusinessDocumentButton
                        key={document.index}
                        requestId={selectedReview.statementProcessingRequestId}
                        documentIndex={document.index}
                        fileName={document.fileName}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-red-600">
                    No CAC registration documents were supplied.
                  </p>
                )}
              </div>

              {showRejectForm && (
                <div className="space-y-2 rounded-lg border border-red-200 bg-red-50 p-4">
                  <Label htmlFor="business-review-reason">
                    Rejection reason
                  </Label>
                  <Textarea
                    id="business-review-reason"
                    value={rejectionReason}
                    placeholder="Explain why this business credit check cannot proceed."
                    onChange={(event) => setRejectionReason(event.target.value)}
                  />
                </div>
              )}

              <DialogFooter>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={closeReview}
                  disabled={isSubmitting}
                >
                  Close
                </Button>
                {showRejectForm ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isSubmitting}
                      onClick={() => {
                        setShowRejectForm(false);
                        setRejectionReason("");
                      }}
                    >
                      Back
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={!rejectionReason.trim() || isSubmitting}
                      onClick={rejectSelectedReview}
                    >
                      {rejectReview.isPending && (
                        <Loader2Icon className="animate-spin" />
                      )}
                      Reject Credit Check
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={isSubmitting}
                      onClick={() => setShowRejectForm(true)}
                    >
                      Reject
                    </Button>
                    <Button
                      type="button"
                      disabled={
                        isSubmitting ||
                        selectedReview.businessDocuments.length === 0
                      }
                      onClick={approveSelectedReview}
                    >
                      {approveReview.isPending && (
                        <Loader2Icon className="animate-spin" />
                      )}
                      Approve for Statement Analysis
                    </Button>
                  </>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

const ReviewValue = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
      {label}
    </p>
    <p className="mt-1 text-sm font-medium text-gray-900">{value}</p>
  </div>
);
