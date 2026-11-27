// components/form-fields/formFieldMultiSelect.tsx
"use client"
import React from "react";
import { Control } from "react-hook-form";
import {
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface MultiSelectOption {
    value: string;
    label: string;
    category?: string;
}

interface FormFieldMultiSelectProps {
    control: Control<any>;
    name: string;
    label: string;
    placeholder?: string;
    description?: string;
    options: MultiSelectOption[];
    maxSelections?: number;
}

export function FormFieldMultiSelect({
    control,
    name,
    label,
    placeholder = "Select options",
    description,
    options,
    maxSelections,
}: FormFieldMultiSelectProps) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => {
                const selectedValues = field.value || [];
                const availableOptions = options.filter(
                    option => !selectedValues.includes(option.value)
                );

                const handleSelect = (value: string) => {
                    if (maxSelections && selectedValues.length >= maxSelections) {
                        return;
                    }
                    const newValue = [...selectedValues, value];
                    field.onChange(newValue);
                };

                const handleRemove = (value: string) => {
                    const newValue = selectedValues.filter((v: string) => v !== value);
                    field.onChange(newValue);
                };

                // Group options by category if categories exist
                const groupedOptions = options.reduce((acc, option) => {
                    const category = option.category || "Other";
                    if (!acc[category]) {
                        acc[category] = [];
                    }
                    acc[category].push(option);
                    return acc;
                }, {} as Record<string, MultiSelectOption[]>);

                const hasCategories = Object.keys(groupedOptions).length > 1;

                return (
                    <FormItem>
                        <FormLabel>{label}</FormLabel>
                        <FormControl>
                            <div className="space-y-3">
                                {/* Selected tags */}
                                {selectedValues.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                        {selectedValues.map((value: string) => {
                                            const option = options.find(opt => opt.value === value);
                                            return (
                                                <Badge
                                                    key={value}
                                                    variant="secondary"
                                                    className="px-3 py-1 text-sm flex items-center gap-1"
                                                >
                                                    {option?.label || value}
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-4 w-4 p-0 hover:bg-transparent"
                                                        onClick={() => handleRemove(value)}
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </Button>
                                                </Badge>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Select input */}
                                <Select onValueChange={handleSelect} value="">
                                    <SelectTrigger>
                                        <SelectValue placeholder={
                                            maxSelections && selectedValues.length >= maxSelections
                                                ? `Maximum ${maxSelections} tags selected`
                                                : placeholder
                                        } />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <ScrollArea className="h-60">
                                            {availableOptions.length === 0 ? (
                                                <div className="py-2 px-3 text-sm text-muted-foreground">
                                                    No more options available
                                                </div>
                                            ) : hasCategories ? (
                                                // Render with categories
                                                Object.entries(groupedOptions).map(([category, categoryOptions]) => {
                                                    const availableCategoryOptions = categoryOptions.filter(
                                                        option => !selectedValues.includes(option.value)
                                                    );

                                                    if (availableCategoryOptions.length === 0) return null;

                                                    return (
                                                        <div key={category}>
                                                            <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                                                {category}
                                                            </div>
                                                            {availableCategoryOptions.map((option) => (
                                                                <SelectItem key={option.value} value={option.value}>
                                                                    {option.label}
                                                                </SelectItem>
                                                            ))}
                                                        </div>
                                                    );
                                                })
                                            ) : (
                                                // Render without categories
                                                availableOptions.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))
                                            )}
                                        </ScrollArea>
                                    </SelectContent>
                                </Select>

                                {maxSelections && (
                                    <div className="text-xs text-muted-foreground">
                                        {selectedValues.length} / {maxSelections} tags selected
                                    </div>
                                )}
                            </div>
                        </FormControl>
                        {description && <FormDescription>{description}</FormDescription>}
                        <FormMessage />
                    </FormItem>
                );
            }}
        />
    );
}