import {
  useQuery,
  UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { buildUrlQueryParams } from "@/utils/url-func";

export interface AppNotification {
  id: number;
  content: string;
  message?: string;
  type?: string;
  priority?: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
  sender?: string;
}

interface ApiResponse {
  data: AppNotification[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasPrevious: boolean;
    hasNext: boolean;
  };
  message: string;
  statusode: number;
  success: boolean;
}
interface Payload {
  pageSize: number;
  isRead?: boolean;
  page: number;
  sortDescending: boolean;
  [key: string]: string | number | boolean | undefined;

}

export const useGetAllNotificationApi = (
  payload: Payload,
  options?: Omit<UseQueryOptions<ApiResponse, Error>, "queryKey" | "queryFn">
): UseQueryResult<ApiResponse, Error> => {
  const axiosInstance = useAxios();

  return useQuery<ApiResponse, Error>({
    queryKey: [QUERY_KEYS.NOTIFICATIONS],
    queryFn: async () => {
      const res = await axiosInstance.get(
        buildUrlQueryParams(`${API_KEYS.NOTIFICATION.NOTIFICATION}/me`, {
          ...payload,
        })
      );
      return res.data.data;
    },
    ...options,
  });
};
