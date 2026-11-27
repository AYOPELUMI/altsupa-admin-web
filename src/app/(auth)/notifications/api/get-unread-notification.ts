import { useQuery } from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { AppNotification } from "./get-all-notification";

interface ApiResponse {
  data: AppNotification[];
  message: string;
  statusode: number;
  success: boolean;
}

export const useGetUnreadNotificationApi = () => {
  const axiosInstance = useAxios();

  return useQuery<ApiResponse>({
    queryKey: [QUERY_KEYS.NOTIFICATIONS],
    queryFn: async () => {
      const res = await axiosInstance.get(
        `${API_KEYS.NOTIFICATION.NOTIFICATION}/me/unread`
      );
      return res.data;
    },
  });
};
