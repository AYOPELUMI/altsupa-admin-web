"use client"

import { useMemo, useRef, useState, useEffect } from "react";
import {
  Upload,
  CheckCircle,
  AlertCircle,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Spinner } from "@/components/ui/spinner";
import toast from "react-hot-toast";
import { AxiosError } from "axios";
import Papa from "papaparse";
import { Badge } from "../ui/badge";
import { AgGridReact } from "ag-grid-react";
import { AllCommunityModule, CellClickedEvent, ModuleRegistry, type ColDef } from "ag-grid-community";
import { AgGridMultiSelectEditor } from "./AgGridMultiSelectEditor";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

ModuleRegistry.registerModules([AllCommunityModule]);

// Generic types for flexibility
export interface FieldConfig<T> {
  key: keyof T;
  label: string;
  type: "text" | "number" | "select" | "multiselect" | "date" | "boolean";
  options?: OptionItem[] | OptionGroup[]; // Can be either flat or grouped
  grouped?: boolean;
  required?: boolean;
  validation?: (value: any) => string | undefined;
  format?: (value: any) => string;
  parse?: (value: string) => any;
  csvHeaders?: string[]; // Alternative header names in CSV
  multiselectSeparator?: string;
}

export interface ParsedRow<T> {
  rowIndex: number;
  data: T;
  originalData: T;
  isValid: boolean;
  errors: string[];
  isEditing: boolean;
}

export interface BulkUploadProps<T, R> {
  title: string;
  description?: string;
  fields: FieldConfig<T>[];
  templateFilename?: string;
  templateContent?: string;
  templateUrl?: string;
  sampleData?: Partial<T>[];
  onSubmit: (data: T[]) => Promise<any>;
  onSuccess?: (result: any) => void;
  parsePhoneNumber?: (phoneStr: string) => { countryCode: string; number: string };
  transformRow?: (rawData: Record<string, string>, rowIndex: number) => T;
  validateRow?: (data: T) => { isValid: boolean; errors: string[] };
  renderSuccessDetails?: (result: any) => React.ReactNode;
  additionalActions?: React.ReactNode;
  resultConfig?: ResultConfig
}

export interface OptionItem {
  value: string;
  label: string;
  description?: string;
}

export interface GroupedOption extends OptionItem {
  groupName: string;
  groupId: string;
}

export interface OptionGroup {
  id: string;
  name: string;
  description?: string;
  options: OptionItem[];
}

// For flat options
export type FlatOption = OptionItem;

// For display purposes
export type DisplayOption = FlatOption | GroupedOption;

export const normalizeMultiSelectValues = (
  value: unknown,
  separator = ","
): string[] => {
  if (Array.isArray(value)) {
    return value
      .flatMap((item) => normalizeMultiSelectValues(item, separator))
      .filter(Boolean);
  }

  if (typeof value !== "string") {
    return [];
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return [];
  }

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => String(item).trim())
          .filter(Boolean);
      }
    } catch {
      // Fall back to separator-based parsing below.
    }
  }

  return trimmed
    .replace(/^\[|\]$/g, "")
    .split(separator)
    .map((item) => item.trim().replace(/^['"]|['"]$/g, ""))
    .filter(Boolean);
};

// Default phone number parser
const defaultParsePhoneNumber = (phoneStr: string) => {
  if (!phoneStr) return { countryCode: "+234", number: "" };
  const cleaned = phoneStr.replace(/\D/g, "");
  if (cleaned.startsWith("234"))
    return { countryCode: "+234", number: cleaned.slice(3) };
  if (cleaned.startsWith("0"))
    return { countryCode: "+234", number: cleaned.slice(1) };
  return { countryCode: "+234", number: cleaned };
};

// Generic BulkUpload component
export function BulkUpload<T extends Record<string, any>, R = any>({
  title,
  description,
  fields,
  templateFilename = "template.csv",
  templateContent,
  templateUrl,
  sampleData,
  onSubmit,
  onSuccess,
  parsePhoneNumber = defaultParsePhoneNumber,
  transformRow,
  validateRow: customValidateRow,
  renderSuccessDetails,
  additionalActions,
  resultConfig
}: BulkUploadProps<T, R>) {
  const [parsedRows, setParsedRows] = useState<ParsedRow<T>[]>([]);
  const [result, setResult] = useState<any>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Default validation if not provided
  const defaultValidateRow = (data: T): { isValid: boolean; errors: string[] } => {
    const errs: string[] = [];

    fields.forEach(field => {
      const value = data[field.key];

      if (field.required) {
        // Handle arrays properly (multiselect)
        if (Array.isArray(value)) {
          if (value.length === 0) {
            errs.push(`${field.label} is required`);
          }
        }
        // Handle strings
        else if (typeof value === "string") {
          if (!value.trim()) {
            errs.push(`${field.label} is required`);
          }
        }
        // Handle null/undefined
        else if (value === undefined || value === null) {
          errs.push(`${field.label} is required`);
        }
      }

      if (field.validation) {
        const error = field.validation(value);
        if (error) errs.push(error);
      }
    });

    return {
      isValid: errs.length === 0,
      errors: errs,
    };
  };

  const validateRow = customValidateRow || defaultValidateRow;

  const gridRef = useRef<AgGridReact<T>>(null);

  // Undo / Redo history stacks (snapshots of parsedRows)
  const [undoStack, setUndoStack] = useState<ParsedRow<T>[][]>([]);
  const [redoStack, setRedoStack] = useState<ParsedRow<T>[][]>([]);
  const MAX_HISTORY = 50;

  const pushHistory = (prev: ParsedRow<T>[]) => {
    try {
      const snap = JSON.parse(JSON.stringify(prev)) as ParsedRow<T>[];
      setUndoStack((u) => [snap, ...u].slice(0, MAX_HISTORY));
      setRedoStack([]);
    } catch {
      // ignore serialization errors
    }
  };

  const undo = () => {
    if (undoStack.length === 0) return;
    const [latest, ...rest] = undoStack;
    setRedoStack((r) => [JSON.parse(JSON.stringify(parsedRows)), ...r].slice(0, MAX_HISTORY));
    setParsedRows(JSON.parse(JSON.stringify(latest)));
    setUndoStack(rest);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const [latest, ...rest] = redoStack;
    setUndoStack((u) => [JSON.parse(JSON.stringify(parsedRows)), ...u].slice(0, MAX_HISTORY));
    setParsedRows(JSON.parse(JSON.stringify(latest)));
    setRedoStack(rest);
  };

  // keyboard shortcuts for undo/redo
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
      const z = e.key.toLowerCase() === "z";
      const y = e.key.toLowerCase() === "y";

      if ((isMac ? e.metaKey && z : e.ctrlKey && z) && !e.shiftKey) {
        e.preventDefault();
        undo();
      }

      if ((isMac ? e.metaKey && e.shiftKey && z : e.ctrlKey && (y || e.shiftKey && z))) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [undoStack, redoStack, parsedRows]);

  const getFieldDisplayValue = (value: unknown, fieldConfig?: FieldConfig<T>): string => {
    if (value === undefined || value === null) {
      return "";
    }

    if (fieldConfig?.format) {
      return fieldConfig.format(value);
    }

    if (fieldConfig?.type === "multiselect") {
      const normalizedValues = normalizeMultiSelectValues(
        value,
        fieldConfig.multiselectSeparator || ","
      );

      if (!normalizedValues.length) return "";

      const options = fieldConfig.grouped
        ? (fieldConfig.options as OptionGroup[])?.flatMap((group) => group.options)
        : (fieldConfig.options as OptionItem[]);

      if (!options) return normalizedValues.join(", ");

      const labels = normalizedValues.map((item) => {
        const match = options.find((opt) => String(opt.value) === String(item));
        return match?.label ?? String(item);
      });

      return labels.join(", ");
    }

    if (fieldConfig?.type === "boolean") {
      return typeof value === "boolean" ? (value ? "Yes" : "No") : String(value);
    }

    if (fieldConfig?.type === "number") {
      return typeof value === "number" ? value.toString() : String(value ?? "");
    }

    if (fieldConfig?.key === "phone" && value && typeof value === "object") {
      const phone = value as { countryCode?: string; number?: string };
      return `${phone.countryCode || "+234"}${phone.number || ""}`;
    }

    return String(value);
  };

  const getCellDisplay = (row: ParsedRow<T>, field: keyof T): string => {
    const fieldConfig = fields.find((f) => f.key === field);
    return getFieldDisplayValue(row.data[field], fieldConfig);
  };

  const buildGridRows = (rows: ParsedRow<T>[]) =>
    rows.map((row) => ({
      ...row.data,
      __rowIndex: row.rowIndex,
      __isValid: row.isValid,
    }));

  const updateRowValue = (rowIndex: number, field: keyof T, value: unknown) => {
    setParsedRows((prev) => {
      // save snapshot for undo
      pushHistory(prev);

      const newRows = prev.map((row) => {
        if (row.rowIndex !== rowIndex) return row;
        console.log({ rowIndex }, { field }, { value })
        const updatedData = { ...row.data };
        const fieldConfig = fields.find((f) => f.key === field);

        let parsedValue: unknown = value;

        if (fieldConfig?.type === "multiselect") {
          parsedValue = normalizeMultiSelectValues(
            value,
            fieldConfig.multiselectSeparator || ","
          );
        } else if (fieldConfig?.parse) {
          parsedValue = fieldConfig.parse(String(value ?? ""));
        } else if (fieldConfig?.type === "number") {
          parsedValue = Number(value) || 0;
        } else if (fieldConfig?.type === "boolean") {
          parsedValue = value === true || String(value).toLowerCase() === "true";
        } else if (field === "phone" && parsePhoneNumber) {
          parsedValue = parsePhoneNumber(String(value ?? ""));
        }

        (updatedData as Record<string, unknown>)[field as string] = parsedValue;
        const validation = validateRow(updatedData);

        return {
          ...row,
          data: updatedData,
          ...validation,
        };
      });

      return newRows;
    });
  };

  const handleCellValueChanged = (event: any) => {
    const field = event.colDef?.field as keyof T | undefined;
    const rowIndex = event.data?.__rowIndex;

    if (!field || typeof rowIndex !== "number") return;
    updateRowValue(rowIndex, field, event.newValue);
  };

  const defaultColDef = useMemo<ColDef>(() => ({
    editable: true,
    resizable: true,
    sortable: true,
    filter: true,
    flex: 1,
    minWidth: 180,
    wrapText: true,
    autoHeight: true,
    singleClickEdit: true,
    suppressKeyboardEvent: (params) => false,
  }), []);

  const columnDefs = useMemo<ColDef[]>(() => {
    const statusColDef: ColDef = {
      headerName: "Status",
      field: "__status",
      pinned: "left",
      width: 92,
      sortable: false,
      filter: false,
      editable: false,
      rowDrag: true,
      cellRenderer: (params: any) => (
        <div className="flex h-full items-center">
          {params.data?.__isValid ? (
            <CheckCircle className="h-4 w-4 text-success" />
          ) : (
            <AlertCircle className="h-4 w-4 text-destructive" />
          )}
        </div>
      ),
    };

    const fieldColDefs = fields.map((fieldConfig) => {
      const fieldKey = String(fieldConfig.key);
      const options = fieldConfig.grouped
        ? (fieldConfig.options as OptionGroup[])?.flatMap((group) => group.options)
        : (fieldConfig.options as OptionItem[] | undefined);

      const editorValues =
        fieldConfig.type === "select" || fieldConfig.type === "boolean"
          ? fieldConfig.type === "boolean"
            ? ["true", "false"]
            : (options ?? []).map((option) => option.value)
          : undefined;

      const editorParams =
        fieldConfig.type === "multiselect"
          ? {

            fieldConfig,
            onCommitValue: (rowIndex: number, field: string, value: unknown) => {
              const fieldKey = field as keyof T;
              updateRowValue(rowIndex, fieldKey, value);
            },
          }
          : editorValues
            ? { values: editorValues }
            : undefined;

      return {
        headerName: fieldConfig.label,
        field: fieldKey,
        editable: true,
        minWidth: 180,
        valueFormatter: (params: any) => getFieldDisplayValue(params.value, fieldConfig),
        cellEditor:
          fieldConfig.type === "multiselect"
            ? AgGridMultiSelectEditor
            : fieldConfig.type === "select" || fieldConfig.type === "boolean"
              ? "agSelectCellEditor"
              : "agTextCellEditor",
        cellEditorParams: editorParams,
        cellEditorPopup: fieldConfig.type === "multiselect",
        valueParser:
          fieldConfig.type === "number"
            ? (params: any) => (params.newValue === "" ? 0 : Number(params.newValue))
            : undefined,
      } as ColDef;
    });

    return [statusColDef, ...fieldColDefs];
  }, [fields]);

  const formatTemplateValue = (field: FieldConfig<T>, value: unknown): string => {
    if (value === undefined || value === null) {
      return "";
    }

    if (field.format) {
      return field.format(value);
    }

    if (field.type === "multiselect") {
      return normalizeMultiSelectValues(
        value,
        field.multiselectSeparator || ","
      ).join(field.multiselectSeparator || ",");
    }

    if (
      typeof value === "object" &&
      value !== null &&
      "countryCode" in value &&
      "number" in value
    ) {
      const phone = value as { countryCode?: string; number?: string };
      return `${phone.countryCode || "+234"}${phone.number || ""}`;
    }

    if (typeof value === "boolean") {
      return String(value);
    }

    return String(value);
  };

  // Generate CSV template
  const generateTemplateCSV = (): string => {
    if (templateContent) return templateContent;

    const headers = fields.map(f => f.label).join(',');
    if (!sampleData || sampleData.length === 0) return headers;

    const rows = sampleData.map(item =>
      fields.map(field => {
        const value = item[field.key];
        return formatTemplateValue(field, value);
      }).join(',')
    );

    return [headers, ...rows].join('\n');
  };

  // Parse CSV based on field configuration
  const parseCSV = (text: string): ParsedRow<T>[] => {
    const result = Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
    });

    if (result.errors.length) {
      throw new Error(result.errors[0].message);
    }

    const rows: ParsedRow<T>[] = [];

    (result.data as Record<string, string>[]).forEach((rowData, index) => {
      let data: T;

      if (transformRow) {
        data = transformRow(rowData, index + 1);
      } else {
        data = {} as T;

        fields.forEach(field => {
          const rawValue = rowData[String(field.key)] ?? "";

          if (field.parse) {
            (data as any)[field.key] = field.parse(rawValue);
          } else if (field.type === "number") {
            (data as any)[field.key] = parseFloat(rawValue) || 0;
          } else if (field.type === "boolean") {
            (data as any)[field.key] = rawValue.toLowerCase() === "true";
          } else if (field.type === "multiselect") {
            const separator = field.multiselectSeparator || ",";
            (data as any)[field.key] = normalizeMultiSelectValues(rawValue, separator);
          } else {
            (data as any)[field.key] = rawValue;
          }
        });
      }

      const validation = validateRow(data);
      rows.push({
        rowIndex: index + 1,
        data,
        originalData: { ...data },
        ...validation,
        isEditing: false,
      });
    });

    return rows;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const rows = parseCSV(text);
        setParsedRows(rows);
        // reset undo/redo history when loading new CSV
        setUndoStack([]);
        setRedoStack([]);
        setErrors([]);
        setResult(null);
        if (rows.length === 0) setErrors(["No valid rows found in CSV"]);
      } catch (err: any) {
        setErrors([
          `Error parsing CSV: ${err instanceof Error ? err.message : String(err)}`,
        ]);
        setParsedRows([]);
        toast.error("an error occured")
      } finally {
        input.value = "";
      }
    };
    reader.onerror = () => {
      setErrors(["Error reading CSV file"]);
      setParsedRows([]);
      input.value = "";
    };
    reader.readAsText(file);
  };
  const handleSubmit = async () => {
    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      setErrors(["No valid rows to submit"]);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await onSubmit(validRows.map((r) => r.data));
      setResult(response);
      onSuccess?.(response);
    } catch (err: any) {
      const errorMessages = err instanceof AxiosError ? err.response?.data?.data?.errors ?? [] : [];
      console.log({ errorMessages });
      if (Array.isArray(errorMessages)) {
        for (const msg of errorMessages) {
          console.log({ msg });
          toast.error(msg.errorMessage);
        }
      }
      setErrors([
        `Submission error: ${err instanceof AxiosError ? err.response?.data.message ?? err.message : "Unknown error"}`,
      ]);

    } finally {
      setIsSubmitting(false);
    }
  };

  const validCount = parsedRows.filter((r) => r.isValid).length;
  const invalidCount = parsedRows.filter((r) => !r.isValid).length;

  const renderGrid = (rows: ParsedRow<T>[]) => (
    <div className="ag-theme-alpine h-130 w-full">
      <AgGridReact
        ref={gridRef}
        rowData={buildGridRows(rows)}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        animateRows
        getRowId={(params) => String(params.data.__rowIndex)}
        rowClassRules={{
          "bg-red-50/80": (params: any) => !params.data.__isValid,
        }}
        onCellValueChanged={handleCellValueChanged}

        onCellDoubleClicked={(event: any) => {
          if (event.rowIndex != null) {
            event.api.startEditingCell({ rowIndex: event.rowIndex, colKey: event.column.getId() });
          }
        }}
        popupParent={typeof document !== "undefined" ? document.body : undefined}
        suppressClickEdit={false}
        singleClickEdit={true}
        rowDragManaged={true}
      />
    </div>
  );

  // // Updated template download handler - Best for public folder paths
  // const handleDownloadTemplate = () => {
  //   let downloadUrl: string;
  //   let filename = templateFilename;

  //   if (templateUrl) {
  //     // templateUrl is a public path like "/templates/my-template.csv"
  //     downloadUrl = templateUrl;

  //     // Optional: Extract filename from URL if not provided
  //     if (!templateFilename) {
  //       const urlParts = templateUrl.split("/").pop();
  //       if (urlParts) filename = urlParts;
  //     }
  //   }
  //   else if (templateContent) {
  //     // Fallback to inline content
  //     const blob = new Blob([templateContent], { type: "text/csv;charset=utf-8;" });
  //     downloadUrl = URL.createObjectURL(blob);
  //   }
  //   else {
  //     // Auto-generate from fields + sampleData
  //     const csvContent = generateTemplateCSV();
  //     const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  //     downloadUrl = URL.createObjectURL(blob);
  //   }

  //   // Create and trigger download
  //   const a = document.createElement("a");
  //   a.href = downloadUrl;
  //   a.download = filename;
  //   document.body.appendChild(a);
  //   a.click();
  //   document.body.removeChild(a);

  //   // Clean up only if we created a blob URL
  //   if (!templateUrl) {
  //     setTimeout(() => URL.revokeObjectURL(downloadUrl), 100);
  //   }

  //   toast.success("Template downloaded successfully");
  // };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>

        {/* Template Download */}
        <Button className="my-6 w-fit self-end" variant={"outline"}>
          <a href={templateUrl} download>
            Download CSV Template
          </a>
        </Button>

        {/* Upload Card */}
        <Card className="p-6 mb-6">
          <label
            htmlFor="csv-upload"
            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border py-12 transition-colors duration-150 hover:border-primary/50 hover:bg-accent/50"
          >
            <Upload className="h-10 w-10 text-muted-foreground mb-3" />
            <span className="text-sm font-medium text-foreground">
              Click to upload CSV
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              or drag and drop
            </span>
            <input
              id="csv-upload"
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleFileUpload}
            />
          </label>

          {errors.length > 0 && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {errors.map((error, idx) => (
                  <p key={idx}>{error}</p>
                ))}
              </AlertDescription>
            </Alert>
          )}

          {parsedRows.length > 0 && !result && (
            <div className="mt-4 flex justify-end gap-2">
              {additionalActions}

              <Button onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Spinner />
                    Submitting…
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Valid ({validCount})
                  </>
                )}
              </Button>
            </div>
          )}
        </Card>

        {/* Data Table */}
        {parsedRows.length > 0 && !result && (
          <Card className="overflow-hidden">
            <Tabs defaultValue="all">
              <div className="border-b px-4 pt-3 flex items-center justify-between">
                <TabsList className="bg-transparent p-0 h-auto gap-4">
                  <TabsTrigger
                    value="all"
                    className="rounded-none border-b-2 border-transparent px-1 pb-2 pt-1 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                  >
                    All ({parsedRows.length})
                  </TabsTrigger>
                  <TabsTrigger
                    value="valid"
                    className="rounded-none border-b-2 border-transparent px-1 pb-2 pt-1 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                  >
                    Valid ({validCount})
                  </TabsTrigger>
                  {invalidCount > 0 && (
                    <TabsTrigger
                      value="invalid"
                      className="rounded-none border-b-2 border-transparent px-1 pb-2 pt-1 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none text-destructive"
                    >
                      Needs Attention ({invalidCount})
                    </TabsTrigger>
                  )}
                </TabsList>
                <div className="flex items-center gap-3">
                  <Button onClick={undo} disabled={undoStack.length === 0} variant="outline">
                    Undo
                  </Button>
                  <Button onClick={redo} disabled={redoStack.length === 0} variant="outline">
                    Redo
                  </Button>
                </div>
              </div>

              <TabsContent value="all" className="m-0 p-4">
                {renderGrid(parsedRows)}
              </TabsContent>

              <TabsContent value="valid" className="m-0 p-4">
                {renderGrid(parsedRows.filter((row) => row.isValid))}
              </TabsContent>

              {invalidCount > 0 && (
                <TabsContent value="invalid" className="m-0 p-4 space-y-3">
                  <div className="mb-4 space-y-2">
                    {parsedRows
                      .filter((row) => !row.isValid)
                      .map((row) => (
                        <Alert key={row.rowIndex} variant="destructive">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            <p className="font-medium">Row {row.rowIndex}:</p>
                            <ul className="list-disc pl-4 text-sm">
                              {row.errors.map((err, idx) => (
                                <li key={idx}>{err}</li>
                              ))}
                            </ul>
                          </AlertDescription>
                        </Alert>
                      ))}
                  </div>
                  {renderGrid(parsedRows.filter((row) => !row.isValid))}
                </TabsContent>
              )}
            </Tabs>
          </Card>
        )}

        {/* Results */}
        {result && (
          <Card className="p-6">
            {renderSuccessDetails ? (
              renderSuccessDetails(result)
            ) : resultConfig ? (
              <DefaultResultDisplay result={result} config={resultConfig} />
            ) : (<div>
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  {result.message || "Upload completed successfully"}
                </AlertDescription>
              </Alert>
              <pre className="mt-4 p-4 bg-accent rounded overflow-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>)}


            <Button
              variant="outline"
              onClick={() => {
                setParsedRows([]);
                setResult(null);
                setErrors([]);
              }}
              className="mt-6 w-full"
            >
              Start Over
            </Button>
          </Card>
        )}

        {/* Sample Format */}
        <Card className="mt-6 p-6">
          <h2 className="text-sm font-semibold text-foreground mb-2">
            CSV Format
          </h2>
          <pre className="overflow-x-auto rounded-md bg-accent p-3 text-xs text-foreground">
            {generateTemplateCSV()}
          </pre>
          <p className="mt-2 text-xs text-muted-foreground">
            Required fields: {fields.filter(f => f.required).map(f => f.label).join(', ')}
          </p>
        </Card>
      </div>
    </div>
  );
}

// First, let's create helper functions to access nested data
const getNestedValue = (obj: any, path: string) => {
  return path.split('.').reduce((current, key) => current?.[key], obj);
};

// Enhanced ResultFieldConfig to support nested keys
export interface ResultFieldConfig {
  key: string;  // Can now use dot notation like "data.successCount"
  label: string;
  type: "text" | "number" | "badge" | "list" | "table";
  format?: (value: any) => string;
  badgeVariant?: "success" | "destructive" | "warning" | "default";
}

export interface ResultConfig {
  title?: string;
  description?: string;
  summaryFields?: ResultFieldConfig[];
  tableData?: {
    dataKey: string;  // Can be "data.successfulProducts" or "data.errors"
    fields: ResultFieldConfig[];
  };
  errorDisplay?: {
    dataKey: string;  // Usually "data.errors"
    messageKey: string;  // "errorMessage"
    indexKey: string;  // "index"
    productNameKey?: string;
    emailKey?: string
    businessNameKey?: string
    key: string
  };
}

// Default result renderer that handles nested paths
const DefaultResultDisplay = ({ result, config }: { result: any; config?: ResultConfig }) => {
  if (!config) {
    return (
      <div>
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            {result.message || "Upload completed successfully"}
          </AlertDescription>
        </Alert>
        <pre className="mt-4 p-4 bg-accent rounded overflow-auto">
          {JSON.stringify(result, null, 2)}
        </pre>
      </div>
    );
  }

  // Helper to get nested value
  const getValue = (obj: any, key: string) => {
    return key.split('.').reduce((current, k) => current?.[k], obj);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      {config.title && (
        <h3 className="text-lg font-semibold">{config.title}</h3>
      )}

      {/* Description */}
      {config.description && (
        <p className="text-sm text-muted-foreground">{config.description}</p>
      )}

      {/* Status Badge - Special handling for success field */}
      {result.success !== undefined && (
        <div className="flex justify-end">
          <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${result.success
            ? 'bg-green-100 text-green-700'
            : 'bg-red-100 text-red-700'
            }`}>
            {result.success ? 'Success' : 'Failed'}
          </span>
        </div>
      )}

      {/* Summary Fields */}
      {config.summaryFields && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {config.summaryFields.map((field) => {
            const value = getValue(result, field.key);
            const displayValue = field.format ? field.format(value) : value;

            // Determine badge color based on value or field config
            const getBadgeColor = () => {
              if (field.key.includes('successCount')) return 'text-green-600';
              if (field.key.includes('failureCount')) return 'text-red-600';
              return field.badgeVariant === 'success' ? 'text-green-600'
                : field.badgeVariant === 'destructive' ? 'text-red-600'
                  : 'text-foreground';
            };

            return (
              <Card key={field.key} className="p-4">
                <p className="text-sm text-muted-foreground">{field.label}</p>
                <p className={`text-2xl font-bold ${getBadgeColor()}`}>
                  {displayValue}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {/* Successful Products Table */}
      {config.tableData && getValue(result, config.tableData.dataKey)?.length > 0 && (
        <div className="mt-6 space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Successfully Added {config?.title}
          </h4>
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  {config.tableData.fields.map((field) => (
                    <TableHead key={field.key}>{field.label}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {getValue(result, config.tableData.dataKey).map((item: any, idx: number) => (
                  <TableRow key={idx}>
                    {config.tableData!.fields.map((field) => {
                      const value = getValue(item, field.key);
                      const displayValue = field.format ? field.format(value) : value;

                      // Special handling for status badge
                      if (field.key === 'status' || field.type === 'badge') {
                        const statusColor =
                          value === 'PUBLISHED' ? 'bg-green-100 text-green-700'
                            : value === 'DRAFTED' ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-gray-100 text-gray-700';

                        return (
                          <TableCell key={field.key}>
                            <Badge variant={typeof value == "boolean" ? value ? "active" : "inactive" : value} className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium`}>
                              {displayValue}
                            </Badge>
                          </TableCell>
                        );
                      }

                      // Handle category and vendor objects
                      if (field.key === 'category.name' || field.key === 'vendor.name') {
                        return (
                          <TableCell key={field.key}>
                            {displayValue}
                          </TableCell>
                        );
                      }

                      // Handle price formatting
                      if (field.key === 'price') {
                        return (
                          <TableCell key={field.key}>
                            ₦{Number(displayValue).toLocaleString()}
                          </TableCell>
                        );
                      }

                      return (
                        <TableCell key={field.key}>
                          {displayValue}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Error Display */}
      {config.errorDisplay && getValue(result, config.errorDisplay.dataKey)?.length > 0 && (
        <div className="mt-6 space-y-3">
          <h4 className="font-medium flex items-center gap-2 text-destructive">
            <AlertCircle className="h-4 w-4" />
            Failed Rows
          </h4>
          <div className="space-y-2">
            {getValue(result, config.errorDisplay.dataKey).map((error: any, idx: number) => (
              <Alert key={idx} variant="destructive" className="py-3">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <div className="flex flex-col gap-1">
                    <p className="font-medium">
                      Row {error[config.errorDisplay!.indexKey] + 1}: {error[config.errorDisplay!.key] || 'Unknown Product'}
                    </p>
                    <p className="text-sm opacity-90">
                      {error[config.errorDisplay!.messageKey]}
                    </p>
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        </div>
      )}

      {/* Message */}
      {result.message && (
        <div className="border-t pt-4 mt-4">
          <p className="text-sm text-muted-foreground">{result.message}</p>
        </div>
      )}
    </div>
  );
};
