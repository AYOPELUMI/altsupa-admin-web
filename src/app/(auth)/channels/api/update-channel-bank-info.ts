import { useMutation, UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { ChannelBankInfo } from "./get-all-channels";

export interface UpdateBankInfoPayload {
    id: string | number;
    bankAccountNumber: string;
}

export interface UpdateBankInfoResponse {
    success: boolean;
    message: string;
    statusCode: number;
    data: {
        id: number;
        bank: ChannelBankInfo;
    };
}

export const useUpdateChannelBankInfoApi = (): UseMutationResult<UpdateBankInfoResponse, Error, UpdateBankInfoPayload> => {
    const axiosInstance = useAxios();
    const queryClient = useQueryClient();

    return useMutation<UpdateBankInfoResponse, Error, UpdateBankInfoPayload>({
        retry: false,
        mutationFn: async ({ id, bankAccountNumber }) => {
            const accountNumber = bankAccountNumber.trim();

            if (!accountNumber) {
                throw new Error("Bank account number is required");
            }

            const formData = new FormData();
            formData.append("bankAccountNumber", accountNumber);

            const response = await axiosInstance.put(
                `${API_KEYS.CHANNEL.CHANNELS}/${id}/bank-info`,
                formData,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                    skipErrorToast: true,
                } as any
            );

            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.ALLCHANNELS] });
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CHANNEL] });
        },
    });
};
