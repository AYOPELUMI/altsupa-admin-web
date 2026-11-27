"use client";

import { useEffect, useState } from "react";
import Papa from "papaparse";
import { FileSpreadsheetIcon, Loader2Icon, RefreshCwIcon } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAxios } from "@/hooks/useAxios";
import { StatementDownloadButton } from "./StatementDownloadButton";
import { fetchStatementFile, getAxiosErrorMessage } from "./download-utils";

const MAX_TABLE_ROWS = 100;
const MAX_TEXT_LENGTH = 20000;

type PreviewTable = {
    title: string;
    columns: string[];
    rows: Record<string, string>[];
    totalRows: number;
};

type StatementPreview =
    | {
        kind: "tables";
        fileName: string;
        contentType: string;
        tables: PreviewTable[];
        rawJson?: unknown;
    }
    | {
        kind: "text";
        fileName: string;
        contentType: string;
        text: string;
        isTruncated: boolean;
    }
    | {
        kind: "pdf";
        fileName: string;
        contentType: string;
        url: string;
    }
    | {
        kind: "image";
        fileName: string;
        contentType: string;
        url: string;
    }
    | {
        kind: "unsupported";
        fileName: string;
        contentType: string;
        message: string;
    };

interface StatementPreviewCardProps {
    requestId: number;
    statementPassword?: string | null;
}

export const StatementPreviewCard = ({ requestId, statementPassword }: StatementPreviewCardProps) => {
    const axiosInstance = useAxios();
    const [preview, setPreview] = useState<StatementPreview | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        return () => {
            if (preview?.kind === "pdf" || preview?.kind === "image") {
                URL.revokeObjectURL(preview.url);
            }
        };
    }, [preview]);

    const loadPreview = async () => {
        setIsLoading(true);

        try {
            const statement = await fetchStatementFile(axiosInstance, requestId);
            setPreview(await buildStatementPreview(statement));
        } catch (error) {
            toast.error(await getAxiosErrorMessage(error, "Unable to load statement preview."));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="shadow-lg border-gray-200">
            <CardHeader className="bg-linear-to-r from-indigo-50 to-sky-50">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <CardTitle className="flex items-center gap-2 text-gray-800">
                        <FileSpreadsheetIcon className="h-5 w-5" />
                        Source Statement
                    </CardTitle>
                    <div className="flex flex-wrap gap-2">
                        {statementPassword && (
                            <div className="text-sm text-gray-600">
                                Password: {statementPassword}
                            </div>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isLoading}
                            onClick={loadPreview}
                        >
                            {isLoading ? (
                                <Loader2Icon className="h-4 w-4 animate-spin" />
                            ) : (
                                <RefreshCwIcon className="h-4 w-4" />
                            )}
                            {preview ? "Refresh preview" : "View statement"}
                        </Button>
                        <StatementDownloadButton
                            requestId={requestId}
                            label="Download statement"
                            variant="outline"
                        />
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6">
                {preview ? (
                    <StatementPreviewContent preview={preview} />
                ) : (
                    <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-5">
                        <p className="text-sm font-medium text-gray-900">
                            Preview the uploaded or provider statement on this page.
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            JSON and CSV statements render as spreadsheet-style tables. PDFs and images open inline.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

const StatementPreviewContent = ({ preview }: { preview: StatementPreview }) => {
    if (preview.kind === "pdf") {
        return (
            <div className="space-y-3">
                <StatementPreviewMeta preview={preview} />
                <iframe
                    title={preview.fileName}
                    src={preview.url}
                    className="h-[720px] w-full rounded-lg border border-gray-200"
                />
            </div>
        );
    }

    if (preview.kind === "image") {
        return (
            <div className="space-y-3">
                <StatementPreviewMeta preview={preview} />
                <div className="max-h-[720px] overflow-auto rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <img
                        src={preview.url}
                        alt={preview.fileName}
                        className="mx-auto max-w-full rounded"
                    />
                </div>
            </div>
        );
    }

    if (preview.kind === "text") {
        return (
            <div className="space-y-3">
                <StatementPreviewMeta preview={preview} />
                {preview.isTruncated && (
                    <p className="text-xs text-amber-700">
                        Showing the first {MAX_TEXT_LENGTH.toLocaleString()} characters.
                    </p>
                )}
                <pre className="max-h-[640px] overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-100">
                    {preview.text}
                </pre>
            </div>
        );
    }

    if (preview.kind === "unsupported") {
        return (
            <div className="space-y-3">
                <StatementPreviewMeta preview={preview} />
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                    {preview.message}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <StatementPreviewMeta preview={preview} />
            {preview.tables.length ? (
                preview.tables.map((table) => (
                    <StatementTable key={table.title} table={table} />
                ))
            ) : (
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                    This statement JSON does not contain table-like rows. Use the raw JSON below.
                </div>
            )}
            {preview.rawJson !== undefined && (
                <details className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <summary className="cursor-pointer text-sm font-semibold text-gray-800">
                        View raw statement JSON
                    </summary>
                    <pre className="mt-3 max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-100">
                        {JSON.stringify(preview.rawJson, null, 2)}
                    </pre>
                </details>
            )}
        </div>
    );
};

const StatementPreviewMeta = ({
    preview,
}: {
    preview: Pick<StatementPreview, "fileName" | "contentType">;
}) => (
    <div className="flex flex-wrap gap-2 text-xs text-gray-500">
        <span className="rounded-full bg-gray-100 px-3 py-1">
            File: <span className="font-medium text-gray-700">{preview.fileName}</span>
        </span>
        <span className="rounded-full bg-gray-100 px-3 py-1">
            Type: <span className="font-medium text-gray-700">{preview.contentType || "unknown"}</span>
        </span>
    </div>
);

const StatementTable = ({ table }: { table: PreviewTable }) => (
    <div className="space-y-2">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <p className="text-sm font-semibold text-gray-900">{table.title}</p>
            <p className="text-xs text-gray-500">
                Showing {table.rows.length.toLocaleString()} of {table.totalRows.toLocaleString()} row{table.totalRows === 1 ? "" : "s"}
            </p>
        </div>
        <div className="max-h-[520px] overflow-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="sticky top-0 bg-gray-50">
                    <tr>
                        {table.columns.map((column) => (
                            <th
                                key={column}
                                scope="col"
                                className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
                            >
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                    {table.rows.map((row, rowIndex) => (
                        <tr key={`${table.title}-${rowIndex}`}>
                            {table.columns.map((column) => (
                                <td
                                    key={column}
                                    className="max-w-72 whitespace-nowrap px-3 py-2 text-gray-700"
                                    title={row[column]}
                                >
                                    <span className="block overflow-hidden text-ellipsis">
                                        {row[column] || "-"}
                                    </span>
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const buildStatementPreview = async ({
    blob,
    contentType,
    fileName,
}: {
    blob: Blob;
    contentType: string;
    fileName: string;
}): Promise<StatementPreview> => {
    const normalizedType = contentType.toLowerCase();
    const normalizedName = fileName.toLowerCase();

    if (normalizedType.includes("pdf") || normalizedName.endsWith(".pdf")) {
        return {
            kind: "pdf",
            fileName,
            contentType,
            url: URL.createObjectURL(blob),
        };
    }

    if (normalizedType.startsWith("image/")) {
        return {
            kind: "image",
            fileName,
            contentType,
            url: URL.createObjectURL(blob),
        };
    }

    if (normalizedType.includes("json") || normalizedName.endsWith(".json")) {
        const text = await blob.text();
        const parsed = JSON.parse(text) as unknown;

        return {
            kind: "tables",
            fileName,
            contentType,
            tables: extractTablesFromJson(parsed),
            rawJson: parsed,
        };
    }

    if (
        normalizedType.includes("csv") ||
        normalizedName.endsWith(".csv") ||
        normalizedType.includes("text/plain")
    ) {
        const text = await blob.text();

        if (normalizedType.includes("csv") || normalizedName.endsWith(".csv")) {
            return {
                kind: "tables",
                fileName,
                contentType,
                tables: [parseCsvTable(text, "Statement")],
            };
        }

        return {
            kind: "text",
            fileName,
            contentType,
            text: text.slice(0, MAX_TEXT_LENGTH),
            isTruncated: text.length > MAX_TEXT_LENGTH,
        };
    }

    return {
        kind: "unsupported",
        fileName,
        contentType,
        message: "This statement format cannot be previewed in the app yet. Download the file to view it.",
    };
};

const parseCsvTable = (text: string, title: string): PreviewTable => {
    const result = Papa.parse<Record<string, string>>(text, {
        header: true,
        skipEmptyLines: true,
    });
    const rows = result.data;
    const columns = result.meta.fields?.length
        ? result.meta.fields
        : Object.keys(rows[0] ?? {});

    return {
        title,
        columns,
        rows: normalizeRows(rows, columns),
        totalRows: rows.length,
    };
};

const extractTablesFromJson = (data: unknown) => {
    const tables: PreviewTable[] = [];

    collectJsonTables(data, "Statement", tables);

    if (!tables.length && isPlainObject(data)) {
        const row = flattenObject(data);
        const columns = Object.keys(row);

        tables.push({
            title: "Statement",
            columns,
            rows: [row],
            totalRows: 1,
        });
    }

    return tables;
};

const collectJsonTables = (
    value: unknown,
    path: string,
    tables: PreviewTable[]
) => {
    if (Array.isArray(value)) {
        if (!value.length) {
            return;
        }

        const rows = value.map((item) =>
            isPlainObject(item)
                ? flattenObject(item)
                : { value: stringifyCellValue(item) }
        );
        const columns = Array.from(
            rows.reduce((set, row) => {
                Object.keys(row).forEach((column) => set.add(column));
                return set;
            }, new Set<string>())
        );

        tables.push({
            title: path,
            columns,
            rows: normalizeRows(rows, columns),
            totalRows: rows.length,
        });
        return;
    }

    if (!isPlainObject(value)) {
        return;
    }

    Object.entries(value).forEach(([key, child]) => {
        collectJsonTables(child, path === "Statement" ? key : `${path}.${key}`, tables);
    });
};

const normalizeRows = (
    rows: Record<string, string>[],
    columns: string[]
) =>
    rows.slice(0, MAX_TABLE_ROWS).map((row) =>
        columns.reduce<Record<string, string>>((normalizedRow, column) => {
            normalizedRow[column] = stringifyCellValue(row[column]);
            return normalizedRow;
        }, {})
    );

const flattenObject = (
    value: Record<string, unknown>,
    prefix = ""
): Record<string, string> =>
    Object.entries(value).reduce<Record<string, string>>((row, [key, child]) => {
        const nextKey = prefix ? `${prefix}.${key}` : key;

        if (isPlainObject(child)) {
            Object.assign(row, flattenObject(child, nextKey));
            return row;
        }

        row[nextKey] = stringifyCellValue(child);
        return row;
    }, {});

const stringifyCellValue = (value: unknown) => {
    if (value === null || value === undefined) {
        return "";
    }

    if (typeof value === "string") {
        return value;
    }

    if (typeof value === "number" || typeof value === "boolean") {
        return String(value);
    }

    return JSON.stringify(value);
};

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
    Boolean(value) && typeof value === "object" && !Array.isArray(value);
