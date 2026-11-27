import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAxios } from "@/hooks/useAxios";

export interface ChannelOwner {
    id: number;
    channelId: number;
    userId: number;
    userName: string;
    email: string;
}

export function useGetChannelOwnerApi(channelId?: string) {
    const api = useAxios();
    return useQuery<ChannelOwner | null>({
        queryKey: ["channel-owner", channelId],
        enabled: Boolean(channelId),
        queryFn: async () => {
            const response = await api.get(`/partner-admin/channels/${channelId}/owner`);
            return response.data.data ?? null;
        },
    });
}

export function useAssignChannelOwnerApi() {
    const api = useAxios();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ channelId, userId }: { channelId: number; userId: number }) => {
            const response = await api.post(`/partner-admin/channels/${channelId}/owner`, { userId });
            return response.data.data as ChannelOwner;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ["channel-owner", variables.channelId.toString()] });
        },
    });
}
