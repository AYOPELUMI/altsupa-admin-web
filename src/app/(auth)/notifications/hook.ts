"use client";

import { useDataTable } from "@/components/datatable/useDataTable";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import z from "zod";
import { useNotificationContext } from "./context/notificationContext";
import { useGetNotificationApi } from "./api/get-notification";
import { useGetAllNotificationApi } from "./api/get-all-notification";

import { useGetUnreadNotificationApi } from "./api/get-unread-notification";
import { useGetUpdateReadNotificationApi } from "./api/update-notification";
import { useGetUpdateAllReadNotificationApi } from "./api/updat-all-read-notification";
import { useEffect } from "react";

interface ApiResponse {
  data: string;
  message: string;
  statusode: number;
  success: boolean;
}

export const useNotificationHook = () => {
  const {
    page,
    pageSize = 100,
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

  const router = useRouter();


  // === API HOOKS ===
  const allNotifications = useGetAllNotificationApi(pagination);

  const updateNotification = useGetUpdateReadNotificationApi();

  const updateAllReadNotification = useGetUpdateAllReadNotificationApi();

  // === HANDLERS ===

  const readNotification = async (id: number) => {
    try {

      await updateNotification
        .mutateAsync(id
        )

      toast.success("Notification marked as read");
      // Refresh data
      allNotifications.refetch();

    } catch (error) {

    }
  }


  const readAllNotification = async () => {
    try {

      await updateAllReadNotification.mutateAsync()

      toast.success("All notifications marked as read");
      // Refresh data
      allNotifications.refetch();

    } catch (error) {

    }
  }
  // === RETURN HOOK STATE ===
  return {
    data: allNotifications?.data,
    isLoading: allNotifications?.isLoading,
    pagination: {
      page,
      pageSize,
      setPage,
      setPageSize,
      globalSearch,
      setGlobalSearch,
      setFilterBy,
    },
    actionIsLoading: updateAllReadNotification.isPending || updateNotification.isPending,
    readNotification,
    readAllNotification
  };
};

export type UseNotificationHookType = ReturnType<typeof useNotificationHook>;
