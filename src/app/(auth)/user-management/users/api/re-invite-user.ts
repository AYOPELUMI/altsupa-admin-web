import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { userSchema } from "./schema";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

interface Response {
  data: {
    [key: string]: string | number | boolean;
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

type payload = string;

export const useReinviteUserApi = (): UseMutationResult<
  Response,
  Error,
  payload
> => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, payload>({
    retry: false,
    mutationFn: async (userId: string) => {
      const res = await axiosInstance.post(
        `${API_KEYS.USER.ALLUSER}/${userId}/reinvite`
      );

      return res.data;
    },
  });
};
