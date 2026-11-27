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

type payload = {
    name: string,
    description: string,
    price: number,
    stock: number,
    isFeatured: boolean,
    categoryName: string,
    vendorBusinessName: string
    channelName: string
}[];

export const useCreateProductBulkApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const res = await axiosInstance.post(`${API_KEYS.PRODUCT.PRODUCT_BULK}`, payload, { skipErrorToast: true });
            return res.data;
        },
    });
};

