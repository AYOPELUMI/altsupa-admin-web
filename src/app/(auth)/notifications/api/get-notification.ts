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
  data: AppNotification;

  message: string;
  statusode: number;
  success: boolean;
}
type Payload = string

export const useGetNotificationApi = (
  payload: Payload,
  options?: Omit<UseQueryOptions<ApiResponse, Error>, "queryKey" | "queryFn">
): UseQueryResult<ApiResponse, Error> => {
  const axiosInstance = useAxios();

  return useQuery<ApiResponse, Error>({
    queryKey: [QUERY_KEYS.NOTIFICATIONS],
    queryFn: async () => {
      const res = await axiosInstance.get(
        `${API_KEYS.NOTIFICATION.NOTIFICATION}/${payload}`
      );
      return res.data.data;
    },
    ...options,
  });
};
