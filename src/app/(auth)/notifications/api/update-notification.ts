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
  statusCode: number;
  success: boolean;
}

type Payload = number;

export const useGetUpdateReadNotificationApi = () => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, Payload>({
    retry: false,
    mutationFn: async (payload: Payload) => {
      const res = await axiosInstance.get(
        `${API_KEYS.NOTIFICATION.NOTIFICATION}/${payload}`
      );
      return res.data;
    },
  });
};
