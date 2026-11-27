import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { BusinessCreditCheckReview } from "./get-review-queue";

interface Response {
  data: BusinessCreditCheckReview;
  message: string;
  statusCode: number;
  success: boolean;
}

const useInvalidateBusinessReviewQueue = () => {
  const queryClient = useQueryClient();

  return () =>
    queryClient.invalidateQueries({
      queryKey: [QUERY_KEYS.BUSINESS_CREDIT_CHECK_REVIEW_QUEUE],
    });
};

export const useApproveBusinessCreditCheckApi = (): UseMutationResult<
  Response,
  Error,
  { requestId: number }
> => {
  const axiosInstance = useAxios();
  const invalidateQueue = useInvalidateBusinessReviewQueue();

  return useMutation<Response, Error, { requestId: number }>({
    retry: false,
    mutationFn: async ({ requestId }) => {
      const response = await axiosInstance.post(
        API_KEYS.CREDIT_CHECK.APPROVE_BUSINESS_REVIEW(requestId)
      );
      return response.data;
    },
    onSuccess: invalidateQueue,
  });
};

export const useRejectBusinessCreditCheckApi = (): UseMutationResult<
  Response,
  Error,
  { requestId: number; reason: string }
> => {
  const axiosInstance = useAxios();
  const invalidateQueue = useInvalidateBusinessReviewQueue();

  return useMutation<Response, Error, { requestId: number; reason: string }>({
    retry: false,
    mutationFn: async ({ requestId, reason }) => {
      const response = await axiosInstance.post(
        API_KEYS.CREDIT_CHECK.REJECT_BUSINESS_REVIEW(requestId),
        { reason }
      );
      return response.data;
    },
    onSuccess: invalidateQueue,
  });
};
