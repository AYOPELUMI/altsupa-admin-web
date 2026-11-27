"use client";
import { useDataTable } from "@/components/datatable/useDataTable";
import { useGetAllAuditLogsApi } from "./api/get-all-audit-logs";


export const useAuditLogsHook = (id?: string) => {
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
    console.log({ id })
    const pagination = {
        page,
        pageSize,
        paginate: true,
        search: globalSearch,
        ...(id ? { name: id } : { name: "all" }),
        ...filterBy,
        sortDescending: true,
    };
    const data = useGetAllAuditLogsApi(pagination, { refetchOnMount: true, refetchOnWindowFocus: true })



    return {
        data: data?.data,
        isLoading: data?.isLoading,
        // roleUsers: roleUsers?.data,
        // // roleUsersIsLoading: roleUsers.isLoading,
        // actionIsLoading:
        //     updateTagCategory.isPending ||
        //     createTagCategory.isPending ||
        //     deleteTagCategory.isPending ||
        //     restoreTagCategory.isPending ||
        //     createTag.isPending,
        pagination: {
            page,
            pageSize,
            setPage,
            setPageSize,
            globalSearch,
            setGlobalSearch,
            setFilterBy,
        },
        // handleDeleteAction,
        // handleToggleProductFeature,
        // onSubmit,
        // handleRetrieveAction
    };
};

export type UseAuditLogsHookType = ReturnType<typeof useAuditLogsHook>;
