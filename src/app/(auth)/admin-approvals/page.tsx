"use client"

import { DataTable } from "@/components/datatable";

import PermissionGuard from "@/components/permissions/permission-protected-components";

import { useRouter } from "next/navigation";
import { useGetPendingRepaymentSchedulesApi } from "../repayments/api/get-pending-repayment-schedules";
import { useDataTable } from "@/components/datatable/useDataTable";
import { columns } from "../repayments/column";


const RepaymentScheduleTable = ({ id }: { id?: string }) => {
    const router = useRouter();
    const {
        page,
        pageSize,
        globalSearch,
        filterBy,
        setGlobalSearch,
        setPage,
        setPageSize,
        setFilterBy,
    } = useDataTable();
    const pagination = {
        page,
        pageSize,
        paginate: true,
        search: globalSearch,
        ...filterBy,
        sortDescending: true,
    };
    const { data, isLoading } = useGetPendingRepaymentSchedulesApi(pagination);
    const datatablePagination = {
        page,
        pageSize,
        setPage,
        setPageSize,
        globalSearch,
        setGlobalSearch,
        setFilterBy,
    }


    return (
        <>
            <DataTable
                columns={columns}
                data={data?.data || []}
                isLoading={isLoading}
                paginationProps={{
                    total: data?.pagination?.totalCount ?? 0,
                    ...datatablePagination,
                }}
                onRowClick={(row) => router.push(`/repayments/${row.id}`)}
                onRowDoubleClick={(row) => router.push(`/repayments/${row.id}`)}
                tableHeader={{
                    isSearchable: true,
                    isExportable: true,
                    isFilter: true,
                    search: datatablePagination.globalSearch,
                    searchQuery(e) {
                        datatablePagination.setGlobalSearch(e);
                    },
                    actionButton: (
                        <PermissionGuard requiredPermissions={[]}>
                            <div className="flex sm:flex-row flex-col  justify-end gap-4"></div>
                        </PermissionGuard>
                    ),
                    // filterProps: {
                    //     title: "User",
                    //     filterData: getUserFilterData(),
                    //     onFilter: (e) =>
                    //         pagination.setFilterBy(e as Record<string, string>),
                    // },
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
    );
};

export default RepaymentScheduleTable;
