import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { vendorSchema } from "../create/schema";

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

type payload = string
    ;

export const useRestoreVendorApi = (): UseMutationResult<
    Response,
    Error,
    payload
> => {
    const axiosInstance = useAxios();
    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload): Promise<Response> => {
            const res = await axiosInstance.patch(
                `${API_KEYS.VENDOR.VENDOR}/${payload}/restore`,

            );
            return res.data;
        },
    });
};
