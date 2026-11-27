"use client";

import { Calculator, Check, Copy, Loader2 } from "lucide-react";
import { MouseEvent, useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";

import {
    PlatformFeeCalculation,
    useCalculatePlatformFeeApi,
} from "../api/calculate-platform-fee";

interface PlatformFeeCalculatorProps {
    applicationId: string | number;
    applicationNumber?: string;
}

const getField = (
    calculation: PlatformFeeCalculation,
    keys: string[]
): unknown => {
    if (typeof calculation === "number") {
        return calculation;
    }

    const entry = Object.entries(calculation).find(([key]) =>
        keys.includes(key.toLowerCase())
    );

    return entry?.[1];
};

const getNumberField = (
    calculation: PlatformFeeCalculation,
    keys: string[]
): number | undefined => {
    const value = getField(calculation, keys);
    const numericValue = Number(value);

    return value !== undefined && Number.isFinite(numericValue)
        ? numericValue
        : undefined;
};

const CopyAmountButton = ({
    amount,
    label,
}: {
    amount: number;
    label: string;
}) => {
    const [copied, setCopied] = useState(false);

    const copyAmount = async () => {
        try {
            await navigator.clipboard.writeText(String(amount));
            setCopied(true);
            toast.success(`${label} copied`);
            window.setTimeout(() => setCopied(false), 1500);
        } catch {
            toast.error(`Unable to copy ${label.toLowerCase()}`);
        }
    };

    return (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void copyAmount()}
            aria-label={`Copy ${label.toLowerCase()}`}
            title={`Copy ${label.toLowerCase()}`}
            className="h-8 px-2"
        >
            {copied ? <Check className="text-green-600" /> : <Copy />}
            {copied ? "Copied" : "Copy"}
        </Button>
    );
};

const PlatformFeeResult = ({
    calculation,
}: {
    calculation: PlatformFeeCalculation;
}) => {
    const feeAmount = getNumberField(calculation, [
        "platformfee",
        "platformfeeamount",
        "calculatedfee",
        "calculatedfeeamount",
        "feeamount",
        "fee",
        "amount",
    ]);
    const approvedAmount = getNumberField(calculation, ["approvedamount"]);
    const finalDisbursableAmount = getNumberField(calculation, [
        "finaldisbursableamount",
    ]);
    const configuredValue = getNumberField(calculation, [
        "configuredvalue",
        "feevalue",
        "percentage",
        "rate",
        "value",
    ]);
    const feeType = getField(calculation, ["feetype", "type"]);
    const isPercentage =
        typeof feeType === "string" && feeType.toUpperCase() === "PERCENTAGE";

    return (
        <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
            <div>
                <p className="text-sm text-muted-foreground">
                    Calculated platform fee
                </p>
                <div className="flex items-center justify-between gap-3">
                    <p className="text-2xl font-semibold">
                        {feeAmount === undefined ? "Unavailable" : formatCurrency(feeAmount)}
                    </p>
                    {feeAmount !== undefined && (
                        <CopyAmountButton amount={feeAmount} label="Platform fee" />
                    )}
                </div>
            </div>

            {finalDisbursableAmount !== undefined && (
                <div className="rounded-md border border-green-200 bg-green-50 p-3">
                    <p className="text-sm text-green-700">Final disbursable amount</p>
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-xl font-semibold text-green-800">
                            {formatCurrency(finalDisbursableAmount)}
                        </p>
                        <CopyAmountButton
                            amount={finalDisbursableAmount}
                            label="Final disbursable amount"
                        />
                    </div>
                </div>
            )}

            {(feeType !== undefined ||
                configuredValue !== undefined ||
                approvedAmount !== undefined) && (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    {feeType !== undefined && (
                        <>
                            <dt className="text-muted-foreground">Fee type</dt>
                            <dd className="text-right font-medium">
                                {String(feeType).replace(/_/g, " ")}
                            </dd>
                        </>
                    )}
                    {configuredValue !== undefined && (
                        <>
                            <dt className="text-muted-foreground">Configured value</dt>
                            <dd className="text-right font-medium">
                                {isPercentage
                                    ? `${configuredValue}%`
                                    : formatCurrency(configuredValue)}
                            </dd>
                        </>
                    )}
                    {approvedAmount !== undefined && (
                        <>
                            <dt className="text-muted-foreground">Approved amount</dt>
                            <dd className="text-right font-medium">
                                {formatCurrency(approvedAmount)}
                            </dd>
                        </>
                    )}
                </dl>
            )}
        </div>
    );
};

export function PlatformFeeCalculator({
    applicationId,
    applicationNumber,
}: PlatformFeeCalculatorProps) {
    const [open, setOpen] = useState(false);
    const calculation = useCalculatePlatformFeeApi();

    const calculate = async () => {
        try {
            await calculation.mutateAsync(applicationId);
        } catch {
            // The error state is rendered in the dialog.
        }
    };

    const handleCalculate = (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.stopPropagation();
        calculation.reset();
        setOpen(true);
        void calculate();
    };

    return (
        <>
            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCalculate}
            >
                <Calculator className="mr-1 h-4 w-4" />
                Platform fee
            </Button>

            <Dialog
                open={open}
                onOpenChange={(nextOpen) => {
                    setOpen(nextOpen);
                    if (!nextOpen) calculation.reset();
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Platform fee calculation</DialogTitle>
                        <DialogDescription>
                            {applicationNumber
                                ? `Application ${applicationNumber}`
                                : `Application ID ${applicationId}`}
                        </DialogDescription>
                    </DialogHeader>

                    {calculation.isPending && (
                        <div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Calculating platform fee...
                        </div>
                    )}

                    {calculation.isError && (
                        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                            Unable to calculate the platform fee. Please try again.
                        </div>
                    )}

                    {calculation.data !== undefined && (
                        <PlatformFeeResult calculation={calculation.data} />
                    )}

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                        >
                            Close
                        </Button>
                        <Button
                            type="button"
                            onClick={() => void calculate()}
                            disabled={calculation.isPending}
                        >
                            Recalculate
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
