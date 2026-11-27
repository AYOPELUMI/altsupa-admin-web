import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

export type PlatformFeeType = "PERCENTAGE" | "FIXED";

export interface UpdatePlatformFeePayload {
    feeType: PlatformFeeType;
    value: number;
    isActive: boolean;
}

interface Response {
    data: {
        [key: string]: string | number | boolean;
    };
    message: string;
    status: number;
    statusCode: number;
    statusText: string;
}

export const useUpdatePlatformFeeApi = (): UseMutationResult<
    Response,
    Error,
    UpdatePlatformFeePayload
> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, UpdatePlatformFeePayload>({
        retry: false,
        mutationFn: async (payload) => {
            const response = await axiosInstance.put(
                API_KEYS.APPSETTINGS.PLATFORM_FEE,
                payload
            );

            return response.data;
        },
    });
};
