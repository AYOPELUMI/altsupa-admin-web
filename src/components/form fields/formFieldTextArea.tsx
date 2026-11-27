import React from "react";
import {
    FormField,
    FormItem,
    FormLabel,
    FormControl,
    FormDescription,
    FormMessage,
} from "../ui/form";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Props = {
    name: string;
    label: string;
    placeholder: string;
    control: any;
    description?: string;
    rows?: number;
    disabled?: boolean;
    maxLength?: number;
};

const FormFieldTextArea = ({
    name,
    label,
    placeholder,
    control,
    description,
    rows = 4,
    disabled = false,
    maxLength,
}: Props) => {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => {
                const currentLength = field.value?.length ?? 0;
                const isOverLimit = maxLength && currentLength > maxLength;
                return (
                    <FormItem>
                        <FormLabel>{label}</FormLabel>

                        <FormControl>
                            <Textarea
                                {...field}
                                placeholder={placeholder}
                                rows={rows}
                                disabled={disabled}
                                maxLength={maxLength}
                                className="input"
                            />
                        </FormControl>

                        <div className="flex justify-between items-center">
                            <FormDescription>{description}</FormDescription>

                            {maxLength && (
                                <span className={cn(
                                    "text-xs",
                                    isOverLimit ? "text-destructive" : "text-muted-foreground"
                                )}>
                                    {(field.value?.length ?? 0)}/{maxLength}
                                </span>
                            )}
                        </div>

                        <FormMessage />
                    </FormItem>
                )
            }}
        />
    );
};

export default FormFieldTextArea;