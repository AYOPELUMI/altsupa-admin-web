"use client"


import React from 'react'
import { useChannelHook, } from './hook'
import { columns } from './column'
import { DataTable } from '@/components/datatable'

import { getUserFilterData } from './constants'
import PermissionGuard from '@/components/permissions/permission-protected-components'
import { useChannelContext } from './context/channelContextProvider'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { STATE_KEYS } from '@/constant/state_key'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'

const ChannelTable = () => {
    const router = useRouter();
    const hook = useChannelHook();

    const {
        data,
        isLoading,
        pagination, 
        actionIsLoading,
        handleToggleFeatureAction,
        handleToggleStatusAction
    } = hook
    const { centralState, setChannelCentralState, setSelected, selected } = useChannelContext()
    return (
        < >
            {STATE_KEYS.TOGGLE_CHANNEL_FEATURE == centralState && (
                <ConfirmDialog
                    title={selected?.featureFlag ? "De-activate Feature" : "Re-activate Feature"}
                    description={`Do you want to ${selected?.featureFlag ? "De-activate " : "Re-activate "} feature?`}
                    confirmText={selected?.featureFlag ? "Deactivate" : "Reactivate"}
                    cancelText="Cancel"
                    loading={actionIsLoading}
                    onOpenChange={() => {
                        if (centralState) {
                            setChannelCentralState(null)
                        }
                        else {
                            setChannelCentralState(STATE_KEYS.TOGGLE_CHANNEL_FEATURE)

                        }
                    }}
                    isOpen={centralState == STATE_KEYS.TOGGLE_CHANNEL_FEATURE}
                    onConfirm={async () => {

                        //console.log("i am running")
                        try {
                            await handleToggleFeatureAction({ id: selected?.id?.toString() ?? "", iaFeatured: !selected?.featureFlag });

                            // setIsOpen(false); // close after success
                        } catch (e) {

                        }
                    }}
                    buttonText={selected?.featureFlag ? "De-activate Feature" : "Re-activate Feature"}
                />
            )}
            {STATE_KEYS.TOGGLE_CHANNEL_STATUS == centralState && (
                <ConfirmDialog
                    title={`${selected?.status.toLocaleLowerCase() == "active" ? "De-activate " : "Re-activate "} Channel`}
                    description={`Do you want to ${selected?.status.toLocaleLowerCase() == "active" ? "De-activate " : "Re-activate "} channel ?`}
                    confirmText={`${selected?.status.toLocaleLowerCase() == "active" ? "De-activate " : "Re-activate "}`}
                    cancelText="Cancel"
                    loading={actionIsLoading}
                    onOpenChange={() => {
                        if (centralState) {
                            setChannelCentralState(null)
                        }
                        else {
                            setChannelCentralState(STATE_KEYS.TOGGLE_CHANNEL_STATUS)

                        }
                    }}
                    isOpen={centralState == STATE_KEYS.TOGGLE_CHANNEL_STATUS}
                    onConfirm={async () => {

                        //console.log("i am running")
                        try {
                            await handleToggleStatusAction(selected?.id?.toString() ?? "")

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
                onRowClick={(row) => router.push(`/channels/${row.id}`)}
                onRowDoubleClick={(row) => router.push(`/channels/edit/${row.id}`)}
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
                                "create_channels:create"
                            ]}
                        >
                            <div className="flex sm:flex-row flex-col justify-end gap-4">
                                <Button asChild>
                                    <Link href="/channels/create">
                                        <Plus size={16} />
                                        Add Channel
                                    </Link>
                                </Button>
                            </div>
                        </PermissionGuard>
                    ),
                    filterProps: {
                        title: "Channel",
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

export default ChannelTable