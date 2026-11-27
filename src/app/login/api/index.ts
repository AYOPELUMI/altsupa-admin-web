import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { UserProfile } from "@/store/auth";
import { useMutation, UseMutationResult } from "@tanstack/react-query";

interface Response {
  data: {
    accessToken: string;
    refreshToken: string;
    user: UserProfile
  };
  error: {
    error: string;
    message?: string;
    success: boolean;
  };
  message: string;
  status: number;
  statusCode: number;
  statusText: string;
}

type Payload = {
  email: string;
  password: string;
};

export const useLoginMutation = (): UseMutationResult<Response, Error, Payload> => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, Payload>({
    retry: false,
    mutationFn: async (payload: Payload) => {
      const res = await axiosInstance.post(API_KEYS.AUTH.LOGIN, payload);
      return res.data;
    },
  });
};
