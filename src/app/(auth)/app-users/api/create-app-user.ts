
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

interface Response {
    data: {
        [key: string]: string | number | boolean;
    };
    error: {
        error: string;
        message?: string;
        success: boolean;
    };
    message: string;
    status: number;
    statusCode: number;
    statusText: string;
}

export interface CreateAppUserPayload {
    firstName: string;
    lastName: string;
    email: string;
    dateOfBirth: string;
    // phone: {
    //     countryCode: string;
    //     number: string;
    // };
    gender: string;
    maritalStatus: string;
    onboardingSource: string;
    bvn: string;
    accountNumber: string;
    isClean?: boolean;
    creditScore?: number;
    eligibleAmount?: number;
    creditLimitExpiresAt?: string;
    creditLimitReason?: string;
    creditLimitReference?: string;
}

export const useCreateAppUserApi = (): UseMutationResult<Response, Error, CreateAppUserPayload> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, CreateAppUserPayload>({
        retry: false,
        mutationFn: async (payload) => {
            const res = await axiosInstance.post(API_KEYS.APPUSER.CREATEUSER, payload);
            return res.data;
        },
    });
};
