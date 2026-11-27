// app/bulk-accounts/page.tsx
"use client"

import { useCreateBulkAccountsApi } from "../api/create-app-user-bulk-operation";
import { useGetUsersOnboardingSourceApi } from "../../user-management/users/api/get-user-onboarding-source";
import { useMemo } from "react";
import { BulkUpload, FieldConfig, ResultConfig } from "@/components/create-bulk/create-bulk";
import { formatCurrency, parseReverseDate } from "@/lib/utils";
import { normalizeCreditLimitExpiry } from "../api/bulk-account-contract";

interface BulkAccountPayload {
    firstName: string;
    lastName: string;
    email: string;
    dateOfBirth: string;
    countryCode: string;
    number: string;
    gender: string;
    maritalStatus: string;
    onboardingSource: string;
    bvn: string;
    isClean: boolean;
    creditScore: number;
    eligibleAmount: number;
    accountNumber: string,
    creditLimitExpiresAt: string;
    creditLimitReason: string;
    creditLimitReference: string;
}

export default function BulkAccountsPage() {
    const mutation = useCreateBulkAccountsApi();
    const { data: onboardingsource } = useGetUsersOnboardingSourceApi();

    const sourceOptions = useMemo(() => {
        return onboardingsource?.map((source) => ({
            label: source.toLocaleUpperCase(),
            value: source
        })) || [];
    }, [onboardingsource]);

    const fields: FieldConfig<BulkAccountPayload>[] = [
        { key: "firstName", label: "First Name", type: "text" as const, required: true },
        { key: "lastName", label: "Last Name", type: "text" as const, required: true },
        {
            key: "email", label: "Email", type: "text" as const, required: true,
            validation: (email: string) =>
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Invalid email format" : undefined
        },
        { key: "dateOfBirth", label: "Date of Birth", type: "date" as const },
        { key: "countryCode", label: "Country Code", type: "text" as const },
        { key: "number", label: "Phone Number", type: "text" as const },
        {
            key: "gender", label: "Gender", type: "select" as const,
            options: [
                { value: "Male", label: "Male" },
                { value: "Female", label: "Female" },
            ]
        },
        {
            key: "maritalStatus", label: "Marital Status", type: "select" as const,
            options: [
                { value: "Single", label: "Single" },
                { value: "Married", label: "Married" },
            ]
        },
        {
            key: "onboardingSource", label: "Onboarding Source", type: "select" as const,
            options: sourceOptions
        },
        { key: "bvn", label: "BVN", type: "text" as const },
        { key: "accountNumber", label: "Account Number", type: "text" as const },
        {
            key: "isClean", label: "Clean", type: "boolean" as const,
            options: [
                { value: "true", label: "Yes" },
                { value: "false", label: "No" },
            ]
        },
        { key: "creditScore", label: "Credit Score", type: "number" as const },
        {
            key: "eligibleAmount", label: "Eligible Amount", type: "number" as const,
            format: (value: number) => `${formatCurrency(value ?? 0)}`,
            validation: (value: number) => Number(value ?? 0) < 0 ? "Eligible amount cannot be negative" : undefined,
        },
        {
            key: "creditLimitExpiresAt", label: "Limit Expiry", type: "date" as const,
            validation: (value: string) => {
                if (!value) return undefined;
                let expiry: Date;
                try {
                    expiry = new Date(normalizeCreditLimitExpiry(value));
                } catch {
                    return "Invalid credit limit expiry";
                }
                const max = new Date();
                max.setDate(max.getDate() + 365);
                if (expiry <= new Date()) return "Credit limit expiry must be in the future";
                if (expiry > max) return "Credit limit expiry cannot be more than 365 days away";
                return undefined;
            }
        },
        {
            key: "creditLimitReason", label: "Limit Reason", type: "text" as const,
            validation: (value: string) => value?.length > 1000 ? "Limit reason cannot exceed 1000 characters" : undefined,
        },
        {
            key: "creditLimitReference", label: "Bank / CRM Reference", type: "text" as const,
            validation: (value: string) => value?.length > 255 ? "Limit reference cannot exceed 255 characters" : undefined,
        },
    ];

    const sampleData = [
        {
            firstName: "John",
            lastName: "Doe",
            email: "john@example.com",
            dateOfBirth: "01-15-2000",
            countryCode: "+234",
            number: "8123456789",
            gender: "Male",
            maritalStatus: "Single",
            onboardingSource: "CSV",
            bvn: "12345678901",
            accountNumber: "12345678901",
            isClean: true,
            creditScore: 750,
            eligibleAmount: 500000,
            creditLimitExpiresAt: "2026-10-31",
            creditLimitReason: "Pre-approved existing bank customer",
            creditLimitReference: "CRM-2026-00123",
        }
    ];


    // Configuration for appuser bulk upload results
    const appUserUploadResultConfig: ResultConfig = {
        title: "Bulk Account Creation Results",
        description: "Review the results of your account creation upload",

        // Summary cards
        summaryFields: [
            {
                key: "data.successCount",
                label: "Accounts Created",
                type: "badge",
                badgeVariant: "success",
                format: (value) => value.toString()
            },
            {
                key: "data.failureCount",
                label: "Failed",
                type: "badge",
                badgeVariant: "destructive",
                format: (value) => value.toString()
            },
            {
                key: "statusCode",
                label: "Status Code",
                type: "text",
                format: (value) => value.toString()
            },
            {
                key: "data.successCount",
                label: "Success Rate",
                type: "text",
            }
        ],

        // Table for successful accounts
        tableData: {
            dataKey: "data.successfulAccounts",
            fields: [
                {
                    key: "userId",
                    label: "User ID",
                    type: "number",
                    format: (value) => `#${value}`
                },
                {
                    key: "email",
                    label: "Email Address",
                    type: "text"
                },
                {
                    key: "bankCreditLimitAssignmentStatus",
                    label: "Limit Assignment",
                    type: "badge",
                    format: (value) => value === "PENDING" ? "Awaiting approval" : "No limit requested",

                },
                {
                    key: "bankCreditLimitAssignmentId",
                    label: "Assignment ID",
                    type: "number",
                    format: (value) => value ? `#${value}` : '—'
                },
                {
                    key: "creditLimitExpiresAt",
                    label: "Expires",
                    type: "text",
                    format: (value) => value ? new Date(value).toLocaleDateString() : '—'
                }
            ]
        },

        // Error display configuration
        errorDisplay: {
            dataKey: "data.errors",
            messageKey: "error",
            indexKey: "index",
            key: "email"  // Custom field for this response
        }
    };

    return (
        <BulkUpload<BulkAccountPayload>
            title="Bulk Account Creation"
            description="Upload a CSV file to create multiple accounts at once"
            fields={fields}
            templateFilename="bulk_accounts_template.csv"
            templateUrl="/bulk_template.csv"
            sampleData={sampleData}
            onSubmit={async (data) => {
                const newData = data.map((user) => ({
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    dateOfBirth: parseReverseDate(user.dateOfBirth),
                    phone: {
                        countryCode: user?.countryCode,
                        number: user.number
                    },
                    gender: user.gender,
                    maritalStatus: user.maritalStatus,
                    onboardingSource: user?.onboardingSource,
                    bvn: user.bvn,
                    isClean: user.isClean,
                    creditScore: user.creditScore,
                    eligibleAmount: user.eligibleAmount,
                    accountNumber: user?.accountNumber,
                    creditLimitExpiresAt: user.creditLimitExpiresAt
                        ? normalizeCreditLimitExpiry(user.creditLimitExpiresAt)
                        : undefined,
                    creditLimitReason: user.creditLimitReason?.trim() || undefined,
                    creditLimitReference: user.creditLimitReference?.trim() || undefined,
                }))
                const response = await mutation.mutateAsync(newData);
                return response;
            }}
            resultConfig={appUserUploadResultConfig}
        />
    );
}
