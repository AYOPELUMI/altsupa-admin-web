import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

interface Response {
    data: {
        successCount: number;
        failureCount: number;
        successfulUsers: {
            userId: number;
            email: string;
            firstName: string;
            lastName: string;
            generatedPassword: string;
        }[];
        errors: {
            index: number;
            email: string;
            errorMessage: string;
        }[];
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

type payload = {
    firstName: string;
    lastName: string;
    email: string;
    dateOfBirth: string;
    phone: {
        countryCode: string;
        number: string;
    };
    gender: string;
    roleNames: string[];
}[];

export const useCreateUserBulkApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const res = await axiosInstance.post(API_KEYS.USER.USER_BULK, payload);
            return res.data;
        },
    });
};
