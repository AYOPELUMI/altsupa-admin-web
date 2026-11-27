import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { useAxios } from "@/hooks/useAxios";
import { API_KEYS } from "@/constant/apis";

interface Response {
    data: {
        [key: string]: string | number | boolean;
        paymentStatus: string,
        loanStatus: string,
        isDisbursed: boolean,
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
    transferReference: string,
    id: string | number
};

export const useVerifyDisburseLoanApplicationApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, payload>({
        mutationFn: async ({ id, transferReference }) => {
            const res = await axiosInstance.post(`${API_KEYS.LOAN_APPROVAL.LOAN_APPROVAL}/${id}/disburse/verify`, { transferReference }, { skipErrorToast: true } as any);
            return res.data;
        },
    });
};

