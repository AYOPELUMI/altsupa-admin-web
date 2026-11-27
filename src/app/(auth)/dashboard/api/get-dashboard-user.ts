import type { z } from "zod";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useAxios } from "@/hooks/useAxios";
import { API_KEYS } from "@/constant/apis";
import { DashboardInterface } from "./get-dashboard-audit";

type Response = DashboardInterface;

export const useDashboardUserApi = (): UseMutationResult<
  Response,
  Error,
  void
> => {
  const axiosInstance = useAxios();

  return useMutation<Response, Error, void>({
    retry: false,
    mutationFn: async () => {
      const res = await axiosInstance.get(
        `${API_KEYS.DASHBOARD.DASHBOARD}/user`
      );
      return res.data;
    },
  });
};
