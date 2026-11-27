import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { QUERY_KEYS } from "@/constant/api-query-key";

interface Response {
    data: {
        [key: string]: string | number | boolean;
    };
    message: string;
    statusCode: number;
    success: boolean;
}

export const useCreateChannelApi = (): UseMutationResult<
    Response,
    Error,
    FormData
> => {
    const axiosInstance = useAxios();
    const queryClient = useQueryClient();

    return useMutation<Response, Error, FormData>({
        retry: false,
        mutationFn: async (formData: FormData) => {
            const res = await axiosInstance.post(
                API_KEYS.CHANNEL.CHANNELS,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ALLCHANNELS] });
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CHANNEL] });
        },
    });
};
