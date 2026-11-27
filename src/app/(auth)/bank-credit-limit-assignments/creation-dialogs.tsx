"use client";

import { useState } from "react";
import { AxiosError } from "axios";
import Papa from "papaparse";
import { Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
  useBulkCreateExistingUserLimitAssignments,
  useCreateExistingUserLimitAssignment,
} from "./api";
import type {
  BulkCreationResult,
  ExistingUserLimitAssignmentInput,
} from "./types";

type Draft = {
  email: string;
  eligibleAmount: string;
  isClean: boolean;
  creditScore: string;
  expiresAt: string;
  reason: string;
  sourceReference: string;
};

type ParsedAssignment = {
  rowNumber: number;
  input: ExistingUserLimitAssignmentInput;
  errors: string[];
};

const defaultExpiry = () => {
  const value = new Date();
  value.setDate(value.getDate() + 90);
  return value.toISOString().slice(0, 10);
};

const emptyDraft = (): Draft => ({
  email: "",
  eligibleAmount: "",
  isClean: true,
  creditScore: "",
  expiresAt: defaultExpiry(),
  reason: "Internal pre-approved customer",
  sourceReference: "",
});

function apiMessage(error: unknown, fallback: string) {
  if (error instanceof AxiosError) {
    const body = error.response?.data;
    return typeof body?.message === "string"
      ? body.message
      : typeof body?.data === "string"
        ? body.data
        : fallback;
  }
  return fallback;
}

function toExpiry(value: unknown) {
  if (!value) return undefined;
  if (value instanceof Date) return value.toISOString();
  const text = String(value).trim();
  if (!text) return undefined;
  const parsed = new Date(text.includes("T") ? text : `${text}T23:59:59Z`);
  return Number.isNaN(parsed.getTime()) ? text : parsed.toISOString();
}

function toBoolean(value: unknown) {
  if (typeof value === "boolean") return value;
  return !["false", "no", "0"].includes(String(value ?? "true").trim().toLowerCase());
}

function validate(input: ExistingUserLimitAssignmentInput) {
  const errors: string[] = [];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) errors.push("Valid email is required");
  if (!Number.isFinite(input.eligibleAmount) || input.eligibleAmount <= 0) errors.push("Eligible amount must be greater than zero");
  if (!Number.isFinite(input.creditScore) || input.creditScore < 0) errors.push("Credit score cannot be negative");
  if (input.expiresAt) {
    const expiry = new Date(input.expiresAt);
    const max = new Date();
    max.setDate(max.getDate() + 365);
    if (Number.isNaN(expiry.getTime())) errors.push("Expiry is invalid");
    else if (expiry <= new Date()) errors.push("Expiry must be in the future");
    else if (expiry > max) errors.push("Expiry cannot be more than 365 days away");
  }
  if ((input.reason?.length ?? 0) > 1000) errors.push("Reason cannot exceed 1000 characters");
  if ((input.sourceReference?.length ?? 0) > 255) errors.push("Reference cannot exceed 255 characters");
  return errors;
}

function fromDraft(draft: Draft): ExistingUserLimitAssignmentInput {
  return {
    email: draft.email.trim().toLowerCase(),
    eligibleAmount: Number(draft.eligibleAmount),
    isClean: draft.isClean,
    creditScore: Number(draft.creditScore || 0),
    expiresAt: toExpiry(draft.expiresAt),
    reason: draft.reason.trim() || undefined,
    sourceReference: draft.sourceReference.trim() || undefined,
  };
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="space-y-2 text-sm font-medium"><span>{label}</span>{children}</label>;
}

export function ExistingUserAssignmentDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const create = useCreateExistingUserLimitAssignment();
  const [draft, setDraft] = useState<Draft>(emptyDraft);

  const close = () => {
    setDraft(emptyDraft());
    onClose();
  };

  const submit = async () => {
    const input = fromDraft(draft);
    const errors = validate(input);
    if (errors.length) {
      errors.forEach((error) => toast.error(error));
      return;
    }
    try {
      const assignment = await create.mutateAsync(input);
      toast.success(`Assignment #${assignment.id} submitted for checker approval.`);
      close();
    } catch (error) {
      toast.error(apiMessage(error, "Unable to create the limit assignment."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto lg:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Assign a limit to an existing customer</DialogTitle>
          <DialogDescription>
            This creates a pending proposal. It does not change the customer&apos;s active credit check until checker approval.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Customer email"><Input type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} placeholder="customer@example.com" /></Field>
          <Field label="Eligible amount"><Input type="number" min="1" value={draft.eligibleAmount} onChange={(event) => setDraft({ ...draft, eligibleAmount: event.target.value })} placeholder="500000" /></Field>
          <Field label="Credit score (optional)"><Input type="number" min="0" value={draft.creditScore} onChange={(event) => setDraft({ ...draft, creditScore: event.target.value })} placeholder="720" /></Field>
          <Field label="Expiry (optional)"><Input type="date" value={draft.expiresAt} onChange={(event) => setDraft({ ...draft, expiresAt: event.target.value })} /></Field>
          <Field label="Source reference (optional)"><Input value={draft.sourceReference} maxLength={255} onChange={(event) => setDraft({ ...draft, sourceReference: event.target.value })} placeholder="CRM-2026-00123" /></Field>
          <label className="flex items-center gap-3 self-end rounded-lg border p-3 text-sm font-medium"><Checkbox checked={draft.isClean} onCheckedChange={(checked) => setDraft({ ...draft, isClean: checked === true })} />Customer has clean status</label>
          <label className="space-y-2 text-sm font-medium sm:col-span-2"><span>Reason (optional)</span><Textarea rows={3} maxLength={1000} value={draft.reason} onChange={(event) => setDraft({ ...draft, reason: event.target.value })} /></label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={close}>Cancel</Button>
          <Button onClick={submit} disabled={create.isPending}>{create.isPending && <Loader2 className="animate-spin" />}Submit for approval</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function normalizeHeader(value: unknown) {
  return String(value ?? "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function recordToInput(record: Record<string, unknown>): ExistingUserLimitAssignmentInput {
  const normalized = Object.fromEntries(Object.entries(record).map(([key, value]) => [normalizeHeader(key), value]));
  return {
    email: String(normalized.email ?? "").trim().toLowerCase(),
    eligibleAmount: Number(normalized.eligibleamount ?? 0),
    isClean: toBoolean(normalized.isclean),
    creditScore: Number(normalized.creditscore ?? 0),
    expiresAt: toExpiry(normalized.expiresat ?? normalized.creditlimitexpiresat),
    reason: String(normalized.reason ?? normalized.creditlimitreason ?? "").trim() || undefined,
    sourceReference: String(normalized.sourcereference ?? normalized.creditlimitreference ?? "").trim() || undefined,
  };
}

async function parseFile(file: File): Promise<Record<string, unknown>[]> {
  if (file.name.toLowerCase().endsWith(".csv")) {
    return new Promise((resolve, reject) => {
      Papa.parse<Record<string, unknown>>(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => result.errors.length ? reject(new Error(result.errors[0].message)) : resolve(result.data),
        error: reject,
      });
    });
  }
  const { readSheet } = await import("read-excel-file/browser");
  const rows = await readSheet(file);
  if (rows.length < 2) return [];
  const headers = rows[0].map((value) => String(value ?? ""));
  return rows.slice(1).map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index]])));
}

function downloadTemplate() {
  const content = "email,eligibleAmount,isClean,creditScore,expiresAt,reason,sourceReference\ncustomer.one@gmail.com,500000,true,720,2026-10-31,Internal pre-approved customer,CRM-001\n";
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "existing-user-credit-limit-template.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function BulkExistingUserAssignmentDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const bulkCreate = useBulkCreateExistingUserLimitAssignments();
  const [rows, setRows] = useState<ParsedAssignment[]>([]);
  const [result, setResult] = useState<BulkCreationResult | null>(null);
  const [parsing, setParsing] = useState(false);

  const close = () => { setRows([]); setResult(null); onClose(); };

  const chooseFile = async (file?: File) => {
    if (!file) return;
    setParsing(true);
    setResult(null);
    try {
      const records = await parseFile(file);
      if (records.length > 100) throw new Error("A bulk request can contain at most 100 assignments.");
      const seen = new Set<string>();
      const parsed = records.map((record, index) => {
        const input = recordToInput(record);
        const errors = validate(input);
        if (seen.has(input.email)) errors.push("Duplicate email in file");
        if (input.email) seen.add(input.email);
        return { rowNumber: index + 2, input, errors };
      });
      setRows(parsed);
      if (!parsed.length) toast.error("The file contains no assignment rows.");
    } catch (error) {
      setRows([]);
      toast.error(error instanceof Error ? error.message : "Unable to parse the file.");
    } finally {
      setParsing(false);
    }
  };

  const submit = async () => {
    if (!rows.length || rows.some((row) => row.errors.length)) return;
    try {
      const response = await bulkCreate.mutateAsync(rows.map((row) => row.input));
      setResult(response);
      response.failureCount
        ? toast.error(`Created ${response.createdCount}; ${response.failureCount} failed.`)
        : toast.success(`${response.createdCount} assignments submitted for approval.`);
    } catch (error) {
      toast.error(apiMessage(error, "Unable to submit bulk assignments."));
    }
  };

  const invalidCount = rows.filter((row) => row.errors.length).length;
  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="max-h-[92vh] max-w-[95vw] overflow-y-auto lg:max-w-6xl">
        <DialogHeader><DialogTitle>{result ? "Bulk assignment results" : "Assign limits to existing customers"}</DialogTitle><DialogDescription>{result ? "Every row was processed independently. Review partial failures below." : "Upload up to 100 existing-customer proposals as CSV or XLSX."}</DialogDescription></DialogHeader>
        {!result ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed p-5">
              <FileSpreadsheet className="h-8 w-8 text-amber-700" />
              <div className="min-w-52 flex-1"><p className="font-medium">Choose a CSV or XLSX file</p><p className="text-sm text-gray-500">Required: email and eligibleAmount. Optional fields use the API defaults.</p></div>
              <Button variant="outline" onClick={downloadTemplate}><Download />Template</Button>
              <Button asChild><label className="cursor-pointer"><Upload />{parsing ? "Parsing…" : "Choose file"}<input className="hidden" type="file" accept=".csv,.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" onChange={(event) => chooseFile(event.target.files?.[0])} disabled={parsing} /></label></Button>
            </div>
            {rows.length > 0 && (
              <div className="space-y-3">
                <div className="flex justify-between text-sm"><span>{rows.length} rows parsed</span><span className={invalidCount ? "text-red-700" : "text-green-700"}>{invalidCount ? `${invalidCount} need attention` : "Ready to submit"}</span></div>
                <div className="max-h-96 overflow-auto rounded-lg border"><Table><TableHeader className="sticky top-0 bg-white"><TableRow><TableHead>Row</TableHead><TableHead>Email</TableHead><TableHead>Amount</TableHead><TableHead>Score</TableHead><TableHead>Expiry</TableHead><TableHead>Validation</TableHead></TableRow></TableHeader><TableBody>{rows.map((row) => <TableRow key={row.rowNumber}><TableCell>{row.rowNumber}</TableCell><TableCell>{row.input.email || "—"}</TableCell><TableCell>{row.input.eligibleAmount}</TableCell><TableCell>{row.input.creditScore}</TableCell><TableCell>{row.input.expiresAt ? new Date(row.input.expiresAt).toLocaleDateString() : "Default"}</TableCell><TableCell>{row.errors.length ? <span className="text-sm text-red-700">{row.errors.join("; ")}</span> : <Badge variant="approved">Valid</Badge>}</TableCell></TableRow>)}</TableBody></Table></div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-gray-50 p-4"><p className="text-sm text-gray-500">Requested</p><p className="text-2xl font-bold">{result.requestedCount}</p></div><div className="rounded-xl bg-green-50 p-4"><p className="text-sm text-green-700">Created</p><p className="text-2xl font-bold text-green-800">{result.createdCount}</p></div><div className="rounded-xl bg-red-50 p-4"><p className="text-sm text-red-700">Failed</p><p className="text-2xl font-bold text-red-800">{result.failureCount}</p></div></div>
            <div className="max-h-96 overflow-auto rounded-lg border"><Table><TableHeader><TableRow><TableHead>Row</TableHead><TableHead>Email</TableHead><TableHead>Result</TableHead><TableHead>Assignment</TableHead><TableHead>Message</TableHead></TableRow></TableHeader><TableBody>{result.results.map((item) => <TableRow key={`${item.index}-${item.email}`}><TableCell>{item.index + 1}</TableCell><TableCell>{item.email}</TableCell><TableCell><Badge variant={item.success ? "approved" : "rejected"}>{item.success ? "Pending approval" : item.errorCode}</Badge></TableCell><TableCell>{item.assignmentId ? `#${item.assignmentId}` : "—"}</TableCell><TableCell className={item.success ? "text-gray-500" : "text-sm text-red-700"}>{item.success ? "Created" : item.errorMessage}</TableCell></TableRow>)}</TableBody></Table></div>
          </div>
        )}
        <DialogFooter>{result ? <Button onClick={close}>Done</Button> : <><Button variant="outline" onClick={close}>Cancel</Button><Button onClick={submit} disabled={!rows.length || invalidCount > 0 || bulkCreate.isPending}>{bulkCreate.isPending && <Loader2 className="animate-spin" />}Submit {rows.length || ""} assignments</Button></>}</DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
