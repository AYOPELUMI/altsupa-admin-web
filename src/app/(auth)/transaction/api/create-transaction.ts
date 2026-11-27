import { TransactionInterface } from "./reverse-transaction";
import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

type Response = TransactionInterface;

type payload = TransactionInterface;

export const useCreateTransactionApi = (): UseMutationResult<
  Response,
  Error,
  payload
> => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, payload>({
    retry: false,
    mutationFn: async (payload: payload) => {
      const res = await axiosInstance.post(`API_KEYS.TRANSACTION.TRANSACTION`);
      return res.data;
    },
  });
};
