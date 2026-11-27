import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { TransactionInterface } from "./reverse-transaction";

interface Response {
  data: TransactionInterface;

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

type payload = { id: string; formData: FormData };

export const useCreateBulkTransactionApi = (): UseMutationResult<
  Response,
  Error,
  payload
> => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, payload>({
    retry: false,
    mutationFn: async (payload: payload) => {
      const { id } = payload;
      const apiUrl = `${API_KEYS.TRANSACTION.TRANSACTION}/${id}`;
      const res = await axiosInstance.post(`${apiUrl}/bulk`, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return res.data;
    },
  });
};
