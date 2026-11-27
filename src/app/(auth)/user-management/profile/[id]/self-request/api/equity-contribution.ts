import { useMutation, useQuery } from '@tanstack/react-query';

import { API_KEYS } from '@/constant/apis';
import { useAxios } from '@/hooks/useAxios';

export interface EquityContributionRange {
  loanApplicationId: number;
  channelId: number;
  channelName: string;
  purchaseAmount: number;
  usableChannelLimit: number;
  adminConfiguredPercentage: number;
  standardEquityContribution: number;
  minimumRequiredContribution: number;
  requiredTopUp: number;
  additionalContribution: number;
  totalEquityContribution: number;
  facilityAmount: number;
  allowFullEquityContribution: boolean;
  maximumEquityContribution: number;
  isOutrightPurchase: boolean;
  isLimitCovered: boolean;
}

interface EquityResponse {
  success: boolean;
  message: string;
  data: EquityContributionRange;
}

export function useAdminEquityContribution(userId: string | number, applicationId: string | number, enabled = true) {
  const axios = useAxios();
  return useQuery<EquityContributionRange, Error>({
    queryKey: ['admin-equity-contribution', userId, applicationId],
    enabled: enabled && Boolean(userId) && Boolean(applicationId),
    queryFn: async () => {
      const response = await axios.get<EquityResponse>(
        API_KEYS.LOAN_APPLICATION.ADMIN_EQUITY_CONTRIBUTION(userId, applicationId),
      );
      return response.data.data;
    },
  });
}

export function useUpdateAdminEquityContribution() {
  const axios = useAxios();
  return useMutation<EquityContributionRange, Error, { userId: string | number; applicationId: string | number; totalEquityContribution: number }>({
    mutationFn: async ({ userId, applicationId, totalEquityContribution }) => {
      const response = await axios.put<EquityResponse>(
        API_KEYS.LOAN_APPLICATION.ADMIN_EQUITY_CONTRIBUTION(userId, applicationId),
        { totalEquityContribution },
      );
      return response.data.data;
    },
  });
}
