import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
export interface BulkAccountPayload {
    firstName: string;
    lastName: string;
    email: string;
    dateOfBirth: string;
    phone: {
        countryCode: string;
        number: string;
    };
    gender: string;
    maritalStatus: string;
    onboardingSource: string;
    bvn: string;
    isClean: boolean;
    creditScore: number;
    eligibleAmount: number;
    accountNumber: string;
    creditLimitExpiresAt?: string;
    creditLimitReason?: string;
    creditLimitReference?: string;
}

export interface BulkAccountResponse {
    message: string;
    statusCode: number;
    success: boolean;
    data: {
        successCount: number;
        failureCount: number;
        successfulAccounts: {
            userId: number;
            email: string;
            bankCreditLimitAssignmentId: number | null;
            bankCreditLimitAssignmentStatus: "PENDING" | null;
            creditStatusId: number | null;
            creditCheckId: number | null;
            creditLimitSource: "BANK_ASSIGNED" | null;
            creditLimitExpiresAt: string | null;
            channelLimits: unknown[];
        }[];
        errors: {
            index: number;
            email: string;
            error: string;
        }[];
    };
}

export const useCreateBulkAccountsApi = (): UseMutationResult<BulkAccountResponse, Error, BulkAccountPayload[]> => {
    const axiosInstance = useAxios(); // ✅ hook inside custom hook

    return useMutation<BulkAccountResponse, Error, BulkAccountPayload[]>({
        retry: false,
        mutationFn: async (payload: BulkAccountPayload[]) => {
            const res = await axiosInstance.post(`${API_KEYS.BULK_OPERATIONS.ACCOUNTS}/`, payload);
            return res.data;
        },
    });
};
