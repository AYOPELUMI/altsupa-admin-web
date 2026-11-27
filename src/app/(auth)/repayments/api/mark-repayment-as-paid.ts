import { useMutation, useQuery } from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { QUERY_KEYS } from "@/constant/api-query-key";


type Payload = { id: number | string, formData: FormData };

export const useMarkRepaymentAsPaidApi = () => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, Payload>({
        retry: false,
        mutationFn: async (payload: Payload) => {
            const res = await axiosInstance.post(
                `${API_KEYS.REPAYMENT_SCHEDULE.SCHEDULE}/${payload.id}/mark-paid`, payload.formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
            );
            return res.data;
        },
    });
};
