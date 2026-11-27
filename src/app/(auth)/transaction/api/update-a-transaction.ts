
import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { TransactionInterface } from "./reverse-transaction";

type Response = TransactionInterface

type payload = TransactionInterface;

export const useUpdateTransactionApi = (): UseMutationResult<
  Response,
  Error,
  payload
> => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, payload>({
    retry: false,
    mutationFn: async (payload: payload) => {
      const res = await axiosInstance.put(
        `${API_KEYS.TRANSACTION.TRANSACTION}/${payload.id}`,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return res.data;
    },
  });
};
