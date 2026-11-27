import { useDashboardAuditApi } from "./api/get-dashboard-audit";
import { useDashboardUserApi } from "./api/get-dashboard-user";
import toast from "react-hot-toast";

export const useDashboardHook = () => {
  const audit = useDashboardAuditApi();

  const userStats = useDashboardUserApi();

  const isLoading =
    audit.status === "pending" || userStats.status === "pending";

  if (audit.isError || userStats.isError) {
    toast.error("Failed to load dashboard data");
  }

  return {
    audit: audit.data,
    userStats: userStats.data,
    isLoading,
  };
};

export type UseDashboardHookType = ReturnType<typeof useDashboardHook>;
