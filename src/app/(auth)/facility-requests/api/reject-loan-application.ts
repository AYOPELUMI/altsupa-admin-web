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

    rejectionReason: string,
    notes: string,
    id: string | number,
    roleName: string

};
;

export const useRejectLoanApplicationApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios(); // ✅ hook inside custom hook

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const { id, roleName, ...newPayload } = payload;
            const formData = new FormData()

            if (newPayload?.rejectionReason != null) formData.append("RejectionReason", newPayload?.rejectionReason)
            if (newPayload?.notes != null) formData.append("Notes", newPayload?.notes)
            const res = await axiosInstance.post(`${API_KEYS.LOAN_APPROVAL.LOAN_APPROVAL}/${id}/internal-approval/${roleName}/reject`, formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );
            return res.data;
        },
    });
};

