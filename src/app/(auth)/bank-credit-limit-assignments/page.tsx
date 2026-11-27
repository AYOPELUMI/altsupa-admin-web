"use client";

import { useEffect, useState } from "react";
import { AxiosError } from "axios";
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare2,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Upload,
  UserPlus,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import useAuthStore from "@/store/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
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
  useApproveBankCreditLimitAssignment,
  useBulkApproveBankCreditLimitAssignments,
  useBankCreditLimitAssignment,
  useBankCreditLimitAssignments,
  useRejectBankCreditLimitAssignment,
} from "./api";
import type {
  BankCreditLimitAssignmentStatus,
  BankChannelLimit,
  BulkApprovalResult,
} from "./types";
import {
  BulkExistingUserAssignmentDialog,
  ExistingUserAssignmentDialog,
} from "./creation-dialogs";

const money = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 2,
});
const dateTime = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "medium",
  timeStyle: "short",
});

function useDebouncedValue<T>(value: T, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timer);
  }, [delay, value]);

  return debouncedValue;
}

function apiMessage(error: unknown, fallback: string) {
  if (error instanceof AxiosError) {
    const data = error.response?.data;
    return typeof data?.message === "string"
      ? data.message
      : typeof data?.data === "string"
        ? data.data
        : fallback;
  }
  return fallback;
}

function StatusBadge({ status }: { status: BankCreditLimitAssignmentStatus }) {
  return (
    <Badge
      variant={
        status === "APPROVED"
          ? "approved"
          : status === "REJECTED"
            ? "rejected"
            : "pending"
      }
    >
      {status}
    </Badge>
  );
}

function expiryLabel(value: string) {
  const expiry = new Date(value);
  const days = Math.ceil((expiry.getTime() - Date.now()) / 86_400_000);
  if (days < 0) return "Expired";
  if (days <= 30) return `${days} day${days === 1 ? "" : "s"} left`;
  return dateTime.format(expiry);
}

function ChannelLimits({ limits }: { limits: BankChannelLimit[] }) {
  if (!limits.length) return null;
  return (
    <section className="space-y-3">
      <h3 className="font-semibold text-gray-900">Generated channel limits</h3>
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Channel</TableHead>
              <TableHead>Limit</TableHead>
              <TableHead>Configured range</TableHead>
              <TableHead>Eligibility</TableHead>
              <TableHead>Reason</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {limits.map((limit) => (
              <TableRow key={limit.id}>
                <TableCell className="font-medium">{limit.channelName}</TableCell>
                <TableCell>{money.format(limit.eligibleAmount)}</TableCell>
                <TableCell>
                  {money.format(limit.channelMinimumAmount)} – {money.format(limit.channelMaximumAmount)}
                </TableCell>
                <TableCell>
                  <Badge variant={limit.isEligible ? "approved" : "rejected"}>
                    {limit.isEligible ? "Eligible" : "Ineligible"}
                  </Badge>
                </TableCell>
                <TableCell className="max-w-72 text-sm text-gray-600">
                  {limit.reason}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

function AssignmentDialog({
  id,
  onClose,
}: {
  id: number | null;
  onClose: () => void;
}) {
  const user = useAuthStore((state) => state.user);
  const detail = useBankCreditLimitAssignment(id);
  const approve = useApproveBankCreditLimitAssignment();
  const reject = useRejectBankCreditLimitAssignment();
  const [decision, setDecision] = useState<"approve" | "reject" | null>(null);
  const [comment, setComment] = useState("");
  const assignment = detail.data;
  const isMaker = Boolean(
    assignment && Number(user?.id) === assignment.requestedByUserId,
  );
  const isPending = assignment?.status === "PENDING";

  const review = async () => {
    if (!assignment || !decision) return;
    if (decision === "reject" && !comment.trim()) {
      toast.error("A rejection comment is required.");
      return;
    }
    try {
      const mutation = decision === "approve" ? approve : reject;
      await mutation.mutateAsync({ id: assignment.id, comment: comment.trim() });
      toast.success(
        decision === "approve"
          ? "Bank credit limit approved and activated."
          : "Bank credit limit assignment rejected.",
      );
      setDecision(null);
      setComment("");
    } catch (error) {
      toast.error(apiMessage(error, `Unable to ${decision} assignment.`));
    }
  };

  return (
    <Dialog
      open={id !== null}
      onOpenChange={(open) => {
        if (!open) {
          setDecision(null);
          setComment("");
          onClose();
        }
      }}
    >
      <DialogContent className="max-h-[92vh] max-w-[95vw] overflow-y-auto lg:max-w-5xl">
        <DialogHeader>
          <DialogTitle>Bank credit-limit assignment {assignment ? `#${assignment.id}` : ""}</DialogTitle>
          <DialogDescription>
            Verify the bank source, proposed limit, expiry, and customer details before review.
          </DialogDescription>
        </DialogHeader>

        {detail.isLoading ? (
          <div className="flex h-56 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-amber-600" />
          </div>
        ) : detail.isError || !assignment ? (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            Unable to load this assignment.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl bg-gray-50 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-amber-700" />
                  <p className="font-semibold text-gray-900">{assignment.userName}</p>
                  <StatusBadge status={assignment.status} />
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  {assignment.userEmail} · User #{assignment.userId}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">
                  {money.format(assignment.eligibleAmount)}
                </p>
                <p className="text-sm text-gray-500">Proposed global limit</p>
              </div>
            </div>

            <div className="grid gap-4 rounded-xl border p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div><p className="text-gray-500">Credit score</p><p className="font-semibold">{assignment.creditScore || "Not supplied"}</p></div>
              <div><p className="text-gray-500">Clean status</p><p className="font-semibold">{assignment.isClean ? "Clean" : "Not clean"}</p></div>
              <div><p className="text-gray-500">Expires</p><p className="font-semibold">{expiryLabel(assignment.expiresAt)}</p></div>
              <div><p className="text-gray-500">Source reference</p><p className="font-semibold">{assignment.sourceReference || "Not supplied"}</p></div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border p-4">
                <p className="text-xs font-semibold uppercase text-gray-500">Reason</p>
                <p className="mt-2 text-sm text-gray-800">{assignment.reason}</p>
              </div>
              <div className="rounded-xl border p-4">
                <p className="text-xs font-semibold uppercase text-gray-500">Maker</p>
                <p className="mt-2 font-medium">{assignment.requestedByName}</p>
                <p className="text-sm text-gray-500">{dateTime.format(new Date(assignment.createdAt))}</p>
              </div>
            </div>

            {assignment.reviewedByName && (
              <div className="rounded-xl bg-gray-50 p-4 text-sm">
                Reviewed by <strong>{assignment.reviewedByName}</strong>
                {assignment.reviewedAt && ` on ${dateTime.format(new Date(assignment.reviewedAt))}`}
                {assignment.reviewComment && <p className="mt-2">{assignment.reviewComment}</p>}
              </div>
            )}

            <ChannelLimits limits={assignment.channelLimits ?? []} />

            {isPending && isMaker && (
              <div className="flex gap-2 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                You proposed this limit. A different admin must approve or reject it.
              </div>
            )}

            {isPending && !isMaker && decision && (
              <div className="space-y-2 rounded-xl border p-4">
                {decision === "approve" && (
                  <div className="mb-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
                    <div>
                      <p className="font-semibold">This replaces the customer&apos;s active credit assessment.</p>
                      <p className="mt-1">
                        If this customer already has an active credit status or completed credit check, approval will expire it and activate this bank-assigned limit instead.
                      </p>
                    </div>
                  </div>
                )}
                <label htmlFor="review-comment" className="text-sm font-medium">
                  Review comment {decision === "reject" && "(required)"}
                </label>
                <Textarea
                  id="review-comment"
                  rows={3}
                  maxLength={1000}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder={decision === "approve" ? "Optional approval evidence" : "Why is this limit being rejected?"}
                />
              </div>
            )}
          </div>
        )}

        {assignment && isPending && !isMaker && (
          <DialogFooter className="gap-2">
            {decision ? (
              <>
                <Button variant="outline" onClick={() => { setDecision(null); setComment(""); }}>Cancel</Button>
                <Button
                  variant={decision === "approve" ? "approve" : "destructive"}
                  onClick={review}
                  disabled={approve.isPending || reject.isPending}
                >
                  {(approve.isPending || reject.isPending) && <Loader2 className="animate-spin" />}
                  Confirm {decision}
                </Button>
              </>
            ) : (
              <>
                <Button variant="destructiveOutline" onClick={() => setDecision("reject")}><XCircle />Reject</Button>
                <Button variant="approve" onClick={() => setDecision("approve")}><CheckCircle2 />Approve and activate</Button>
              </>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

function BulkApprovalDialog({
  assignmentIds,
  open,
  onClose,
  onCompleted,
}: {
  assignmentIds: number[];
  open: boolean;
  onClose: () => void;
  onCompleted: (result: BulkApprovalResult) => void;
}) {
  const bulkApprove = useBulkApproveBankCreditLimitAssignments();
  const [comment, setComment] = useState("");
  const [result, setResult] = useState<BulkApprovalResult | null>(null);

  const close = () => {
    setComment("");
    setResult(null);
    onClose();
  };

  const submit = async () => {
    if (assignmentIds.length === 0 || assignmentIds.length > 100) return;
    try {
      const response = await bulkApprove.mutateAsync({
        assignmentIds,
        comment: comment.trim() || undefined,
      });
      setResult(response);
      onCompleted(response);
      if (response.failureCount > 0) {
        toast.error(
          `Bulk approval completed with ${response.failureCount} failure${response.failureCount === 1 ? "" : "s"}.`,
        );
      } else {
        toast.success(`${response.approvedCount} limits approved and activated.`);
      }
    } catch (error) {
      toast.error(apiMessage(error, "Unable to complete bulk approval."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && close()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto lg:max-w-4xl">
        <DialogHeader>
          <DialogTitle>
            {result ? "Bulk approval results" : "Approve selected limits"}
          </DialogTitle>
          <DialogDescription>
            {result
              ? "Each assignment was processed independently. Review every result below."
              : `${assignmentIds.length} pending assignment${assignmentIds.length === 1 ? "" : "s"} will be activated independently.`}
          </DialogDescription>
        </DialogHeader>

        {!result ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
              <div>
                <p className="font-semibold">Existing credit checks may be expired and replaced.</p>
                <p className="mt-1">
                  For every selected customer with an active credit status or completed credit check, approval will expire the existing assessment and activate the uploaded bank-assigned limit instead.
                </p>
                <p className="mt-2">
                  Maker-checker and expiry rules are evaluated independently, so a valid batch may still contain partial failures.
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="bulk-approval-comment" className="text-sm font-medium">
                Approval comment (optional)
              </label>
              <Textarea
                id="bulk-approval-comment"
                rows={3}
                maxLength={1000}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Evidence or internal review reference"
              />
              <p className="text-right text-xs text-gray-500">{comment.length}/1000</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-gray-50 p-4"><p className="text-sm text-gray-500">Requested</p><p className="text-2xl font-bold">{result.requestedCount}</p></div>
              <div className="rounded-xl bg-green-50 p-4"><p className="text-sm text-green-700">Approved</p><p className="text-2xl font-bold text-green-800">{result.approvedCount}</p></div>
              <div className="rounded-xl bg-red-50 p-4"><p className="text-sm text-red-700">Failed</p><p className="text-2xl font-bold text-red-800">{result.failureCount}</p></div>
            </div>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Assignment</TableHead><TableHead>Result</TableHead><TableHead>Credit status</TableHead><TableHead>Credit check</TableHead><TableHead>Message</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {result.results.map((item) => (
                    <TableRow key={item.assignmentId}>
                      <TableCell className="font-medium">#{item.assignmentId}</TableCell>
                      <TableCell><Badge variant={item.success ? "approved" : "rejected"}>{item.success ? "Approved" : item.errorCode ?? "Failed"}</Badge></TableCell>
                      <TableCell>{item.creditStatusId ? `#${item.creditStatusId}` : "—"}</TableCell>
                      <TableCell>{item.creditCheckId ? `#${item.creditCheckId}` : "—"}</TableCell>
                      <TableCell className={item.success ? "text-gray-500" : "max-w-80 text-sm text-red-700"}>{item.success ? "Limit activated" : item.errorMessage ?? "Approval failed"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        <DialogFooter>
          {result ? (
            <Button onClick={close}>Done</Button>
          ) : (
            <>
              <Button variant="outline" onClick={close}>Cancel</Button>
              <Button variant="approve" onClick={submit} disabled={bulkApprove.isPending || assignmentIds.length === 0 || assignmentIds.length > 100}>
                {bulkApprove.isPending && <Loader2 className="animate-spin" />}
                Approve {assignmentIds.length} selected
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function BankCreditLimitAssignmentsPage() {
  const currentUser = useAuthStore((state) => state.user);
  const [status, setStatus] = useState<BankCreditLimitAssignmentStatus | "ALL">("PENDING");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [bulkCreateDialogOpen, setBulkCreateDialogOpen] = useState(false);
  const debouncedSearch = useDebouncedValue(search.trim(), 350);
  const list = useBankCreditLimitAssignments({
    page,
    pageSize: 20,
    ...(status === "ALL" ? {} : { status }),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });
  const assignments = list.data?.data ?? [];
  const pagination = list.data?.pagination;
  const selectableAssignments = assignments.filter(
    (assignment) =>
      assignment.status === "PENDING" &&
      new Date(assignment.expiresAt).getTime() > Date.now() &&
      assignment.requestedByUserId !== Number(currentUser?.id),
  );
  const selectedAssignmentIds = Array.from(selectedIds);
  const allPageAssignmentsSelected =
    selectableAssignments.length > 0 &&
    selectableAssignments.every((assignment) => selectedIds.has(assignment.id));

  const toggleAssignment = (id: number, checked: boolean) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (checked) {
        if (next.size >= 100) {
          toast.error("You can approve a maximum of 100 assignments at once.");
          return current;
        }
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const toggleCurrentPage = (checked: boolean) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (!checked) {
        selectableAssignments.forEach((assignment) => next.delete(assignment.id));
        return next;
      }
      const availableSlots = 100 - next.size;
      const additions = selectableAssignments.filter((assignment) => !next.has(assignment.id));
      additions.slice(0, availableSlots).forEach((assignment) => next.add(assignment.id));
      if (additions.length > availableSlots) {
        toast.error("Only the first 100 eligible assignments were selected.");
      }
      return next;
    });
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bank Limit Approvals</h1>
          <p className="mt-1 text-gray-600">Review bank-proposed customer limits before they become active.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setBulkCreateDialogOpen(true)}>
            <Upload />Bulk assign existing users
          </Button>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <UserPlus />Assign existing user
          </Button>
          {selectedIds.size > 0 && (
            <Button variant="approve" onClick={() => setBulkDialogOpen(true)}>
              <CheckSquare2 />Approve selected ({selectedIds.size})
            </Button>
          )}
          <Select value={status} onValueChange={(value) => { setStatus(value as BankCreditLimitAssignmentStatus | "ALL"); setPage(1); setSelectedIds(new Set()); }}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="APPROVED">Approved</SelectItem>
              <SelectItem value="REJECTED">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" aria-label="Refresh assignments" onClick={() => list.refetch()} disabled={list.isFetching}>
            <RefreshCw className={list.isFetching ? "animate-spin" : ""} />
          </Button>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 p-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
                setSelectedIds(new Set());
              }}
              placeholder="Search customer, reference, assignment or user ID"
              aria-label="Search bank limit assignments"
              className="pl-9"
            />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  aria-label="Select eligible assignments on this page"
                  checked={allPageAssignmentsSelected}
                  onCheckedChange={(checked) => toggleCurrentPage(checked === true)}
                  disabled={selectableAssignments.length === 0}
                />
              </TableHead>
              <TableHead>Customer</TableHead><TableHead>Proposed limit</TableHead><TableHead>Score</TableHead><TableHead>Expiry</TableHead><TableHead>Reference</TableHead><TableHead>Maker</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.isLoading ? (
              <TableRow><TableCell colSpan={9} className="h-40 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-amber-600" /></TableCell></TableRow>
            ) : list.isError ? (
              <TableRow><TableCell colSpan={9} className="h-40 text-center text-red-600">Unable to load bank limit assignments.</TableCell></TableRow>
            ) : assignments.length === 0 ? (
              <TableRow><TableCell colSpan={9} className="h-40 text-center text-gray-500">No {status === "ALL" ? "" : status.toLowerCase()} assignments found.</TableCell></TableRow>
            ) : assignments.map((assignment) => (
              <TableRow key={assignment.id}>
                <TableCell>
                  <Checkbox
                    aria-label={`Select assignment ${assignment.id}`}
                    checked={selectedIds.has(assignment.id)}
                    onCheckedChange={(checked) => toggleAssignment(assignment.id, checked === true)}
                    disabled={
                      assignment.status !== "PENDING" ||
                      new Date(assignment.expiresAt).getTime() <= Date.now() ||
                      assignment.requestedByUserId === Number(currentUser?.id)
                    }
                  />
                </TableCell>
                <TableCell><p className="font-medium">{assignment.userName}</p><p className="text-xs text-gray-500">{assignment.userEmail}</p></TableCell>
                <TableCell className="font-medium">{money.format(assignment.eligibleAmount)}</TableCell>
                <TableCell>{assignment.creditScore || "—"}</TableCell>
                <TableCell><span className={new Date(assignment.expiresAt).getTime() - Date.now() <= 30 * 86_400_000 ? "text-amber-700" : ""}>{expiryLabel(assignment.expiresAt)}</span></TableCell>
                <TableCell>{assignment.sourceReference || "—"}</TableCell>
                <TableCell>{assignment.requestedByName}</TableCell>
                <TableCell><StatusBadge status={assignment.status} /></TableCell>
                <TableCell className="text-right"><Button variant="ghost" size="sm" onClick={() => setSelectedId(assignment.id)}><Eye />Review</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t p-4 text-sm">
            <span className="text-gray-500">Page {pagination.currentPage} of {pagination.totalPages} · {pagination.totalCount} assignments</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={!pagination.hasPrevious}>Previous</Button>
              <Button variant="outline" size="sm" onClick={() => setPage((value) => Math.min(pagination.totalPages, value + 1))} disabled={!pagination.hasNext}>Next</Button>
            </div>
          </div>
        )}
      </section>

      <AssignmentDialog id={selectedId} onClose={() => setSelectedId(null)} />
      <ExistingUserAssignmentDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
      />
      <BulkExistingUserAssignmentDialog
        open={bulkCreateDialogOpen}
        onClose={() => setBulkCreateDialogOpen(false)}
      />
      <BulkApprovalDialog
        assignmentIds={selectedAssignmentIds}
        open={bulkDialogOpen}
        onClose={() => setBulkDialogOpen(false)}
        onCompleted={(result) => {
          setSelectedIds(
            new Set(
              result.results
                .filter((item) => !item.success)
                .map((item) => item.assignmentId),
            ),
          );
        }}
      />
    </div>
  );
}
