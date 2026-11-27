"use client";

import { useMemo, useState } from "react";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import toast from "react-hot-toast";

import { DataTable } from "@/components/datatable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { dateFormatter } from "@/lib/utils";
import { StatementPreviewCard } from "../../components/StatementPreviewCard";
import { useApproveManualStatementReviewApi } from "../api/approve-review-request";
import {
  ManualStatementRequest,
  useGetManualStatementReviewQueueApi,
} from "../api/get-review-queue";
import { useRejectManualStatementReviewApi } from "../api/reject-review-request";

const columnHelper = createColumnHelper<ManualStatementRequest>();

export default function ReviewQueueTable({ channelId }: { channelId?: string | number }) {
  const reviewQueue = useGetManualStatementReviewQueueApi(channelId);
  const approveRequest = useApproveManualStatementReviewApi();
  const rejectRequest = useRejectManualStatementReviewApi();

  const [rejectingRequestId, setRejectingRequestId] = useState<number | null>(null);
  const [viewingRequest, setViewingRequest] = useState<ManualStatementRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [locallyHandledIds, setLocallyHandledIds] = useState<number[]>([]);

  const pendingRows = useMemo(() => {
    const queue = reviewQueue.data?.data ?? [];
    return queue.filter(
      (item) =>
        item.processingStatus === "MANUAL_REVIEW_PENDING" &&
        !locallyHandledIds.includes(item.id)
    );
  }, [reviewQueue.data?.data, locallyHandledIds]);

  const isSubmittingAction =
    approveRequest.isPending || rejectRequest.isPending;

  const columns = useMemo<ColumnDef<ManualStatementRequest, any>[]>(
    () => [
      columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <span>{info.getValue()}</span>,
      }),
      columnHelper.accessor("userId", {
        header: "Customer",
        cell: ({ row }) => {
          const user = row.original.user;
          return (
            <div>
              <p className="font-medium">
                {user ? `${user.firstName} ${user.lastName}` : `User ${row.original.userId}`}
              </p>
              {user?.email && <p className="text-xs text-gray-500">{user.email}</p>}
            </div>
          );
        },
      }),
      columnHelper.accessor("fileName", {
        header: "File Name",
        cell: (info) => (
          <p className="max-w-64 truncate" title={info.getValue()}>
            {info.getValue()}
          </p>
        ),
      }),
      columnHelper.accessor("provider", {
        header: "Provider",
      }),
      columnHelper.accessor("processingStatus", {
        header: "Status",
        cell: () => <Badge variant="pending">MANUAL_REVIEW_PENDING</Badge>,
      }),
      columnHelper.accessor("submittedAt", {
        header: "Submitted At",
        cell: (info) => <span>{dateFormatter(info.getValue())}</span>,
      }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const requestId = row.original.id;
          const actionIsLoading =
            approveRequest.isPending ||
            (rejectRequest.isPending && rejectingRequestId === requestId);

          return (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={(event) => {
                  event.stopPropagation();
                  setViewingRequest(row.original);
                }}
              >
                View
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={actionIsLoading || isSubmittingAction}
                onClick={async (event) => {
                  event.stopPropagation();
                  try {
                    const response = await approveRequest.mutateAsync({ requestId, channelId });
                    setLocallyHandledIds((prev) => [...prev, requestId]);
                    toast.success(response.message || "Statement approved.");
                  } catch {
                    // errors are shown by the axios interceptor
                  }
                }}
              >
                Approve
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                disabled={actionIsLoading || isSubmittingAction}
                onClick={(event) => {
                  event.stopPropagation();
                  setRejectingRequestId(requestId);
                  setRejectionReason("");
                }}
              >
                Reject
              </Button>
            </div>
          );
        },
      }),
    ],
    [approveRequest, rejectRequest, rejectingRequestId, isSubmittingAction]
  );

  return (
    <>
      <DataTable
        columns={columns}
        data={pendingRows}
        isLoading={reviewQueue.isLoading}
        tableHeader={{
          isSearchable: false,
          isExportable: false,
          isFilter: false,
          actionButton: <div />,
        }}
      />

      <Dialog
        open={viewingRequest !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setViewingRequest(null);
          }
        }}
      >
        <DialogContent className="max-h-[95vh] max-w-6xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Review Statement Upload</DialogTitle>
          </DialogHeader>

          {viewingRequest && (
            <div className="space-y-5">
              <div className="grid gap-3 rounded-lg border bg-gray-50 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <ReviewDetail label="Request ID" value={viewingRequest.id} />
                <ReviewDetail
                  label="Customer"
                  value={
                    viewingRequest.user
                      ? `${viewingRequest.user.firstName} ${viewingRequest.user.lastName}`
                      : `User ${viewingRequest.userId}`
                  }
                />
                <ReviewDetail label="Provider" value={viewingRequest.provider || "-"} />
                <ReviewDetail label="Submitted" value={dateFormatter(viewingRequest.submittedAt)} />
                <ReviewDetail label="File" value={viewingRequest.fileName || "-"} />
                <ReviewDetail
                  label="Statement Password"
                  value={viewingRequest.statementPassword || "Not password protected"}
                  emphasize={Boolean(viewingRequest.statementPassword)}
                />
              </div>

              <StatementPreviewCard
                requestId={viewingRequest.id}
                statementPassword={viewingRequest.statementPassword}
              />
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => setViewingRequest(null)}>
              Close
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={!viewingRequest || isSubmittingAction}
              onClick={() => {
                if (!viewingRequest) return;
                setRejectingRequestId(viewingRequest.id);
                setViewingRequest(null);
                setRejectionReason("");
              }}
            >
              Reject
            </Button>
            <Button
              type="button"
              disabled={!viewingRequest || isSubmittingAction}
              onClick={async () => {
                if (!viewingRequest) return;

                try {
                  const response = await approveRequest.mutateAsync({
                    requestId: viewingRequest.id,
                    channelId,
                  });
                  setLocallyHandledIds((prev) => [...prev, viewingRequest.id]);
                  toast.success(response.message || "Statement approved.");
                  setViewingRequest(null);
                } catch {
                  // errors are shown by the axios interceptor
                }
              }}
            >
              {approveRequest.isPending ? "Approving..." : "Approve for Analysis"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={rejectingRequestId !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setRejectingRequestId(null);
            setRejectionReason("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Statement Upload</DialogTitle>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="manual-review-reason">Reason</Label>
            <Input
              id="manual-review-reason"
              value={rejectionReason}
              placeholder="Blurry document / unsupported format"
              onChange={(event) => setRejectionReason(event.target.value)}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setRejectingRequestId(null);
                setRejectionReason("");
              }}
              disabled={rejectRequest.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={!rejectionReason.trim() || rejectRequest.isPending}
              onClick={async () => {
                if (!rejectingRequestId || !rejectionReason.trim()) {
                  return;
                }

                try {
                  const response = await rejectRequest.mutateAsync({
                    requestId: rejectingRequestId,
                    reason: rejectionReason.trim(),
                    channelId,
                  });
                  setLocallyHandledIds((prev) => [...prev, rejectingRequestId]);
                  toast.success(response.message || "Statement rejected.");
                  setRejectingRequestId(null);
                  setRejectionReason("");
                } catch {
                  // errors are shown by the axios interceptor
                }
              }}
            >
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ReviewDetail({
  label,
  value,
  emphasize = false,
}: {
  label: string;
  value: string | number;
  emphasize?: boolean;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
      <p className={emphasize ? "font-mono font-semibold text-amber-700" : "font-medium text-gray-900"}>
        {value}
      </p>
    </div>
  );
}
