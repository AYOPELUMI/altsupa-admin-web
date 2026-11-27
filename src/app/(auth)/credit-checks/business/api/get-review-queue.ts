import { useQuery, UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

export interface BusinessCreditCheckReview {
  id: number;
  statementProcessingRequestId: number;
  userId: number;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  channelId: number | null;
  statementKey: string;
  fileName: string;
  processingStatus: string;
  provider: string;
  creditCheckType: "BUSINESS";
  statementPassword: string | null;
  businessDocuments: Array<{
    index: number;
    fileName: string;
  }>;
  failureReason: string | null;
  errorClass: string | null;
  submittedAt: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Response {
  data: BusinessCreditCheckReview[];
}

export const useGetBusinessCreditCheckReviewQueueApi = (
  options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
  const axiosInstance = useAxios();

  return useQuery<Response, Error>({
    queryKey: [QUERY_KEYS.BUSINESS_CREDIT_CHECK_REVIEW_QUEUE],
    queryFn: async () => {
      const response = await axiosInstance.get(
        API_KEYS.CREDIT_CHECK.BUSINESS_REVIEW_QUEUE
      );
      return response.data;
    },
    ...options,
  });
};
