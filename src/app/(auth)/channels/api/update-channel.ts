import type { z } from "zod";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { QUERY_KEYS } from "@/constant/api-query-key";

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

type payload = { id: string, formData: FormData }

export const useUpdateChannelApi = (): UseMutationResult<
    Response,
    Error,
    payload
> => {
    const axiosInstance = useAxios();
    const queryClient = useQueryClient();

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const res = await axiosInstance.put(
                `${API_KEYS.CHANNEL.CHANNELS}/${payload.id}`,
                payload.formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );
            return res.data;
        },
        onSuccess: () => {
            // Invalidate channels queries to trigger refetch
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ALLCHANNELS] });
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CHANNEL] });
        },
    });
};
