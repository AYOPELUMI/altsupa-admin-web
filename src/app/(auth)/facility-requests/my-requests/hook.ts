"use client";
import { useDataTable } from "@/components/datatable/useDataTable";
import { useGetMyRequestsApi } from "../api/get-my-requests";

export const useMyRequestsHook = () => {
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

    const payload = {
        page,
        pageSize,
        search: globalSearch,
        sortDescending: true,
        ...filterBy,
    };

    const data = useGetMyRequestsApi(payload);

    return {
        data: data?.data,
        isLoading: data?.isLoading,
        pagination: {
            page,
            pageSize,
            setPage,
            setPageSize,
            globalSearch,
            setGlobalSearch,
            setFilterBy,
        },
    };
};

export type UseMyRequestsHookType = ReturnType<typeof useMyRequestsHook>;
