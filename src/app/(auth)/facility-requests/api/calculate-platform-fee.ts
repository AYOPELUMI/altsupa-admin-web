import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";

export type PlatformFeeCalculation = number | Record<string, unknown>;

export const useCalculatePlatformFeeApi = (): UseMutationResult<
    PlatformFeeCalculation,
    Error,
    string | number
> => {
    const axiosInstance = useAxios();

    return useMutation<PlatformFeeCalculation, Error, string | number>({
        retry: false,
        mutationFn: async (applicationId) => {
            const response = await axiosInstance.get(
                API_KEYS.APPSETTINGS.CALCULATE_PLATFORM_FEE,
                {
                    params: { applicationId },
                }
            );

            return response.data.data;
        },
    });
};
