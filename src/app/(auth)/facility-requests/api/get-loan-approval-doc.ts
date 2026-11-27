"use client"

import { API_KEYS } from "@/constant/apis";
import useAuthStore from "@/store/auth";
import { useCallback, useState } from "react";
import toast from "react-hot-toast";

export const useGetLoanApprovalDoc = ({ id, type }: {
    id: string | number,
    type: string,
}) => {
    const [isLoading, setIsLoading] = useState(false);

    const getApprovalDoc = useCallback(async (payload: {
        witnessName: string,
        witnessEmail: string,
        witnessPhone: string
    }): Promise<File | null> => {
        setIsLoading(true);
        try {
            const user = useAuthStore.getState().user;
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_BASE_URL}/${API_KEYS.APPROVAL_DOCUMENT.APPROVAL_DOCUMENT(id, type)}`,
                {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${user?.accessToken}`
                    },
                    body: JSON.stringify(payload)
                }
            );

            if (!response.ok) {
                throw new Error('Failed to fetch approval document');
            }

            const blob = await response.blob();

            // Get filename from Content-Disposition header or use default
            let filename = `${type}-form.docx`; // Changed default to .docx
            const contentDisposition = response.headers.get('Content-Disposition');
            if (contentDisposition) {
                const match = contentDisposition.match(/filename="(.+)"/);
                if (match) filename = match[1];
            }

            // Ensure filename has correct extension if not provided
            if (!filename.toLowerCase().endsWith('.docx')) {
                filename += '.docx';
            }

            const contentType = response.headers.get('Content-Type') ||
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

            return new File([blob], filename, { type: contentType });
        } catch (err) {
            console.error("Error fetching approval doc:", {err});
            toast.error("Failed to load requirements form.");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [id, type]);

    return { getApprovalDoc, isLoading };
};