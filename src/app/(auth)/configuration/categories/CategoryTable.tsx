import React from 'react'
import { columns } from './column';
import { DataTable } from '@/components/datatable';
import PermissionGuard from '@/components/permissions/permission-protected-components';
import { getUserFilterData } from './constants';
import { useCategoryHook } from './hook';
import { useCategoryContext } from './context/CategoryContextProvider';
import { STATE_KEYS } from '@/constant/state_key';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useRouter } from 'next/navigation';
import { useGetAllChannelsApi } from '../../channels/api/get-all-channels';

const CategoryTable = () => {
    const router = useRouter();
    const { data, isLoading, pagination, handleToggleStatusAction, actionIsLoading, handleDeleteAction } = useCategoryHook()
    const { centralState, setCategoryCentralState, selected } = useCategoryContext()
    const { data: channelsData } = useGetAllChannelsApi({ paginate: false });
    const channelOptions = (channelsData?.data ?? []).map((channel) => ({
        value: channel.id,
        label: channel.name,
    }));
    return (
        <>
            {STATE_KEYS.TOGGLE_CHANNEL_STATUS == centralState && (
                <ConfirmDialog
                    title={`${selected?.status == "ACTIVE" ? "de-activate" : "re-activate"} Category`}
                    description={`Do you want to ${selected?.status == "ACTIVE" ? "de-activate" : "re-activate"} ${selected?.categoryName}?`}
                    confirmText={`${selected?.status == "ACTIVE" ? "De-activate" : "Re-activate"} Category`}
                    cancelText="Cancel"
                    loading={actionIsLoading}
                    onOpenChange={() => {
                        if (centralState) {
                            setCategoryCentralState(null);
                        } else {
                            setCategoryCentralState(STATE_KEYS.TOGGLE_CHANNEL_STATUS);
                        }
                    }}
                    isOpen={centralState == STATE_KEYS.TOGGLE_CHANNEL_STATUS}
                    onConfirm={async () => {
                        //console.log("i am running")
                        try {
                            await handleToggleStatusAction();

                            // setIsOpen(false); // close after success
                        } catch (e) { }
                    }}
                    buttonText={"Toogle"}
                />
            )}


            {STATE_KEYS.DELETE_PRODUCT == centralState && (
                <ConfirmDialog
                    title={"Delete category"}
                    description={`Do you want to delete category ${selected?.categoryName}?`}
                    confirmText={"Delete"}
                    cancelText="Cancel"
                    loading={actionIsLoading}
                    onOpenChange={() => {
                        if (centralState) {
                            setCategoryCentralState(null);
                        } else {
                            setCategoryCentralState(STATE_KEYS.DELETE_PRODUCT);
                        }
                    }}
                    isOpen={centralState == STATE_KEYS.DELETE_PRODUCT}
                    onConfirm={async () => {
                        //console.log("i am running")
                        try {
                            await handleDeleteAction();

                            // setIsOpen(false); // close after success
                        } catch (e) { }
                    }}
                    buttonText={"Delete Product"}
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
                // onRowClick={(row) => router.push(`/configuration/categories/${row.id}`)}
                // onRowDoubleClick={(row) => router.push(`/configuration/categories/${row.id}`)}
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
                            </div>
                        </PermissionGuard>
                    ),
                    filterProps: {
                        title: "Category",
                        filterData: getUserFilterData({channels:channelOptions ?? []}),
                        onFilter: (e) =>
            pagination.setFilterBy(e as Record<string, string>),
                    },
                }}
            /></>
    )
}

export default CategoryTable