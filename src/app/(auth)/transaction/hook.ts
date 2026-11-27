"use client"


import { useQuery, useMutation } from "@tanstack/react-query";
import { useDataTable } from "@/components/datatable/useDataTable";
import { useGetAllTransactionApi } from "./api/get-all-transaction";
import { useGetTransactionAnalyticsApi } from "./api/get-transaction-analytics";
import { useGetUserTransactionApi } from "./api/get-user-transaction";
import { useGetUserTransactionSummaryApi } from "./api/get-user-transaction-summary";
import { useCreateTransactionApi } from "./api/create-transaction";
import { useGetATransactionApi } from "./api/get-transaction";
import { useGetTransactionsReferenceApi } from "./api/get-transactions-reference";
import { useGetUserTransactionHistoryApi } from "./api/get-user-transaction-history";
import { useGetUserTransactionBalanceApi } from "./api/get-user-transaction-balance";
import { useUpdateTransactionApi } from "./api/update-a-transaction";
import { useUpdateTransactionStatusApi } from "./api/update-transaction-status";
import { useCreateBulkTransactionApi } from "./api/create-bulk-transaction";
import { useReverseTransactionApi } from "./api/reverse-transaction";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

export const useTransactionHook = (id?: string) => {
  const [selected, setCentralState] = useState<{ id?: string | number } | null>(
    null
  );

  const {
    page,
    pageSize,
    globalSearch,
    filterBy,
    setGlobalSearch,
    setPage,
    setPageSize,
    setFilterBy,
    sortBy,
    setSortDescending,
    sortDescending,
    setSortBy
  } = useDataTable();

  const pagination = {
    page,
    pageSize,
    paginate: true,
    search: globalSearch,
    ...filterBy,
    sortDescending,
    sortBy
  };

  const router = useRouter();

  const transactions = useGetAllTransactionApi(pagination);
  const createTransaction = useCreateTransactionApi();
  const updateTransaction = useUpdateTransactionApi();
  const reverseTransaction = useReverseTransactionApi();
  const updateStatus = useUpdateTransactionStatusApi();
  const bulkCreate = useCreateBulkTransactionApi();

  const onSubmit = async (value: any) => {
    try {
      const isEdit = !!selected?.id;
      const mutation = isEdit ? updateTransaction : createTransaction;

      const response = await mutation.mutateAsync({
        id: selected?.id ? Number(selected.id) : 0,
        ...value,
      });

      toast.success(`Transaction ${isEdit ? "updated" : "created"}!`);

      transactions.refetch();
      setCentralState(null);
      router.push("/transactions");
    } catch (error: any) {
      const errMsg =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";

      toast.error(errMsg);
    }
  };

  const handleReverseTransaction = async () => {
    try {
      const id = selected?.id?.toString() ?? "";
      await reverseTransaction.mutateAsync({
        id: Number(id),
        reason: "Reversed via admin panel",
      });

      toast.success("Transaction reversed!");
      transactions.refetch();
      setCentralState(null);
    } catch (error: any) {
      const errMsg =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      toast.error(errMsg);
    }
  };

  const handleUpdateStatus = async (status: "PENDING") => {
    try {
      const id = selected?.id?.toString() ?? "";

      // await updateStatus.mutateAsync({
      //   id: Number(id),
      //   status,
      //   paymentId: 0,
      //   type: "INTERNAL",
      //   category: "INFLOW",
      //   currency: "",
      //   trxReference: "",
      //   amount: 0,
      //   fee: 0,
      //   netAmount: 0,
      //   failureReason: "",
      //   createdAt: "2025-11-19T11:16:43.807Z",
      //   updatedAt: "2025-11-19T11:16:43.807Z",
      //   completedAt: "2025-11-19T11:16:43.807Z",
      //   failedAt: "2025-11-19T11:16:43.807Z",
      // });

      toast.success("Status updated!");
      transactions.refetch();
      setCentralState(null);
    } catch (error: any) {
      const errMsg =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      toast.error(errMsg);
    }
  };

  const handleBulkCreate = async (items: any[]) => {
    try {
      // await bulkCreate.mutateAsync(items);

      toast.success("Bulk transactions created!");
      transactions.refetch();
    } catch (error: any) {
      const errMsg =
        error?.response?.data?.message ||
        error.message ||
        "Something went wrong";
      toast.error(errMsg);
    }
  };

  return {
    data: transactions.data,
    isLoading: transactions.isLoading,

    actionIsLoading:
      createTransaction.isPending ||
      updateTransaction.isPending ||
      reverseTransaction.isPending ||
      updateStatus.isPending ||
      bulkCreate.isPending,

    pagination: {
      page,
      pageSize,
      setPage,
      setPageSize,
      globalSearch,
      setGlobalSearch,
      setFilterBy,
      sortBy,
      sortDescending,
      setSortBy,
      setSortDescending
    },

    onSubmit,
    handleReverseTransaction,
    handleUpdateStatus,
    handleBulkCreate,
  };
};

export type UseTransactionHookType = ReturnType<typeof useTransactionHook>;
