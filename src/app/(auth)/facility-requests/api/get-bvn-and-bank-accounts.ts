import {
    useQuery,
    type UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { useAxios } from "@/hooks/useAxios";

export interface UserBankAccount {
    id: number;
    accountNumber: string;
    bankName: string;
    accountName: string;
    isAltBankCustomer: boolean;
    isPrimaryAccount: boolean;
    isVerified: boolean;
    createdAt: string;
}

export interface UserBvnAndBankAccounts {
    userId: number;
    bvn: string | null;
    bankAccounts: UserBankAccount[];
}

export const useGetBvnAndBankAccountsApi = (
    userId: string | number,
    options?: Omit<UseQueryOptions<UserBvnAndBankAccounts, Error>, "queryKey" | "queryFn">
): UseQueryResult<UserBvnAndBankAccounts, Error> => {
    const axiosInstance = useAxios();

    return useQuery<UserBvnAndBankAccounts, Error>({
        queryKey: [QUERY_KEYS.KYC_BANK_ACCOUNTS, userId],
        queryFn: async () => {
            const response = await axiosInstance.get(API_KEYS.KYC.BVN_AND_BANK_ACCOUNTS(userId));
            return response.data.data;
        },
        enabled: Boolean(userId),
        staleTime: 5 * 60 * 1000,
        ...options,
    });
};
