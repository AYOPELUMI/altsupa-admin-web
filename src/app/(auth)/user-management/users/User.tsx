
import React from 'react'
import { UserForm } from './Form'
import { useUserHook } from './hook'
import { columns } from './column'
import { DataTable } from '@/components/datatable'
import { useRouter } from "next/navigation"
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

import { getUserFilterData } from './constants'
import PermissionGuard from '@/components/permissions/permission-protected-components'
import { UserProvider, useUserContext } from './context/userContextProvider'
import { STATE_KEYS } from '@/constant/state_key'
import toast from 'react-hot-toast'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'

const User = () => {
    const hook = useUserHook();

    const {
        data,
        isLoading,
        pagination,
        handleActivateAction,
        handleDeactivateAction,
        handleReInviteUserAction,
        actionIsLoading
    } = hook
    const { centralState, setUserCentralState, setSelected, selected } = useUserContext()
    const router = useRouter();
    return (
        < >

            {STATE_KEYS.ACTIVAITON_USER == centralState && (
                <ConfirmDialog
                    title={selected?.isActive ? "De-activate User" : "Re-activate User"}
                    description={`Do you want to ${selected?.isActive ? "De-activate User" : "Re-activate User"} ${selected?.firstName} ${selected?.lastName}?`}
                    confirmText={selected?.isActive ? "Deactivate" : "Reactivate"}
                    cancelText="Cancel"
                    loading={actionIsLoading}
                    onOpenChange={() => {
                        if (centralState) {
                            setUserCentralState(null)
                        }
                        else {
                            setUserCentralState(STATE_KEYS.ACTIVAITON_USER)

                        }
                    }}
                    isOpen={centralState == STATE_KEYS.ACTIVAITON_USER}
                    onConfirm={async () => {

                        //console.log("i am running")
                        try {
                            selected?.isActive
                                ? await handleDeactivateAction(selected?.id?.toString() ?? "")
                                : await handleActivateAction(selected?.id?.toString() ?? "")

                            // setIsOpen(false); // close after success
                        } catch (e) {

                        }
                    }}
                    buttonText={selected?.isActive ? "De-activate User" : "Re-activate User"}
                />
            )}
            {STATE_KEYS.RE_INVITE_USER == centralState && (
                <ConfirmDialog
                    title={"Re-invite"}
                    description={`Do you want to re-invite user ${selected?.firstName} ${selected?.lastName} ?`}
                    confirmText={"Re-invite"}
                    cancelText="Cancel"
                    loading={actionIsLoading}
                    onOpenChange={() => {
                        if (centralState) {
                            setUserCentralState(null)
                        }
                        else {
                            setUserCentralState(STATE_KEYS.RE_INVITE_USER)

                        }
                    }}
                    isOpen={centralState == STATE_KEYS.RE_INVITE_USER}
                    onConfirm={async () => {

                        //console.log("i am running")
                        try {
                            await handleReInviteUserAction()

                            // setIsOpen(false); // close after success
                        } catch (e) {

                        }
                    }}
                    buttonText={""}
                />
            )}
            {/* <ModalComponent onOpen={() => {
                if (centralState) {
                    setUserCentralState(null)
                }
                else {
                    setUserCentralState(STATE_KEYS.RESET_PASSWORD)

                }
            }} isOpen={centralState == STATE_KEYS.RESET_PASSWORD} title={'Reset Password'} buttonText={'Reset Password'}>

                <ResetPassword
                    id={selected?.id?.toString() ?? ""}
                />
            </ModalComponent> */}

            <DataTable
                columns={columns}
                data={data?.data || []}

                isLoading={isLoading}
                paginationProps={{
                    total: data?.pagination?.totalCount ?? 0,
                    ...pagination,
                }}
                onRowClick={(id) => router.push(`/user-management/profile/${id.id}`)}
                tableHeader={{
                    isSearchable: true,
                    isExportable: true,
                    isFilter: true,
                    isSortBy: true,
                    search: pagination.globalSearch,
                    searchQuery(e) {
                        pagination.setGlobalSearch(e);
                    },
                    sortBy: pagination.sortBy,
                    setSortBy(e) {
                        pagination.setSortBy(e)
                    },
                    sortDescending: pagination.sortDescending,
                    setSortDescending(e) {
                        pagination.setSortDescending(e)

                    },
                    actionButton: (
                        <PermissionGuard
                            requiredPermissions={[

                            ]}
                        >
                            <div className="flex sm:flex-row flex-col  justify-end gap-4">
                                <Button asChild variant="outline">
                                    <Link href="/user-management/users/bulk-create">
                                        <Plus size={16} /> Bulk Upload
                                    </Link>
                                </Button>


                                <UserForm
                                    key={"form"}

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

export default User