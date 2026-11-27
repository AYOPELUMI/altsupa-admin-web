"use client";

import { useMemo } from "react";
import toast from "react-hot-toast";
import { format, isValid } from "date-fns";
import { BulkUpload, FieldConfig } from "@/components/create-bulk/create-bulk";
import { useGetAllRolesApi } from "../../roles/api/get-all-roles";
import { useCreateUserBulkApi } from "../api/create-user-bulk";
import { parseReverseDate } from "@/lib/utils";

interface BulkUserPayload {
    firstName: string;
    lastName: string;
    email: string;
    dateOfBirth: string;
    countryCode: string;
    number: string;
    gender: string;
    roleNames: string[];
}

const parsePhone = (value: string): { countryCode: string; number: string } => {
    if (!value) return { countryCode: "+234", number: "" };
    const cleaned = value.replace(/\s/g, "");
    const match = cleaned.match(/^(\+\d{1,4})(.*)$/);
    if (match) return { countryCode: match[1], number: match[2] };
    if (cleaned.startsWith("0")) return { countryCode: "+234", number: cleaned.slice(1) };
    return { countryCode: "+234", number: cleaned };
};



export default function BulkUserPage() {
    const createBulk = useCreateUserBulkApi();
    const { data: rolesData } = useGetAllRolesApi({ pageSize: 100 });

    const roleOptions = useMemo(() => {
        return (rolesData?.data ?? []).map((role) => ({
            label: role.name,
            value: role.name,
        }));
    }, [rolesData?.data]);

    const fields: FieldConfig<BulkUserPayload>[] = [
        { key: "firstName", label: "First Name", type: "text", required: true },
        { key: "lastName", label: "Last Name", type: "text", required: true },
        { key: "email", label: "Email", type: "text", required: true },
        { key: "dateOfBirth", label: "Date Of Birth", type: "text", required: true },
        { key: "countryCode", label: "Country Code", type: "text" as const },
        { key: "number", label: "Phone Number", type: "text" as const },
        {
            key: "gender",
            label: "Gender",
            type: "select",
            options: [
                { value: "Male", label: "Male" },
                { value: "Female", label: "Female" },
            ],
        },
        {
            key: "roleNames",
            label: "Role Names",
            type: "multiselect",
            options: roleOptions,
            grouped: false,
            multiselectSeparator: ",",
        },
    ];

    const sampleData: BulkUserPayload[] = [
        {
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            dateOfBirth: "1990-01-15",
            countryCode: "+234",
            number: "8123456789",
            gender: "Male",
            roleNames: ["Admin", "Supervisor"],
        },
    ];

    return (
        <BulkUpload<BulkUserPayload>
            title="Bulk User Creation"
            description="Upload a CSV file to create multiple users at once. Enter phone as +2348012345678. Separate multiple role IDs with semicolons (;)"
            fields={fields}
            templateFilename="user_bulk_template.csv"
            templateUrl="/user_bulk_template.csv"

            sampleData={sampleData}
            onSubmit={async (data) => {
                const payload = data.map((user) => ({
                    ...user,
                    dateOfBirth: parseReverseDate(user.dateOfBirth),
                    phone: {
                        countryCode: user?.countryCode,
                        number: user.number
                    },
                }));

                const response = await createBulk.mutateAsync(payload);
                return response;
            }}
            onSuccess={(result) => toast.success(result?.message ?? "Users created!")}
            renderSuccessDetails={(result) => (
                <div className="space-y-4">
                    <div className="flex gap-6 text-sm">
                        <span className="text-green-600 font-medium">
                            ✓ {result?.data?.successCount ?? 0} created successfully
                        </span>
                        {(result?.data?.failureCount ?? 0) > 0 && (
                            <span className="text-red-600 font-medium">
                                ✗ {result.data.failureCount} failed
                            </span>
                        )}
                    </div>
                    {result?.data?.successfulUsers?.length > 0 && (
                        <div>
                            <p className="text-sm font-semibold mb-2">Created Users:</p>
                            <div className="overflow-x-auto rounded border text-xs">
                                <table className="w-full">
                                    <thead className="bg-muted">
                                        <tr>
                                            <th className="p-2 text-left">Name</th>
                                            <th className="p-2 text-left">Email</th>
                                            <th className="p-2 text-left">Generated Password</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {result.data.successfulUsers.map((u: any) => (
                                            <tr key={u.userId} className="border-t">
                                                <td className="p-2">{u.firstName} {u.lastName}</td>
                                                <td className="p-2">{u.email}</td>
                                                <td className="p-2 font-mono">{u.generatedPassword}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                    {result?.data?.errors?.length > 0 && (
                        <div>
                            <p className="text-sm font-semibold mb-2 text-red-600">Errors:</p>
                            <ul className="text-xs space-y-1">
                                {result.data.errors.map((e: any) => (
                                    <li key={e.index} className="text-red-600">
                                        Row {e.index + 1} ({e.email}): {e.errorMessage}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        />
    );
}
