"use client";
import { useDataTable } from "@/components/datatable/useDataTable";
import { useGetAllRepaymentSchedulesApi } from "./api/get-all-repayment-schedules";


export const useRepaymentScheduleHook = (id?: string) => {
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
        ...filterBy,
        sortDescending: true,
    };
    const data = useGetAllRepaymentSchedulesApi(pagination)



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

export type UseRepaymentScheduleHookType = ReturnType<typeof useRepaymentScheduleHook>;
