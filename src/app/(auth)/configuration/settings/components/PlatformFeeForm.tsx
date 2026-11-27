"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

import { AppSetting } from "../api/get-all-settings";
import {
    PlatformFeeType,
    UpdatePlatformFeePayload,
} from "../api/update-platform-fee";

interface PlatformFeeFormProps {
    setting: AppSetting;
    isLoading?: boolean;
    onSubmit: (payload: UpdatePlatformFeePayload) => void;
}

const getPlatformFee = (setting: AppSetting): UpdatePlatformFeePayload => {
    let value: unknown = setting.jsonValue;

    if (!value && setting.value) {
        try {
            value = JSON.parse(setting.value);
        } catch {
            value = undefined;
        }
    }

    const fee = (value && typeof value === "object"
        ? value
        : {}) as Record<string, unknown>;
    const feeType = String(fee.feeType ?? fee.FeeType ?? "PERCENTAGE");
    const amount = Number(fee.value ?? fee.Value ?? 0);
    const active = fee.isActive ?? fee.IsActive ?? true;

    return {
        feeType: feeType === "FIXED" ? "FIXED" : "PERCENTAGE",
        value: Number.isFinite(amount) ? amount : 0,
        isActive: typeof active === "string" ? active === "true" : Boolean(active),
    };
};

export function PlatformFeeForm({
    setting,
    isLoading,
    onSubmit,
}: PlatformFeeFormProps) {
    const [form, setForm] = useState<UpdatePlatformFeePayload>(() =>
        getPlatformFee(setting)
    );
    const [error, setError] = useState("");

    useEffect(() => {
        setForm(getPlatformFee(setting));
        setError("");
    }, [setting]);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!Number.isFinite(form.value) || form.value < 0) {
            setError("Fee value must be zero or greater.");
            return;
        }

        if (form.feeType === "PERCENTAGE" && form.value > 100) {
            setError("Percentage fee cannot exceed 100.");
            return;
        }

        setError("");
        onSubmit(form);
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="p-4 border rounded-lg space-y-4 bg-background"
        >
            <div>
                <Label className="text-base font-semibold">Platform fee</Label>
                <p className="text-sm text-muted-foreground mt-1">
                    {setting.description || "Configure the fee charged by the platform."}
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="platform-fee-type">Fee type</Label>
                    <Select
                        value={form.feeType}
                        onValueChange={(feeType: PlatformFeeType) => {
                            setForm((current) => ({ ...current, feeType }));
                            setError("");
                        }}
                    >
                        <SelectTrigger id="platform-fee-type">
                            <SelectValue placeholder="Select fee type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="PERCENTAGE">Percentage</SelectItem>
                            <SelectItem value="FIXED">Fixed amount</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="platform-fee-value">
                        {form.feeType === "PERCENTAGE" ? "Value (%)" : "Value"}
                    </Label>
                    <Input
                        id="platform-fee-value"
                        type="number"
                        min="0"
                        max={form.feeType === "PERCENTAGE" ? "100" : undefined}
                        step="0.01"
                        value={form.value}
                        onChange={(event) => {
                            setForm((current) => ({
                                ...current,
                                value: event.target.valueAsNumber,
                            }));
                            setError("");
                        }}
                    />
                    {error && <p className="text-sm text-destructive">{error}</p>}
                </div>
            </div>

            <div className="flex items-center gap-2">
                <Switch
                    id="platform-fee-active"
                    checked={form.isActive}
                    onCheckedChange={(isActive) =>
                        setForm((current) => ({ ...current, isActive }))
                    }
                />
                <Label htmlFor="platform-fee-active">
                    {form.isActive ? "Active" : "Inactive"}
                </Label>
            </div>

            <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? "Updating..." : "Update"}
            </Button>
        </form>
    );
}
