
import React from 'react'
import { RoleForm } from './Form'
import { useRoleHook } from './hook'
import { columns } from './column'
import { DataTable } from '@/components/datatable'
import { getUserFilterData } from './constants'
import PermissionGuard from '@/components/permissions/permission-protected-components'
import { useUserContext } from '../users/context/userContextProvider'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { STATE_KEYS } from '@/constant/state_key'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Permission, Role } from '@/types/role'
import { BulkRolePayload } from './bulk-create/page'


const RoleTable = () => {
    const router = useRouter();
    const hook = useRoleHook();
    const { selectedRole, setUserCentralState, centralState } = useUserContext()

    const {
        data,
        isLoading,
        pagination,
        actionIsLoading,
        handleDeleteAction
    } = hook;

    function downloadRolesAsCSV(roles: Role[]): void {
        // Convert roles to ExportData format
        const exportData: BulkRolePayload[] = roles.map(role => ({
            name: role.name,
            description: role.description,
            permissionStrings: (role as any).permissions.map((p: Permission) => p.permissionString)
        }));
        console.log({ exportData })

        // Define CSV headers
        const headers = ['name', 'description', 'permissionStrings'];

        // Convert export data to CSV rows
        const csvRows = [];

        // Add headers
        csvRows.push(headers.join(','));

        // Add data rows
        for (const item of exportData) {
            // Escape description if it contains commas (wrap in quotes)
            const escapedDescription = item?.description?.includes(',')
                ? `"${item.description}"`
                : item.description;

            // Join permission IDs with semicolon for better readability
            const permissionIdsStr = item.permissionStrings.join('; ');

            const row = [
                item.name,
                escapedDescription,
                permissionIdsStr
            ];

            csvRows.push(row.join(','));
        }

        // Create CSV content
        const csvContent = csvRows.join('\n');

        // Create and trigger download
        downloadFile(csvContent, 'roles_export.csv', 'text/csv');
    }

    // Helper function to handle file download
    function downloadFile(content: string, fileName: string, mimeType: string): void {
        const blob = new Blob([content], { type: mimeType });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }
    return (
        <>
            {STATE_KEYS.DELETE_ROLE == centralState && (
                <ConfirmDialog
                    title={`Delete ${selectedRole?.name} role`}
                    description={`Do you want to delete ${selectedRole?.name}?`}
                    confirmText={"Delete"}
                    cancelText="Cancel"
                    loading={actionIsLoading}
                    variant={"destructive"}
                    onOpenChange={() => {
                        if (centralState) {
                            setUserCentralState(null)
                        }
                        else {
                            setUserCentralState(STATE_KEYS.DELETE_ROLE)

                        }
                    }}
                    isOpen={centralState == STATE_KEYS.DELETE_ROLE}
                    onConfirm={async () => {

                        //console.log("i am running")
                        try {
                            await handleDeleteAction()
                            setUserCentralState(null)
                            // setIsOpen(false); // close after success
                        } catch (e) {

                        }
                    }}
                    buttonText={""}
                />
            )}
            <DataTable
                columns={columns}
                data={data?.data || []}
                isLoading={isLoading}
                paginationProps={{
                    total: data?.pagination?.totalCount ?? 0,
                    ...pagination,
                }}
                // onRowClick={(row) => router.push(`/user-management/roles/${row.id}`)}
                // onRowDoubleClick={(row) => router.push(`/user-management/roles/${row.id}`)}
                tableHeader={{
                    isSearchable: true,
                    isExportable: true,
                    isFilter: true,
                    search: pagination.globalSearch,
                    setSortBy: pagination.setSortBy,
                    sortDescending: pagination.sortDescending,
                    setSortDescending: pagination.setSortDescending,
                    sortBy: pagination.sortBy,
                    searchQuery(e) {
                        pagination.setGlobalSearch(e);
                    },
                    actionButton: (
                        <PermissionGuard
                            requiredPermissions={[

                            ]}
                        >
                            <div className="flex sm:flex-row flex-col  justify-end gap-4">

                                <RoleForm />
                                <Button variant={"secondary"}>
                                    <Link href="/user-management/roles/bulk-create">
                                        Bulk Upload
                                    </Link>
                                </Button>
                                <Button onClick={() => {
                                    downloadRolesAsCSV(data?.data ?? [])
                                }}>
                                    Download CSV
                                </Button>

                            </div>
                        </PermissionGuard>
                    ),
                    filterProps: {
                        title: "Roles",
                        filterData: getUserFilterData(),
                        onFilter: (e) =>
                            pagination.setFilterBy(e as Record<string, string>),
                    },
                }}
            />


            {/* 
            <ActionModalCompoenent
                title={`Are you sure want to ${selectedRole?.isDeactivated ? "Activate" : "Deactivate"
                    } ${selectedRole?.firstName} ${selectedRole?.lastName}`}
                detail={"This action is reversible"}
                modalState={actionDisclosure.isOpen}
                setModalState={actionDisclosure.onClose}
                takeAction={handleAction}
                isLoading={actionIsLoading}
            ></ActionModalCompoenent> */}

        </>
    )
}

export default RoleTable