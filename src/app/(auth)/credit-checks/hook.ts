"use client";
import { useDataTable } from "@/components/datatable/useDataTable";
import { toast } from "react-hot-toast";
import z from "zod";
import { useParams, useRouter } from "next/navigation";
import { useGetAllCreditChecksApi } from "./api/gett-all-credit-checks";


export const useCreditCheckHook = () => {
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
        sortBy: "createdAt",
        sortDescending: true,
    };
    const data = useGetAllCreditChecksApi(pagination)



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

export type UseTCreditCheckHookType = ReturnType<typeof useCreditCheckHook>;
