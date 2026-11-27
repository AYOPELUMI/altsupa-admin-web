

import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";


interface Response {
    data: Array<RepaymnetSchedule>;
    pagination: {
        page: number;
        pageSize: number;
        paginate: boolean;
        totalCount: number;
        totalPages: number;
    };
}

export interface Payload {
    page?: number;
    pageSize?: number;
    sortBy?: string,
    sortDescending?: boolean,
    search?: string,
    "filters[loanApplicationId]"?: string | number;
    "filters[paymentId]"?: string | number;
    "filters[isArchived]"?: string | boolean;
    "filters[isPaid]"?: string | boolean;
    "filters[channelId]"?: string | number;
    "filters[scheduleFrom]"?: string;
    "filters[scheduleTo]"?: string;
    [key: string]: string | number | boolean | undefined;
}

export interface RepaymnetSchedule {
    id: number,
    loanApplicationId: number,
    paymentId: number,
    amount: number,
    scheduleDate: Date,
    isArchived: true,
    archivedAt: Date,
    createdAt: Date,
    updatedAt: Date,
    loanApplication: {
        id: number,
        applicationNumber: string,
        purchaseAmount: number,
        equityContributionAmount: number,
        requestedAmount: number,
        approvedAmount: number,
        status: string
    },
    payment?: {
        id: number,
        userId: number,
        paymentReference?: string,
        amount?: number,
        currency?: string,
        status?: string,
        category?: string,
        paymentProvider?: string,
        paymentMethod?: string,
        purpose?: string,
        metadata?: {
            [key: string]: string | number | boolean | undefined;
        },
        failureReason?: string,
        createdAt?: Date,
        updatedAt?: Date,
        completedAt?: Date,
        failedAt?: Date
    }
    isPaid: boolean,
    isManualPaid: boolean,
    markedPaidBy: number | string,
    manualPaidAt?: Date
    paymentApprovalStatus?: string,
    proofOfPaymentUrl?: string,
    approvalNote?: string,
    approvedById?: number | string,
    approvedAt?: Date,
    declinedById?: number | string,
    declinedAt?: Date
}

export const useGetAllRepaymentSchedulesApi = (
    payload: Payload,
    options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
    const axiosInstance = useAxios(); // 

    return useQuery<Response, Error>({
        queryKey: [QUERY_KEYS.ALL_REPAYMENT_SCHEDULES, payload],
        queryFn: async () => {
            const apiUrl = buildUrlQueryParams(`${API_KEYS.REPAYMENT_SCHEDULE.ALL_SCHEDULES}`, payload);
            const response = await axiosInstance.get(apiUrl);
            return response.data.data;
        },
        ...options,
    });
};
