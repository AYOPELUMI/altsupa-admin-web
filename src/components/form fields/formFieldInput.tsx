import React, { ReactNode } from "react"
import {
    FormItem,
    FormLabel,
    FormControl,
    FormDescription,
    FormMessage,
    FormField,
} from "../ui/form"
import { Input } from "../ui/input"

interface FormFieldInputProps
    extends React.InputHTMLAttributes<HTMLInputElement> {
    name: string
    label: string
    placeholder?: string
    control: any
    description?: string | ReactNode
}

const FormFieldInput = ({
    name,
    label,
    placeholder,
    control,
    description,
    ...inputProps // 👈 all native input attributes
}: FormFieldInputProps) => {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>

                    <FormControl>
                        <Input
                            className="input appearance-none"
                            placeholder={placeholder}
                            {...field}
                            {...inputProps} // 👈 spread here
                        />
                    </FormControl>

                    {description && (
                        <FormDescription>{description}</FormDescription>
                    )}

                    <FormMessage />
                </FormItem>
            )}
        />
    )
}

export default React.memo(FormFieldInput);
