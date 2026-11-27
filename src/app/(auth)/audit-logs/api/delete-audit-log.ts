import type { z } from "zod";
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

type payload = number[];

export const useDeleteAuditLogsApi = (): UseMutationResult<
    Response,
    Error,
    payload
> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const res = await axiosInstance.delete(
                `${API_KEYS.AUDIT_LOGS.AUDIT_LOGS}`, { data: payload }
            );
            return res.data;
        },
    });
};
