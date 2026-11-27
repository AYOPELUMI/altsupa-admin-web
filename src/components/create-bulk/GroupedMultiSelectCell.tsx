import { cn } from "@/lib/utils";
import { Edit2, Plus, X, ChevronDown, Check } from "lucide-react";
import { useMemo, useState, useCallback, useEffect } from "react";
import Input from "../Input";
import { Badge } from "../ui/badge";
import {
    ParsedRow,
    FieldConfig,
    OptionGroup,
    OptionItem,
    GroupedOption,
    DisplayOption,
    normalizeMultiSelectValues,
} from "./create-bulk";
import { Button } from "../ui/button";
import { ScrollArea } from "../ui/scroll-area";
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

interface GroupedMultiselectCellProps<T> {
    row: ParsedRow<T>;
    field: keyof T;
    fieldConfig: FieldConfig<T>;
    isEditing: boolean;
    onEdit: (rowIndex: number, field: keyof T, value: any) => void;
    onStartEdit: () => void;
    onCancelEdit: () => void;
}

export function GroupedMultiselectCell<T extends Record<string, any>>({
    row,
    field,
    fieldConfig,
    isEditing,
    onEdit,
    onStartEdit,
    onCancelEdit,
}: GroupedMultiselectCellProps<T>) {
    const [searchTerm, setSearchTerm] = useState("");

    const selectedValues = useMemo(
        () =>
            normalizeMultiSelectValues(
                row.data[field],
                fieldConfig.multiselectSeparator || ","
            ),
        [row.data, field, fieldConfig.multiselectSeparator]
    );
    const [localValues, setLocalValues] = useState<string[]>(selectedValues);


    //update local state only
    useEffect(() => {
        setLocalValues((prev) => {
            if (
                prev.length === selectedValues.length &&
                prev.every((value, index) => value === selectedValues[index])
            ) {
                return prev;
            }

            return selectedValues;
        });
    }, [selectedValues]);

    const isGrouped =
        fieldConfig.grouped &&
        fieldConfig.options &&
        fieldConfig.options.length > 0 &&
        "options" in fieldConfig.options[0];

    const hasGroupInfo = (option: DisplayOption): option is GroupedOption => {
        return "groupName" in option && option.groupName !== undefined;
    };

    const getSelectedOptionsDetails = (): DisplayOption[] => {
        if (!localValues.length || !fieldConfig.options) return [];

        if (isGrouped) {
            const groups = fieldConfig.options as OptionGroup[];
            const allOptions: DisplayOption[] = [];

            groups.forEach((group) => {
                group.options.forEach((option) => {
                    if (localValues.includes(option.value)) {
                        allOptions.push({
                            ...option,
                            groupName: group.name,
                            groupId: group.id,
                        });
                    }
                });
            });

            return allOptions;
        }

        const options = fieldConfig.options as OptionItem[];

        return options
            .filter((opt) => localValues.includes(opt.value))
            .map((opt) => ({ ...opt }));
    };

    const selectedOptionsDetails = useMemo(
        () => getSelectedOptionsDetails(),
        [localValues, fieldConfig.options]
    );

    const selectedByGroup = useMemo(() => {
        return selectedOptionsDetails.reduce((acc, item) => {
            if (hasGroupInfo(item)) {
                if (!acc[item.groupName]) acc[item.groupName] = [];
                acc[item.groupName].push(item);
            }
            return acc;
        }, {} as Record<string, GroupedOption[]>);
    }, [selectedOptionsDetails]);

    const ungroupedSelected = selectedOptionsDetails.filter(
        (item) => !hasGroupInfo(item)
    );

    const handleToggleOption = useCallback((optionValue: string) => {
        setLocalValues((prev) => {
            const exists = prev.includes(optionValue);

            if (exists) {
                return prev.filter((v) => v !== optionValue);
            }

            return [...prev, optionValue];
        });
    }, []);

    const handleSelectAllInGroup = (groupOptions: OptionItem[]) => {
        const groupValues = groupOptions.map((opt) => opt.value);

        setLocalValues((prev) => {
            const allSelected = groupValues.every((v) => prev.includes(v));

            if (allSelected) {
                return prev.filter((v) => !groupValues.includes(v));
            }

            const newValues = new Set([...prev, ...groupValues]);
            return Array.from(newValues);
        });
    };

    const filteredOptions = useCallback(
        (options: OptionItem[]) => {
            if (!searchTerm) return options;

            return options.filter(
                (opt) =>
                    opt.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    opt.description?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        },
        [searchTerm]
    );

    if (!isEditing) {
        return (
            <div className="group flex flex-col gap-1">
                <div className="flex items-center gap-1">
                    <div className="flex flex-wrap gap-1 flex-1">
                        {selectedOptionsDetails.length ? (
                            selectedOptionsDetails.slice(0, 3).map((opt, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                    {opt.label}
                                </Badge>
                            ))
                        ) : (
                            <span className="text-muted-foreground italic">None</span>
                        )}

                        {selectedOptionsDetails.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                                +{selectedOptionsDetails.length - 3} more
                            </Badge>
                        )}
                    </div>

                    <button
                        onClick={onStartEdit}
                        className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-accent"
                    >
                        <Edit2 className="h-3 w-3 text-muted-foreground" />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-3 max-w-[300px]">
            <div className="flex items-center gap-2">
                <Menubar className="border-none bg-transparent p-0 h-auto flex-1">
                    <MenubarMenu>
                        <MenubarTrigger asChild>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-8 justify-start w-full"
                            >
                                <Plus className="h-3 w-3 mr-2" />
                                Add Items ({localValues.length} selected)
                                <ChevronDown className="h-3 w-3 ml-auto" />
                            </Button>
                        </MenubarTrigger>

                        <MenubarContent className="w-80">
                            <div className="p-2 border-b">
                                <Input
                                    placeholder="Search options..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="h-8"
                                />
                            </div>

                            <ScrollArea className="h-80">
                                {isGrouped ? (
                                    (fieldConfig.options as OptionGroup[]).map((group) => {
                                        const filtered = filteredOptions(group.options);

                                        if (!filtered.length) return null;

                                        return (
                                            <MenubarSub key={group.id}>
                                                <MenubarSubTrigger>
                                                    {group.name}
                                                </MenubarSubTrigger>

                                                <MenubarSubContent>
                                                    <MenubarItem
                                                        onSelect={(e) => {
                                                            e.preventDefault();
                                                            handleSelectAllInGroup(filtered);
                                                        }}
                                                    >
                                                        Select All
                                                    </MenubarItem>

                                                    <MenubarSeparator />

                                                    {filtered.map((option) => {
                                                        const isSelected = localValues.includes(
                                                            option.value
                                                        );

                                                        return (
                                                            <MenubarItem
                                                                key={option.value}
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    handleToggleOption(option.value);
                                                                }}
                                                                className={cn(
                                                                    "flex justify-between",
                                                                    isSelected && "bg-accent"
                                                                )}
                                                            >
                                                                {option.label}

                                                                {isSelected && (
                                                                    <Check className="h-3 w-3" />
                                                                )}
                                                            </MenubarItem>
                                                        );
                                                    })}
                                                </MenubarSubContent>
                                            </MenubarSub>
                                        );
                                    })
                                ) : (
                                    (fieldConfig.options as OptionItem[]).map((option) => {
                                        const isSelected = localValues.includes(option.value);

                                        return (
                                            <MenubarItem
                                                key={option.value}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    handleToggleOption(option.value);
                                                }}
                                                className={cn(
                                                    "flex justify-between",
                                                    isSelected && "bg-accent"
                                                )}
                                            >
                                                {option.label}

                                                {isSelected && <Check className="h-3 w-3" />}
                                            </MenubarItem>
                                        );
                                    })
                                )}
                            </ScrollArea>
                            <div className="flex items-center gap-4">

                                {localValues.length > 0 && (
                                    <>
                                        <MenubarSeparator />

                                        <MenubarItem
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setLocalValues([]);
                                            }}
                                            className="text-destructive"
                                        >
                                            Clear All ({localValues.length})
                                        </MenubarItem>
                                    </>
                                )}
                                <MenubarSeparator />

                                <MenubarItem
                                    onClick={(e) => {
                                        e.preventDefault();
                                        onEdit(row.rowIndex, field, localValues);
                                        onCancelEdit();
                                    }}
                                >
                                    <Check className="h-3 w-3 mr-2" />
                                    Apply Selection
                                </MenubarItem>
                            </div>
                        </MenubarContent>
                    </MenubarMenu>
                </Menubar>

                <button onClick={onCancelEdit}>
                    <X className="h-3 w-3 text-muted-foreground" />
                </button>
            </div>

            {selectedOptionsDetails.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {selectedOptionsDetails.map((opt, idx) => (
                        <Badge key={idx} variant="secondary" className="flex items-center gap-1">
                            {opt.label}
                            <button
                                onClick={() => handleToggleOption(opt.value)}
                                className="hover:text-destructive"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    );
}
