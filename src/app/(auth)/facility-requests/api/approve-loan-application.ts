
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

    approvalNote: string,
    description: string,
    id: string | number,
    roleName: string,
    type?: string,
    manualSchedule?: {
        [key: string]: string | number | boolean;
    }
    rule?: {
        wkst: string,
        until?: string,
        byhour?: number,
        bymonth?: number[],
        dtstart?: string,
        byminute?: number,
        bysecond?: number,
        bysetpos?: number[],
        byweekno?: number[],
        interval: number,
        byweekday?: string[],
        byyearday?: number[],
        frequency: string,
        bymonthday?: number[]
    }
};
;

export const useApproveLoanApplicationApi = (): UseMutationResult<Response, Error, payload> => {
    const axiosInstance = useAxios(); // ✅ hook inside custom hook

    return useMutation<Response, Error, payload>({
        retry: false,
        mutationFn: async (payload: payload) => {
            const { id, roleName, ...newPayload } = payload;
            const formData = new FormData()
            if (newPayload?.rule != null) formData.append("RuleJson", JSON.stringify(newPayload?.rule))
            if (newPayload?.manualSchedule != null) formData.append("ManualScheduleJson", JSON.stringify(newPayload?.manualSchedule))
            if (newPayload?.type != null) formData.append("Type", newPayload?.type)
            if (newPayload?.approvalNote != null) formData.append("ApprovalNote", newPayload?.approvalNote)
            const res = await axiosInstance.post(`${API_KEYS.LOAN_APPROVAL.LOAN_APPROVAL}/${id}/internal-approval/${roleName}/approve`, formData,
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

