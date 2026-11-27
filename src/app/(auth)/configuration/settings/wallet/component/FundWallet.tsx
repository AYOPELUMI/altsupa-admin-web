// Fund Wallet Form Component with react-hook-form and zod
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
    DialogFooter,
    DialogClose
} from "@/components/ui/dialog";
import FormFieldAmountInput from "@/components/form fields/formFieldAmountInput";
import FormFieldInput from "@/components/form fields/formFieldInput";
import { Form } from "@/components/ui/form";

// Define the validation schema
export const fundWalletSchema = z.object({
    amount: z.coerce
        .number({
            required_error: "Amount is required",
            invalid_type_error: "Amount must be a number",
        })
        .min(1, "Amount must be at least 1"),
    currency: z.string().min(1, "Currency is required"),
    narration: z
        .string()
        .max(100, "Narration cannot exceed 100 characters")
        .optional()
        .default(""),
});

type FundWalletFormValues = z.infer<typeof fundWalletSchema>;

export function FundWalletForm({
    onSubmit,
    isLoading,
    currency,
}: {
    onSubmit: (values: FundWalletFormValues) => void;
    isLoading: boolean;
    currency: string;
}) {
    // Initialize form with react-hook-form
    const form = useForm<FundWalletFormValues>({
        resolver: zodResolver(fundWalletSchema),
        defaultValues: {
            amount: undefined,
            currency: currency,
            narration: "",
        },
        mode: "onChange", // Validate on change for better UX
    });

    // Watch amount for conditional UI
    const watchAmount = form.watch("amount");
    const isAmountValid = watchAmount && watchAmount > 0;

    // Preset amounts for quick selection
    const presetAmounts = [100, 500, 1000, 5000];

    const handlePresetClick = (preset: number) => {
        form.setValue("amount", preset, {
            shouldValidate: true,
            shouldDirty: true,
            shouldTouch: true,
        });
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Amount Field */}
                <FormFieldAmountInput
                    control={form.control}
                    name="amount"
                    label="Amount"
                    placeholder="0.00"
                />

                {/* Narration Field */}
                <FormFieldInput
                    control={form.control}
                    name="narration"
                    label="Narration (Optional)"
                    placeholder="e.g., Salary deposit, Gift, etc."
                />

                {/* Form Actions */}
                <DialogFooter className="gap-2 sm:gap-0">
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            Cancel
                        </Button>
                    </DialogClose>
                    <Button
                        type="submit"
                        disabled={isLoading || !form.formState.isValid || !form.formState.dirtyFields.amount}
                    >
                        {isLoading ? (
                            <>
                                <span className="animate-spin mr-2">⏳</span>
                                Processing...
                            </>
                        ) : (
                            "Fund Wallet"
                        )}
                    </Button>
                </DialogFooter>
            </form>
        </Form>
    );
}