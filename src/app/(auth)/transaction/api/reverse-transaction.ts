import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

type Response = TransactionInterface;

type payload = { id: number; reason: string };

export interface TransactionInterface {
  id: number;
  description?: string;
  paymentId: number;
  userId: number;
  paymentReference: string;
  category: string;
  currency: string;
  status: string;
  trxReference: string;
  amount: number;

  purpose: string;
  paymentProvider: string;
  paymentMethod: string;
  metadata?: {
    [key: string]: string | number
  }
  failureReason: string;
  createdAt: "2025-11-19T11:16:43.807Z";
  updatedAt: "2025-11-19T11:16:43.807Z";
  completedAt: "2025-11-19T11:16:43.807Z";
  failedAt: "2025-11-19T11:16:43.807Z";
}

export const useReverseTransactionApi = (): UseMutationResult<
  Response,
  Error,
  payload
> => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, payload>({
    retry: false,
    mutationFn: async (payload: payload) => {
      const res = await axiosInstance.post(
        `${API_KEYS.TRANSACTION.TRANSACTION}/${payload.id}/reverse`
      );
      return res.data;
    },
  });
};
