import {
    useMutation,
    useQuery,
    useQueryClient,
    UseQueryOptions,
    type UseMutationResult,
    type UseQueryResult,
} from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { useAxios } from "@/hooks/useAxios";

export interface ChannelEligibility {
    id: number;
    creditCheckId: number;
    userId: number;
    statementProcessingRequestId: number | null;
    channelId: number;
    channelName: string;
    productId: number | null;
    productName: string | null;
    creditPolicyConfigurationId: number | null;
    eligibleAmount: number;
    rawEligibleAmount: number;
    channelMinimumAmount: number;
    channelMaximumAmount: number;
    isEligible: boolean;
    reason: string | null;
    calculatedAt: string;
    calculationData: Record<string, unknown>;
}

interface Response {
    message: string;
    statusCode: number;
    success: boolean;
    data: ChannelEligibility[];
}

export const channelEligibilitiesQueryKey = (creditCheckId: number | null) => [
    QUERY_KEYS.CREDIT_CHECK,
    "channel-eligibilities",
    creditCheckId,
];

export const useGetChannelEligibilitiesApi = (
    creditCheckId: number | null,
    options?: Omit<UseQueryOptions<ChannelEligibility[], Error>, "queryKey" | "queryFn">
): UseQueryResult<ChannelEligibility[], Error> => {
    const axiosInstance = useAxios();

    return useQuery<ChannelEligibility[], Error>({
        queryKey: channelEligibilitiesQueryKey(creditCheckId),
        queryFn: async () => {
            if (creditCheckId === null) {
                throw new Error("Credit check ID is required");
            }

            const response = await axiosInstance.get<Response>(
                API_KEYS.CREDIT_CHECK.CHANNEL_ELIGIBILITIES(creditCheckId),
                { skipErrorToast: true }
            );
            return response.data.data;
        },
        enabled: creditCheckId !== null,
        retry: false,
        ...options,
    });
};

export const useRecalculateChannelEligibilitiesApi = (): UseMutationResult<
    ChannelEligibility[],
    Error,
    { creditCheckId: number }
> => {
    const axiosInstance = useAxios();
    const queryClient = useQueryClient();

    return useMutation<ChannelEligibility[], Error, { creditCheckId: number }>({
        retry: false,
        mutationFn: async ({ creditCheckId }) => {
            const response = await axiosInstance.post<Response>(
                API_KEYS.CREDIT_CHECK.RECALCULATE_CHANNEL_ELIGIBILITIES(creditCheckId),
                undefined,
                { skipErrorToast: true }
            );
            return response.data.data;
        },
        onSuccess: (data, variables) => {
            queryClient.setQueryData(
                channelEligibilitiesQueryKey(variables.creditCheckId),
                data
            );
        },
    });
};
