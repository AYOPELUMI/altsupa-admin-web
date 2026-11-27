// app/bulk-accounts/page.tsx
"use client"

import { BulkUpload, FieldConfig, OptionGroup } from "@/components/create-bulk/create-bulk";
import toast from "react-hot-toast";
import { useGetPermissionApi } from "../../PermissionTab/api/get-permission";
import { groupPermissions } from "@/utils/group-permission";
import { Permission } from "@/types/role";
import { useCreateRoleBulkApi } from "../api/create-role-bulk";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";

export interface BulkRolePayload {
    name: string,
    description: string,
    permissionStrings: string[]
}

export default function BulkRolePage() {

    const createBulk = useCreateRoleBulkApi()

    const queryClient = useQueryClient()
    const { data: allPermissions } = useGetPermissionApi();
    const groupedPermissions = groupPermissions(allPermissions?.data ?? []);
    const transformToOptionGroups = (
        groupedPermissions: Record<string, Permission[]>
    ): OptionGroup[] => {
        return Object.entries(groupedPermissions).map(([category, permissions], index) => ({
            id: `group-${index}`, // or use category.toLowerCase().replace(/\s+/g, '-')
            name: category,
            description: `${permissions.length} permissions available`,
            options: permissions.map(permission => ({
                value: permission.permissionString,
                label: permission.permissionString,
                description: permission.description ?? undefined,
            }))
        }));
    };

    const optionsGroups: OptionGroup[] = transformToOptionGroups(groupedPermissions)


    const fields: FieldConfig<BulkRolePayload>[] = [
        { key: "name", label: "Role Name", type: "text", required: true },
        { key: "description", label: "Role Description", type: "text", required: true },

        {
            key: "permissionStrings",
            label: "Permissions",
            type: "multiselect",
            options: optionsGroups,
            grouped: true,
            multiselectSeparator: ",",
        },



    ];

    const sampleData = [
        {
            name: "Admin",
            description: "Channel Administrator",
            permissionStrings: ["create_user", "read_user", "delete_user"]
        }
    ];

    return (
        <BulkUpload<BulkRolePayload>
            title={`Bulk Role Creation`}
            description="Upload a CSV file to create multiple Roles at once"
            fields={fields}
            templateFilename="roles_bulk_upload.csv"
            templateUrl="/roles_bulk_upload.csv"
            sampleData={sampleData}
            onSubmit={async (data) => {
                const newData = data.map((role) => ({
                    name: role.name,
                    description: role.description,
                    permissionStrings: role.permissionStrings.map(str => str.trim().replaceAll(";", ",").trim().replaceAll(" ", ""))[0]?.split(',')
                }))
                const response = await createBulk.mutateAsync(newData)
                return response;
            }}
            onSuccess={() => { toast.success("Roles created!"); queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ALLROLES] }) }}
            resultConfig={{
                title: "Bulk Role Creation Results",
                description: "Review the results of your role creation upload",

                // Summary cards
                summaryFields: [
                    {
                        key: "data.totalRequested",
                        label: "Total Requested",
                        type: "number",
                    },
                    {
                        key: "data.createdCount",
                        label: "Roles Created",
                        type: "badge",
                        badgeVariant: "success",
                    },
                    {
                        key: "data.failedCount",
                        label: "Failed",
                        type: "badge",
                        badgeVariant: "destructive",
                    },

                ],

                // Table for successful roles
                tableData: {
                    dataKey: "data.successes",
                    fields: [
                        {
                            key: "index",
                            label: "Row",
                            type: "number",
                            format: (value) => `#${value + 1}`
                        },
                        {
                            key: "inputName",
                            label: "Role Name",
                            type: "text"
                        },
                        {
                            key: "role.name",
                            label: "Created Role",
                            type: "text"
                        },
                        {
                            key: "role.id",
                            label: "Role ID",
                            type: "number",
                            format: (value) => `ROL-${value}`
                        },
                        {
                            key: "role.isActive",
                            label: "Status",
                            type: "badge",
                            format: (value) => value ? "Active" : "Inactive",
                        },
                        {
                            key: "role.userCount",
                            label: "Users Assigned",
                            type: "number",
                        },
                        {
                            key: "role.permissions",
                            label: "Permissions",
                            type: "text",
                            format: (value) => value?.length ? `${value.length} permissions` : 'No permissions'
                        }
                    ]
                },

                // Error display configuration
                errorDisplay: {
                    dataKey: "data.errors",
                    messageKey: "error",
                    indexKey: "index",
                    key: "inputName"
                }
            }}
        />
    );
}