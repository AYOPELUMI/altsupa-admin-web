"use client"
import React from 'react'
import { useUserHook, UseUserHookType } from '../users/hook'
import { useGetAllRolesApi } from '../roles/api/get-all-roles'
import { DataTable } from '@/components/datatable'
import { columns } from '../users/column'
import PermissionGuard from '@/components/permissions/permission-protected-components'
import { getUserFilterData } from '../roles/constants'
import { UserForm } from '../users/Form'
import { useRouter } from 'next/navigation'

const RoleUsers = ({ id }: { id: string }) => {
    const hook: UseUserHookType = useUserHook(id);
    const router = useRouter()
    const {
        roleUsers,
        roleUsersIsLoading,
        pagination,
    } = hook;
    return (

        <>


            <DataTable
                columns={columns}
                data={roleUsers?.data || []}
                isLoading={roleUsersIsLoading}
                paginationProps={{
                    total: roleUsers?.pagination?.totalCount ?? 0,
                    ...pagination,
                }}
                onRowClick={(id) => router.push(`/user-management/profile/${id.id}`)}
                tableHeader={{
                    isSearchable: true,
                    isExportable: true,
                    isFilter: true,
                    search: pagination.globalSearch,
                    searchQuery(e) {
                        pagination.setGlobalSearch(e);
                    },
                    actionButton: (
                        <PermissionGuard
                            requiredPermissions={[

                            ]}
                        >
                            <div className="flex sm:flex-row flex-col  justify-end gap-4">
                                <UserForm
                                />

                            </div>
                        </PermissionGuard>
                    ),
                    filterProps: {
                        title: "User",
                        filterData: getUserFilterData(),
                        onFilter: (e) =>
                            pagination.setFilterBy(e as Record<string, string>),
                    },
                }}
            />



            {/* <ActionModalCompoenent
                title={`Are you sure want to ${selected?.isDeactivated ? "Activate" : "Deactivate"
                    } ${selected?.firstName} ${selected?.lastName}`}
                detail={"This action is reversible"}
                modalState={actionDisclosure.isOpen}
                setModalState={actionDisclosure.onClose}
                takeAction={handleAction}
                isLoading={actionIsLoading}
            ></ActionModalCompoenent> */}

        </>
    )
}

export default RoleUsers