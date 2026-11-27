// hooks/use-self-request.ts
import { useMutation } from '@tanstack/react-query';
import { SelfRequestFormData } from '../schema';
import toast from 'react-hot-toast';

interface UseSelfRequestOptions {
    onSuccess?: (data: any) => void;
    onError?: (error: Error) => void;
}

export function useSelfRequest({ onSuccess, onError }: UseSelfRequestOptions = {}) {
    return useMutation({
        mutationFn: async (data: SelfRequestFormData & {
            channelName: string;
            channelId: number;
            contractType: string;
        }) => {
            const formData = new FormData();

            // Append all fields to FormData
            Object.entries(data).forEach(([key, value]) => {
                if (value instanceof File) {
                    formData.append(key, value);
                } else if (typeof value === 'object') {
                    formData.append(key, JSON.stringify(value));
                } else {
                    formData.append(key, String(value));
                }
            });

            const response = await fetch('/api/self-request', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to submit request');
            }

            return response.json();
        },
        onSuccess: (data) => {
            toast.success('Request submitted successfully!');
            onSuccess?.(data);
        },
        onError: (error: Error) => {
            onError?.(error);
        },
    });
}