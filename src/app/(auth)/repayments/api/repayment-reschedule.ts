import { useMutation, useQuery } from "@tanstack/react-query";
import { API_KEYS } from "@/constant/apis";
import { useAxios } from "@/hooks/useAxios";
import { QUERY_KEYS } from "@/constant/api-query-key";


type Payload = {
    loanApplicationId: number, scheduleType?: string,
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

export const useRescheduleRepaymentApi = () => {
    const axiosInstance = useAxios();

    return useMutation<Response, Error, Payload>({
        retry: false,
        mutationFn: async (payload: Payload) => {
            const res = await axiosInstance.post(
                `${API_KEYS.REPAYMENT_SCHEDULE.SCHEDULE}/reschedule`, payload
            );
            return res.data;
        },
    });
};
