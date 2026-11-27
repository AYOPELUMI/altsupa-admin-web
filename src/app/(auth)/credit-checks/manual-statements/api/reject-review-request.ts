import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { ManualStatementRequest } from "./get-review-queue";

interface Response {
  data: ManualStatementRequest;
  message: string;
  statusCode: number;
  success: boolean;
}

export const useRejectManualStatementReviewApi = (): UseMutationResult<
  Response,
  Error,
  { requestId: number; reason: string; channelId?: string | number }
> => {
  const axiosInstance = useAxios();
  const queryClient = useQueryClient();

  return useMutation<Response, Error, { requestId: number; reason: string; channelId?: string | number }>({
    retry: false,
    mutationFn: async ({ requestId, reason, channelId }) => {
      const res = await axiosInstance.post(
        channelId
          ? API_KEYS.CREDIT_CHECK.CHANNEL_REJECT_MANUAL_STATEMENT_REVIEW(channelId, requestId)
          : API_KEYS.CREDIT_CHECK.REJECT_MANUAL_STATEMENT_REVIEW(requestId),
        {
          reason,
        }
      );
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MANUAL_STATEMENT_REVIEW_QUEUE] });
      if (variables.channelId) {
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.CHANNEL_MANUAL_STATEMENT_REVIEW_QUEUE, variables.channelId],
        });
      }
    },
  });
};
