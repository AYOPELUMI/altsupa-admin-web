import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { API_KEYS } from '@/constant/apis';
import { useAxios } from '@/hooks/useAxios';

export interface CreditCheckExpirySetting {
  unusedExpiryHours: number;
  isEnabled: boolean;
  updatedAt: string;
}

interface Response {
  success: boolean;
  message: string;
  data: CreditCheckExpirySetting;
}

const queryKey = ['credit-check-expiry-setting'] as const;

export function useCreditCheckExpirySetting() {
  const axios = useAxios();
  return useQuery<CreditCheckExpirySetting, Error>({
    queryKey,
    queryFn: async () => {
      const response = await axios.get<Response>(API_KEYS.APPSETTINGS.CREDIT_CHECK_EXPIRY);
      return response.data.data;
    },
  });
}

export function useUpdateCreditCheckExpirySetting() {
  const axios = useAxios();
  const queryClient = useQueryClient();
  return useMutation<CreditCheckExpirySetting, Error, number>({
    mutationFn: async (unusedExpiryHours) => {
      const response = await axios.put<Response>(API_KEYS.APPSETTINGS.CREDIT_CHECK_EXPIRY, { unusedExpiryHours });
      return response.data.data;
    },
    onSuccess: (data) => queryClient.setQueryData(queryKey, data),
  });
}
