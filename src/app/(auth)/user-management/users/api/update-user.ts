import { type UseMutationResult, useMutation } from "@tanstack/react-query";

import { API_KEYS } from "@/constant/apis";
import { UserProfile } from "@/store/auth";
import z from "zod";
import { userSchema } from "./schema";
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

type payload = Partial<UserProfile>;


export const useUpdateUserApi = (): UseMutationResult<
    Response,
    Error,
    payload
> => {
    const axiosInstance = useAxios();
    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload): Promise<Response> => {
            const res = await axiosInstance.put(
                `${API_KEYS.USER.ALLUSER}/${payload.id}`,
                payload
            );
            return res.data;
        },
    });
};
