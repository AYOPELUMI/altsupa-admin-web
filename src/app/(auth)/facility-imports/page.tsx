"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
  Upload,
  Users,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { AxiosError } from "axios";
import useAuthStore from "@/store/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  useApproveFacilityImport,
  useDownloadFacilityImportTemplate,
  useFacilityImport,
  useFacilityImports,
  useRejectFacilityImport,
  useSubmitFacilityImport,
} from "./api";
import type {
  FacilityImportBatch,
  FacilityImportStatus,
  PreviewRow,
} from "./types";

const money = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 2,
});

const dateTime = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "medium",
  timeStyle: "short",
});

function apiMessage(error: unknown, fallback: string) {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || error.response?.data?.data || fallback;
  }
  return fallback;
}

function StatusBadge({ status }: { status: FacilityImportStatus }) {
  const variant =
    status === "APPROVED"
      ? "approved"
      : status === "REJECTED"
        ? "rejected"
        : "pending";
  return <Badge variant={variant}>{status}</Badge>;
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-amber-50 text-amber-700">
        {icon}
      </div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}

function PreviewTable({
  title,
  rows,
}: {
  title: string;
  rows: PreviewRow[];
}) {
  const columns = useMemo(
    () => Array.from(new Set(rows.flatMap((row) => Object.keys(row)))),
    [rows],
  );

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <span className="text-sm text-gray-500">{rows.length} rows</span>
      </div>
      <div className="max-h-72 overflow-auto rounded-lg border">
        <Table>
          <TableHeader className="sticky top-0 bg-gray-50">
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column} className="whitespace-nowrap">
                  {column}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={Math.max(columns.length, 1)}
                  className="h-24 text-center text-gray-500"
                >
                  No preview rows returned.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, index) => (
                <TableRow key={index}>
                  {columns.map((column) => (
                    <TableCell key={column} className="whitespace-nowrap">
                      {row[column] === null || row[column] === undefined
                        ? "—"
                        : typeof row[column] === "object"
                          ? JSON.stringify(row[column])
                          : String(row[column])}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

function BatchDetailDialog({
  batchId,
  onClose,
}: {
  batchId: number | null;
  onClose: () => void;
}) {
  const user = useAuthStore((state) => state.user);
  const detail = useFacilityImport(batchId);
  const approve = useApproveFacilityImport();
  const reject = useRejectFacilityImport();
  const [decision, setDecision] = useState<"approve" | "reject" | null>(null);
  const [comment, setComment] = useState("");

  const batch = detail.data;
  const isMaker = Boolean(
    batch && user?.id && Number(user.id) === batch.requestedByUserId,
  );
  const isPending = batch?.status === "PENDING";

  const submitDecision = async () => {
    if (!batch || !decision) return;
    if (decision === "reject" && !comment.trim()) {
      toast.error("A rejection comment is required.");
      return;
    }

    try {
      if (decision === "approve") {
        await approve.mutateAsync({ id: batch.id, comment: comment.trim() });
        toast.success("Facility import approved.");
      } else {
        await reject.mutateAsync({ id: batch.id, comment: comment.trim() });
        toast.success("Facility import rejected.");
      }
      setDecision(null);
      setComment("");
    } catch (error) {
      toast.error(apiMessage(error, `Unable to ${decision} import.`));
    }
  };

  return (
    <Dialog open={batchId !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-[95vw] overflow-y-auto lg:max-w-6xl">
        <DialogHeader>
          <DialogTitle>Import batch {batch ? `#${batch.id}` : ""}</DialogTitle>
          <DialogDescription>
            Review validation totals and every parsed row before making a decision.
          </DialogDescription>
        </DialogHeader>

        {detail.isLoading ? (
          <div className="flex h-56 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-amber-600" />
          </div>
        ) : detail.isError || !batch ? (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            Unable to load this import batch.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl bg-gray-50 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5 text-amber-700" />
                  <p className="font-medium text-gray-900">{batch.fileName}</p>
                  <StatusBadge status={batch.status} />
                </div>
                <p className="mt-2 text-sm text-gray-500">
                  Submitted by {batch.requestedByName} on{" "}
                  {dateTime.format(new Date(batch.createdAt))}
                </p>
              </div>
              {batch.reviewedByName && (
                <p className="text-sm text-gray-600">
                  Reviewed by <strong>{batch.reviewedByName}</strong>
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <SummaryCard
                label="Facilities"
                value={batch.facilityCount}
                icon={<FileSpreadsheet />}
              />
              <SummaryCard
                label="Schedules"
                value={batch.scheduleCount}
                icon={<RefreshCw />}
              />
              <SummaryCard
                label="New / existing users"
                value={`${batch.newUserCount} / ${batch.existingUserCount}`}
                icon={<Users />}
              />
              <SummaryCard
                label="Outstanding"
                value={money.format(batch.totalOutstandingAmount)}
                icon={<AlertCircle />}
              />
            </div>

            <div className="grid gap-3 rounded-xl border bg-white p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-gray-500">Total repayment</p>
                <p className="font-semibold">{money.format(batch.totalRepaymentAmount)}</p>
              </div>
              <div>
                <p className="text-gray-500">Paid to date</p>
                <p className="font-semibold">{money.format(batch.totalPaidAmount)}</p>
              </div>
              <div>
                <p className="text-gray-500">Workbook hash</p>
                <p className="truncate font-mono text-xs">{batch.fileHash}</p>
              </div>
            </div>

            {batch.reviewComment && (
              <div className="rounded-lg border-l-4 border-amber-400 bg-amber-50 p-4">
                <p className="text-xs font-semibold uppercase text-amber-800">
                  Review comment
                </p>
                <p className="mt-1 text-sm text-amber-950">{batch.reviewComment}</p>
              </div>
            )}

            <PreviewTable
              title="Facilities"
              rows={batch.preview?.facilities ?? []}
            />
            <PreviewTable
              title="Repayment schedules"
              rows={batch.preview?.repaymentSchedules ?? []}
            />

            {isPending && isMaker && (
              <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                You submitted this batch. A different admin must approve or reject it.
              </div>
            )}

            {isPending && !isMaker && decision && (
              <div className="space-y-2 rounded-xl border p-4">
                <label htmlFor="review-comment" className="text-sm font-medium">
                  Review comment {decision === "reject" && "(required)"}
                </label>
                <Textarea
                  id="review-comment"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder={
                    decision === "approve"
                      ? "Optional approval note"
                      : "Explain why this import is being rejected"
                  }
                  rows={3}
                />
              </div>
            )}
          </div>
        )}

        {batch && isPending && !isMaker && (
          <DialogFooter className="gap-2">
            {decision ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setDecision(null);
                    setComment("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant={decision === "approve" ? "approve" : "destructive"}
                  onClick={submitDecision}
                  disabled={approve.isPending || reject.isPending}
                >
                  {(approve.isPending || reject.isPending) && (
                    <Loader2 className="animate-spin" />
                  )}
                  Confirm {decision}
                </Button>
              </>
            ) : (
              <>
                <Button variant="destructiveOutline" onClick={() => setDecision("reject")}>
                  <XCircle />
                  Reject
                </Button>
                <Button variant="approve" onClick={() => setDecision("approve")}>
                  <CheckCircle2 />
                  Approve
                </Button>
              </>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function FacilityImportsPage() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<FacilityImportStatus | "ALL">("PENDING");
  const [page, setPage] = useState(1);
  const [selectedBatchId, setSelectedBatchId] = useState<number | null>(null);
  const [submittedBatch, setSubmittedBatch] =
    useState<FacilityImportBatch | null>(null);

  const list = useFacilityImports({
    page,
    pageSize: 20,
    ...(status === "ALL" ? {} : { status }),
  });
  const submit = useSubmitFacilityImport();
  const downloadTemplate = useDownloadFacilityImportTemplate();

  const chooseFile = (nextFile?: File) => {
    if (!nextFile) return;
    if (
      !nextFile.name.toLowerCase().endsWith(".xlsx") ||
      nextFile.type === "application/vnd.ms-excel"
    ) {
      toast.error("Select a valid .xlsx workbook.");
      return;
    }
    setFile(nextFile);
    setSubmittedBatch(null);
  };

  const upload = async () => {
    if (!file) return;
    try {
      const batch = await submit.mutateAsync(file);
      setSubmittedBatch(batch);
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      toast.success("Workbook validated and submitted for approval.");
    } catch (error) {
      toast.error(apiMessage(error, "Unable to validate and submit workbook."));
    }
  };

  const batches = list.data?.data ?? [];
  const pagination = list.data?.pagination;

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Historical Facility Imports
          </h1>
          <p className="mt-1 text-gray-600">
            Validate historical facilities and repayment schedules before checker approval.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => downloadTemplate.mutate()}
          disabled={downloadTemplate.isPending}
        >
          {downloadTemplate.isPending ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Download />
          )}
          Download template
        </Button>
      </div>

      <section className="grid gap-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Submit an import</h2>
          <p className="mt-1 text-sm text-gray-500">
            Upload the completed two-sheet Excel template. No records are created until approval.
          </p>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              chooseFile(event.dataTransfer.files[0]);
            }}
            className="mt-4 flex min-h-40 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 text-center transition hover:border-amber-500 hover:bg-amber-50/30"
          >
            <Upload className="mb-3 h-8 w-8 text-amber-600" />
            <span className="font-medium text-gray-900">
              {file ? file.name : "Drop an .xlsx file here or browse"}
            </span>
            <span className="mt-1 text-xs text-gray-500">
              Only completed facility repayment templates are accepted
            </span>
          </button>
          <input
            ref={fileInput}
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="hidden"
            onChange={(event) => chooseFile(event.target.files?.[0])}
          />
          <div className="mt-4 flex justify-end">
            <Button onClick={upload} disabled={!file || submit.isPending}>
              {submit.isPending && <Loader2 className="animate-spin" />}
              Validate and submit
            </Button>
          </div>
        </div>

        <div className="rounded-xl bg-gray-50 p-5">
          <h3 className="font-semibold text-gray-900">Before uploading</h3>
          <ol className="mt-4 space-y-3 text-sm text-gray-600">
            {[
              "Keep the Facilities and RepaymentSchedules sheet names unchanged.",
              "Use the same ExternalFacilityReference on linked schedule rows.",
              "Confirm repayment, paid, and outstanding totals balance.",
              "Use channel slugs that exist in this environment.",
            ].map((item, index) => (
              <li key={item} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white font-semibold text-amber-700 shadow-sm">
                  {index + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {submittedBatch && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-green-700" />
            <div>
              <p className="font-medium text-green-950">
                Batch #{submittedBatch.id} is awaiting approval
              </p>
              <p className="text-sm text-green-800">
                {submittedBatch.facilityCount} facilities and{" "}
                {submittedBatch.scheduleCount} schedules passed validation.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => setSelectedBatchId(submittedBatch.id)}
          >
            Review preview
          </Button>
        </div>
      )}

      <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Import batches</h2>
            <p className="text-sm text-gray-500">
              Open a batch to inspect its full parsed preview and review history.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value as FacilityImportStatus | "ALL");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All statuses</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              aria-label="Refresh imports"
              onClick={() => list.refetch()}
              disabled={list.isFetching}
            >
              <RefreshCw className={list.isFetching ? "animate-spin" : ""} />
            </Button>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Batch</TableHead>
              <TableHead>Submitted by</TableHead>
              <TableHead>Facilities</TableHead>
              <TableHead>Schedules</TableHead>
              <TableHead>Outstanding</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="h-40 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-amber-600" />
                </TableCell>
              </TableRow>
            ) : list.isError ? (
              <TableRow>
                <TableCell colSpan={8} className="h-40 text-center text-red-600">
                  Unable to load facility imports.
                </TableCell>
              </TableRow>
            ) : batches.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-40 text-center text-gray-500">
                  No {status === "ALL" ? "" : status.toLowerCase()} import batches found.
                </TableCell>
              </TableRow>
            ) : (
              batches.map((batch) => (
                <TableRow key={batch.id}>
                  <TableCell>
                    <p className="font-medium">#{batch.id}</p>
                    <p className="max-w-52 truncate text-xs text-gray-500">
                      {batch.fileName}
                    </p>
                  </TableCell>
                  <TableCell>{batch.requestedByName}</TableCell>
                  <TableCell>{batch.facilityCount}</TableCell>
                  <TableCell>{batch.scheduleCount}</TableCell>
                  <TableCell>{money.format(batch.totalOutstandingAmount)}</TableCell>
                  <TableCell>
                    <StatusBadge status={batch.status} />
                  </TableCell>
                  <TableCell>{dateTime.format(new Date(batch.createdAt))}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedBatchId(batch.id)}
                    >
                      <Eye />
                      Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t p-4 text-sm">
            <span className="text-gray-500">
              Page {pagination.page} of {pagination.totalPages} ·{" "}
              {pagination.totalCount} batches
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages, current + 1),
                  )
                }
                disabled={page >= pagination.totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </section>

      <BatchDetailDialog
        batchId={selectedBatchId}
        onClose={() => setSelectedBatchId(null)}
      />
    </div>
  );
}
