import { useQuery, UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

export interface ManualStatementRequest {
  id: number;
  userId: number;
  user?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
  statementKey: string;
  fileName: string;
  processingStatus: "MANUAL_REVIEW_PENDING" | "PROCESSING" | "FAILED" | string;
  provider: string;
  statementFilePath: string | null;
  statementPassword?: string | null;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
  failureReason: string | null;
  errorClass: string | null;
  completedAt: string | null;
}

interface Response {
  data: ManualStatementRequest[];
}

export const useGetManualStatementReviewQueueApi = (
  channelId?: string | number,
  options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
  const axiosInstance = useAxios();

  return useQuery<Response, Error>({
    queryKey: channelId
      ? [QUERY_KEYS.CHANNEL_MANUAL_STATEMENT_REVIEW_QUEUE, channelId]
      : [QUERY_KEYS.MANUAL_STATEMENT_REVIEW_QUEUE],
    queryFn: async () => {
      const response = await axiosInstance.get(
        channelId
          ? API_KEYS.CREDIT_CHECK.CHANNEL_MANUAL_STATEMENT_REVIEW_QUEUE(channelId)
          : API_KEYS.CREDIT_CHECK.MANUAL_STATEMENT_REVIEW_QUEUE
      );
      return response.data;
    },
    ...options,
  });
};
