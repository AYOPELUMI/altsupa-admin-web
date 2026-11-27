// components/form-fields/formFieldMenubarMultiSelect.tsx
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
    Menubar,
    MenubarContent,
    MenubarItem,
    MenubarMenu,
    MenubarSeparator,
    MenubarSub,
    MenubarSubContent,
    MenubarSubTrigger,
    MenubarTrigger,
} from "@/components/ui/menubar";
import { Badge } from "@/components/ui/badge";
import { X, Plus, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface Option {
    value: string;
    label: string;
}

export interface OptionGroup {
    id: string;
    name: string;
    description?: string;
    options: Option[];
}

interface FormFieldMenubarMultiSelectProps {
    control: Control<any>;
    name: string;
    label: string;
    description?: string;
    optionGroups: OptionGroup[];
    maxSelections?: number;
    placeholder?: string;
    emptyStateMessage?: string;
    triggerIcon?: React.ReactElement; // More specific type
    selectedLabel?: string;
    clearAllLabel?: string;
}

export function FormFieldMenubarMultiSelect({
    control,
    name,
    label,
    description,
    optionGroups,
    maxSelections,
    placeholder = "Add Items",
    emptyStateMessage = "No items selected. Click to start adding.",
    triggerIcon = <Plus className="h-4 w-4" />,
    selectedLabel = "selected",
    clearAllLabel = "Clear All",
}: FormFieldMenubarMultiSelectProps) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => {
                const selectedValues = field.value || [];
                console.log({ selectedValues })
                const handleToggleOption = (value: string) => {
                    const isSelected = selectedValues.includes(value);

                    if (isSelected) {
                        // Remove option
                        const newValue = selectedValues.filter((v: string) => v !== value);
                        field.onChange(newValue);
                    } else {
                        // Add option (if under max limit)
                        if (maxSelections && selectedValues.length >= maxSelections) {
                            return;
                        }
                        const newValue = [...selectedValues, value];
                        field.onChange(newValue);
                    }
                };

                const handleRemoveOption = (value: string) => {
                    console.log("i got here")
                    const newValue = selectedValues.filter((v: string) => v.toString() !== value);
                    console.log({ newValue }, { value })
                    field.onChange(newValue);
                };

                const handleClearAll = () => {
                    field.onChange([]);
                };

                // Get selected options with group info for display
                const selectedOptionsWithGroup = selectedValues.map((value: string) => {
                    for (const group of optionGroups) {
                        const option = group.options.find(t => t.value.toString() === value.toString());
                        if (option) {
                            return { ...option, group: group.name, groupId: group.id };
                        }
                    }
                    return null;
                }).filter(Boolean);

                // Group selected options by group for display
                const selectedOptionsByGroup = selectedOptionsWithGroup.reduce((acc: any, option: any) => {
                    if (!acc[option.group]) {
                        acc[option.group] = [];
                    }
                    acc[option.group].push(option);
                    return acc;
                }, {} as Record<string, Option[]>);
                console.log()
                // Check if an option is selected
                const isOptionSelected = (value: string) => selectedValues.includes(value);

                return (
                    <FormItem>
                        <FormLabel>{label}</FormLabel>
                        <FormControl>
                            <div className="space-y-4">
                                {/* Menubar Option Selector */}
                                <div className="border rounded-lg p-4 bg-gray-50">
                                    <Menubar className="border-none bg-transparent p-3 h-auto">
                                        <MenubarMenu>
                                            <MenubarTrigger className="flex items-center gap-2 px-4 py-2 bg-white border rounded-md hover:bg-gray-50 data-[state=open]:bg-gray-50">
                                                {triggerIcon}
                                                <span>{placeholder}</span>
                                                <ChevronDown className="h-4 w-4 ml-2" />
                                            </MenubarTrigger>
                                            <MenubarContent className="w-64 max-h-80 overflow-hidden">
                                                <ScrollArea className="h-80">
                                                    {/* Option groups with options */}
                                                    {optionGroups.map((group, index) => (
                                                        <React.Fragment key={group.id}>
                                                            <MenubarSub>
                                                                <MenubarSubTrigger className="flex items-center justify-between">
                                                                    <span className="font-medium">{group.name}</span>
                                                                    {group.description && (
                                                                        <span className="text-xs text-muted-foreground ml-2 truncate">
                                                                            {group.description}
                                                                        </span>
                                                                    )}
                                                                </MenubarSubTrigger>
                                                                <MenubarSubContent className="w-48">
                                                                    {group.options.map((option) => {
                                                                        const isSelected = isOptionSelected(option.value);
                                                                        const isDisabled = (maxSelections ?? 0) >= 0 && selectedValues.length >= (maxSelections ?? 0) && !isSelected;

                                                                        return (
                                                                            <MenubarItem
                                                                                key={option.value}
                                                                                disabled={isDisabled}
                                                                                className="flex items-center justify-between p-2"
                                                                                onSelect={(e) => {
                                                                                    e.preventDefault(); // Prevent menu close
                                                                                    handleToggleOption(option.value);
                                                                                }}
                                                                            >
                                                                                <span className={isSelected ? "font-medium" : ""}>
                                                                                    {option.label}
                                                                                </span>
                                                                                {isSelected && (
                                                                                    <div className="w-2 h-2 bg-primary rounded-full" />
                                                                                )}
                                                                            </MenubarItem>
                                                                        );
                                                                    })}
                                                                </MenubarSubContent>
                                                            </MenubarSub>

                                                            {/* Add separator between groups except last */}
                                                            {index < optionGroups.length - 1 && (
                                                                <MenubarSeparator />
                                                            )}
                                                        </React.Fragment>
                                                    ))}

                                                    {/* Clear All Action */}
                                                    {selectedValues.length > 0 && (
                                                        <>
                                                            <MenubarSeparator />
                                                            <MenubarItem
                                                                className="text-destructive focus:text-destructive/90 focus:bg-destructive/30"
                                                                onSelect={(e) => {
                                                                    e.preventDefault();
                                                                    handleClearAll();
                                                                }}
                                                            >
                                                                {clearAllLabel}
                                                            </MenubarItem>
                                                        </>
                                                    )}
                                                </ScrollArea>
                                            </MenubarContent>
                                        </MenubarMenu>
                                    </Menubar>

                                    {/* Selection Info */}
                                    <div className="flex items-center justify-between mt-3 text-sm text-muted-foreground">
                                        <span>
                                            {selectedValues.length} {selectedLabel}
                                        </span>
                                        {maxSelections && (
                                            <span>
                                                {selectedValues.length} / {maxSelections} max
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Selected Options Display - Grouped by Group */}
                                {Object.keys(selectedOptionsByGroup).length > 0 && (
                                    <div className="space-y-4 pt-4 border-t">
                                        <div className="flex items-center justify-between">
                                            <div className="text-sm font-medium text-gray-700">Selected Items</div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={handleClearAll}
                                                className="h-8 text-xs text-destructive  hover:bg-destructive/20"
                                            >
                                                {clearAllLabel}
                                            </Button>
                                        </div>

                                        {Object.entries(selectedOptionsByGroup).map(([groupName, options]) => (
                                            <div key={groupName} className="space-y-2">
                                                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                                                    <div className="w-1 h-4 bg-primary rounded-full" />
                                                    {groupName}
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {(options as Option[]).map((option: Option) => (
                                                        <Badge
                                                            key={option.value}
                                                            variant="secondary"
                                                            className="px-3 py-1.5 rounded-full text-sm flex items-center gap-2 bg-primary/10 border-transparent group"
                                                        >
                                                            <span className="text-foreground">{option.label}</span>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-4 w-4 p-0 hover:bg-transparent text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                                                onClick={() => handleRemoveOption(option.value)}
                                                            >
                                                                <X className="h-3 w-3" />
                                                            </Button>
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Empty State */}
                                {selectedValues.length === 0 && (
                                    <div className="text-center py-6 border-2 border-dashed rounded-lg bg-gray-50">
                                        {/* Fixed: Only clone if it's a valid React element that accepts className */}
                                        {React.isValidElement(triggerIcon)
                                            ? React.cloneElement(triggerIcon as React.ReactElement<{ className?: string }>, {
                                                className: "h-8 w-8 text-gray-400 mx-auto mb-2"
                                            })
                                            : triggerIcon
                                        }
                                        <p className="text-sm text-muted-foreground">
                                            {emptyStateMessage}
                                        </p>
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