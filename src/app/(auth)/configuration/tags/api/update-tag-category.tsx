import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { tagCategorySchema } from "../new/schema";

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

type payload = z.infer<typeof tagCategorySchema>;

export const useUpdateTagCategoryApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const { id, ...newPayload } = payload;
            const res = await axiosInstance.patch(`${API_KEYS.TAG_CATEGORY.TAG_CATEGORY}/${id}`, newPayload);
            return res.data;
        },
    });
};
