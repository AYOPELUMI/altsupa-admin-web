import { useMutation, useQuery } from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { QUERY_KEYS } from "@/constant/api-query-key";

interface Notification {
  id: string;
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
  data: string;
  message: string;
  statusode: number;
  success: boolean;
}

export const useGetUpdateAllReadNotificationApi = () => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error>({
    retry: false,
    mutationFn: async () => {
      const res = await axiosInstance.patch(
        `${API_KEYS.NOTIFICATION.NOTIFICATION}/me/read-all`
      );
      return res.data;
    },
  });
};
