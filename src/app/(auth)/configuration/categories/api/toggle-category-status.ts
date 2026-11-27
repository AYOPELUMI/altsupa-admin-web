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

type payload = { id: string; status: string; channelId: string };

export const useToggleCategoryStatusApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios(); // ✅ hook inside custom hook

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const res = await axiosInstance.patch(`${API_KEYS.CATEGORY.CATEGORY}/${payload.id}/status`, {
                channelId: payload.channelId,
                status: payload.status
            });
            return res.data;
        },
    });
};

