import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import toast from "react-hot-toast";

import FormFieldInput from "@/components/form fields/formFieldInput";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { useAddRepaymentAccountApi } from "../api/add-repayment-account";

const repaymentAccountSchema = z.object({
    accountNumber: z.string().trim().min(1, "Account number is required"),
});

type RepaymentAccountFormValues = z.infer<typeof repaymentAccountSchema>;

interface AddRepaymentAccountModalProps {
    isOpen: boolean;
    toggle: (open: boolean) => void;
    applicationId: string | number;
    refetch: () => void;
}

const AddRepaymentAccountModal = ({
    isOpen,
    toggle,
    applicationId,
    refetch,
}: AddRepaymentAccountModalProps) => {
    const addRepaymentAccount = useAddRepaymentAccountApi();
    const form = useForm<RepaymentAccountFormValues>({
        resolver: zodResolver(repaymentAccountSchema),
        defaultValues: {
            accountNumber: "",
        },
    });

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            form.reset();
        }

        toggle(open);
    };

    const onSubmit = async (values: RepaymentAccountFormValues) => {
        try {
            await addRepaymentAccount.mutateAsync({
                id: applicationId,
                accountNumber: values.accountNumber,
            });
            toast.success("Repayment account added!");
            refetch();
            handleOpenChange(false);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to add repayment account");
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Repayment Account</DialogTitle>
                    <DialogDescription>
                        Add the account number that should be used for this loan request&apos;s repayments.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                        <FormFieldInput
                            control={form.control}
                            name="accountNumber"
                            label="Account Number"
                            placeholder="Enter account number"
                            inputMode="numeric"
                            autoComplete="off"
                        />

                        <div className="flex items-center justify-end gap-3">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => handleOpenChange(false)}
                                disabled={addRepaymentAccount.isPending}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={addRepaymentAccount.isPending}>
                                {addRepaymentAccount.isPending ? "Saving..." : "Save Account"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
};

export default AddRepaymentAccountModal;
