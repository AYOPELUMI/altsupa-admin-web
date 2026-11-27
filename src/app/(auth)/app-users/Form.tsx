"use client";

import { useMemo } from "react";
import { Controller, FieldValues, SubmitHandler } from "react-hook-form";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";

import { useUserHook } from "./hook";
import FormFieldCountryCode from "@/components/form fields/FormFieldCountryCode";
import FormFieldInput from "@/components/form fields/formFieldInput";
import FormFieldSelect from "@/components/form fields/formFieldSelect";
import ModalComponent from "@/components/modals/ModalComponent";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Form } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { STATE_KEYS } from "@/constant/state_key";
import { useGetUsersOnboardingSourceApi } from "../user-management/users/api/get-user-onboarding-source";
import { useUserContext } from "../user-management/users/context/userContextProvider";

const genders = [
    { value: "Male", label: "Male" },
    { value: "Female", label: "Female" },
];

const maritalStatuses = [
    { value: "SINGLE", label: "Single" },
    { value: "MARRIED", label: "Married" },
    { value: "DIVORCED", label: "Divorced" },
    { value: "WIDOWED", label: "Widowed" },
];

export function UserForm() {
    const { form, actionIsLoading } = useUserHook();
    const { centralState, setUserCentralState, setSelected } = useUserContext();
    const { control, handleSubmit, formState: { errors }, onSubmit } = form;
    const isEdit = Boolean(form.watch("id"));
    const { data: sourceData } = useGetUsersOnboardingSourceApi();

    const sourceOptions = useMemo(
        () => (sourceData?.length ? sourceData : ["SHOP"]).map((source) => ({
            label: source.toLocaleUpperCase(),
            value: source,
        })) || [],
        [sourceData],
    );

    const handleClose = () => {
        form.reset(form.defaultValue);
        setUserCentralState(null);
        setSelected(null);
    };

    const dateField = (name: "dateOfBirth" | "creditLimitExpiresAt", label: string, disableFutureDates = false, required = true) => (
        <div className="space-y-2">
            <label className="text-sm font-medium leading-none">{label}{required ? " *" : " (Optional)"}</label>
            <Controller
                control={control}
                name={name}
                render={({ field }) => (
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                type="button"
                                variant="outline"
                                className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {field.value ? format(field.value, "PPP") : "Pick a date"}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                            <Calendar
                                mode="single"
                                captionLayout="dropdown"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) => disableFutureDates && date > new Date()}
                            />
                        </PopoverContent>
                    </Popover>
                )}
            />
            {errors[name] && <p className="text-sm text-destructive">{String(errors[name]?.message)}</p>}
        </div>
    );

    return (
        <ModalComponent
            variant="default"
            isOpen={centralState === STATE_KEYS.CREATE_USER}
            onOpen={(open) => open ? setUserCentralState(STATE_KEYS.CREATE_USER) : handleClose()}
            title={isEdit ? "Edit App User" : "Create App User"}
            buttonText="Create App User"
        >
            <Form {...form}>
                <form onSubmit={handleSubmit(onSubmit as SubmitHandler<FieldValues>)} className="mt-4 pb-8">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <Controller control={control} name="id" render={({ field }) => <input type="hidden" {...field} value={field.value ?? ""} />} />
                        <FormFieldInput control={control} name="firstName" label="First Name" placeholder="Enter first name" />
                        <FormFieldInput control={control} name="lastName" label="Last Name" placeholder="Enter last name" />
                        <FormFieldInput control={control} name="email" label="Email Address" placeholder="Enter email address" type="email" />
                        <FormFieldSelect control={control} name="gender" label="Gender" values={genders} placeholder="Select gender" />
                        <FormFieldSelect control={control} name="maritalStatus" label="Marital Status" values={maritalStatuses} placeholder="Select marital status" />
                        <FormFieldSelect control={control} name="onboardingSource" label="Onboarding Source" values={sourceOptions} placeholder="Select source" />
                        {dateField("dateOfBirth", "Date of Birth", true)}
                        {/* <div className="grid grid-cols-3 gap-3 sm:col-span-2">
                            <FormFieldCountryCode control={control} name="phoneCountryCode" label="Country Code" />
                            <div className="col-span-2">
                                <FormFieldInput control={control} name="phoneNumber" label="Phone Number" placeholder="Enter phone number" type="tel" />
                            </div>
                        </div> */}
                        <FormFieldInput control={control} name="bvn" label="BVN" placeholder="Enter 11-digit BVN" inputMode="numeric" maxLength={11} />
                        <FormFieldInput control={control} name="accountNumber" label="Account Number" placeholder="Enter account number" inputMode="numeric" />
                        <FormFieldSelect control={control} name="isClean" label="Clean Credit Record (Optional)" values={[{ value: true, label: "Yes" }, { value: false, label: "No" }]} placeholder="Select status" />
                        <FormFieldInput control={control} name="creditScore" label="Credit Score" placeholder="Enter credit score" type="number" min={0} step="1" />
                        <FormFieldInput control={control} name="eligibleAmount" label="Eligible Amount" placeholder="Enter eligible amount" type="number" min={0} step="0.01" />
                        {dateField("creditLimitExpiresAt", "Credit Limit Expiry", false, false)}
                        <div className="sm:col-span-2">
                            <FormFieldInput control={control} name="creditLimitReason" label="Credit Limit Reason" placeholder="Enter credit limit reason" />
                        </div>
                        <div className="sm:col-span-2">
                            <FormFieldInput control={control} name="creditLimitReference" label="Credit Limit Reference" placeholder="Enter bank or CRM reference" />
                        </div>
                    </div>
                    <div className="mt-8 flex justify-end gap-4">
                        <Button type="button" variant="secondary" onClick={handleClose}>Cancel</Button>
                        <Button type="submit" disabled={actionIsLoading}>{isEdit ? "Update" : "Create"}</Button>
                    </div>
                </form>
            </Form>
        </ModalComponent>
    );
}
