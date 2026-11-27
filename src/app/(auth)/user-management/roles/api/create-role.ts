import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { roleSchema } from "../schema";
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

type payload = z.infer<typeof roleSchema>;



export const useCreateRoleApi = (): UseMutationResult<
    Response,
    Error,
    payload
> => {
    const axiosInstance = useAxios();
    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload): Promise<Response> => {
            const res = await axiosInstance.post(API_KEYS.ROLE.ROLE, payload);
            return res.data;

        },
    });
};
