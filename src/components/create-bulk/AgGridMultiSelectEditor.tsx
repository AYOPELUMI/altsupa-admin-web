import { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import type { ICellEditorParams } from "ag-grid-community";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Input } from "@/components/ui/input";
import {
    normalizeMultiSelectValues,
    type FieldConfig,
    type OptionGroup,
    type OptionItem,
} from "./create-bulk";

interface AgGridMultiSelectEditorProps extends ICellEditorParams {
    colDef: ICellEditorParams["colDef"];
}

function AgGridMultiSelectEditorInner(props: AgGridMultiSelectEditorProps, ref: any) {
    const editorParams = (props as any).cellEditorParams ?? props.colDef?.cellEditorParams ?? {};
    const fieldConfig = editorParams.fieldConfig as
        | FieldConfig<Record<string, any>>
        | undefined;
    const onCommitValue = editorParams.onCommitValue as
        | ((rowIndex: number, field: string, value: unknown) => void)
        | undefined;
    const options = fieldConfig?.grouped
        ? ((fieldConfig.options as OptionGroup[] | undefined) ?? [])
        : ((fieldConfig?.options as OptionItem[] | undefined) ?? []);
    const separator = fieldConfig?.multiselectSeparator || ",";
    const initialValues = useMemo(
        () => normalizeMultiSelectValues(props.value, separator),
        [props.value, separator]
    );

    const [selectedValues, setSelectedValues] = useState<string[]>(initialValues);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        setSelectedValues(initialValues);
    }, [initialValues]);

    useImperativeHandle(ref, () => ({
        getValue: () => selectedValues,
        isPopup: () => true,
        onKeyDown: (event: any) => {
            if (event.key === "Enter") {
                props.stopEditing();
            }
        },
    }));

    const isGrouped = Boolean(
        fieldConfig?.grouped && Array.isArray(options) && options.length > 0 && "options" in options[0]
    );

    const listOptions = useMemo(() => {
        if (isGrouped) {
            return (options as OptionGroup[]).flatMap((group) => group.options);
        }

        return options as OptionItem[];
    }, [isGrouped, options]);

    const filteredOptions = useMemo(() => {
        if (!searchTerm.trim()) return listOptions;

        const term = searchTerm.toLowerCase();
        return listOptions.filter(
            (option) =>
                option.label.toLowerCase().includes(term) ||
                option.description?.toLowerCase().includes(term)
        );
    }, [listOptions, searchTerm]);

    const toggleValue = (optionValue: string) => {
        setSelectedValues((prev) =>
            prev.includes(optionValue)
                ? prev.filter((value) => value !== optionValue)
                : [...prev, optionValue]
        );
    };

    const handleApply = () => {

        onCommitValue?.(
            props.node.data.__rowIndex,
            props.column.getColId(),
            [...selectedValues]
        );

        props.stopEditing?.();
    };

    console.log(props);
    console.log("onCommitValue", onCommitValue);
    const handleCancel = () => {
        props.stopEditing();
    };

    return (
        <div className="space-y-2 rounded-md border bg-background p-2 shadow-sm">
            <Input
                autoFocus
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search options"
                className="h-8"
            />

            <div className="max-h-44 space-y-1 overflow-auto">
                {filteredOptions.map((option) => {
                    const isSelected = selectedValues.includes(option.value);
                    return (
                        <button
                            key={option.value}
                            type="button"
                            className={`flex w-full items-center justify-between rounded px-2 py-1 text-left text-sm hover:bg-accent ${isSelected ? "bg-accent" : ""
                                }`}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => toggleValue(option.value)}
                        >
                            <span>{option.label}</span>
                            {isSelected ? <Check className="h-3.5 w-3.5" /> : null}
                        </button>
                    );
                })}
            </div>

            {selectedValues.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                    {selectedValues.map((value) => {
                        const match = listOptions.find((option) => option.value === value);
                        return (
                            <Badge key={value} variant="secondary" className="flex items-center gap-1">
                                {match?.label ?? value}
                                <button
                                    type="button"
                                    onClick={() => toggleValue(value)}
                                    className="rounded hover:text-destructive"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </Badge>
                        );
                    })}
                </div>
            ) : (
                <p className="text-xs text-muted-foreground">No items selected</p>
            )}

            <div className="flex items-center justify-end gap-2">
                <Button variant="ghost" size="sm" onMouseDown={(event) => event.preventDefault()} onClick={handleCancel}>
                    Cancel
                </Button>
                <Button size="sm" onMouseDown={(event) => event.preventDefault()} onClick={handleApply}>
                    Apply
                </Button>
            </div>
        </div>
    );
}

export const AgGridMultiSelectEditor = forwardRef(AgGridMultiSelectEditorInner);
