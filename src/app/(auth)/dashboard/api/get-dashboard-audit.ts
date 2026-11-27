import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useAxios } from "@/hooks/useAxios";
import { API_KEYS } from "@/constant/apis";

type Response = DashboardInterface;

type payload = { startDate: string; endDate: string };

export interface DashboardInterface {
  totalRequests?: number;
  successCount?: number;
  failureCount?: number;
  successRate?: number;
  userAgentStats?: Record<string, number | string>;
  topExceptions?: Record<string, number | string>;
  totalUsers?: number;
  totalSystemUsers?: number;
  totalAppUsers?: number;
  roleDistribution?: Record<string, number>;
}

export const useDashboardAuditApi = (): UseMutationResult<
  Response,
  Error,
    payload
  
> => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, payload>({
    retry: false,
    mutationFn: async (payload: payload) => {
      const res = await axiosInstance.get(
        `${API_KEYS.DASHBOARD.DASHBOARD}/audit`
      );
      return res.data;
    },
  });
};
