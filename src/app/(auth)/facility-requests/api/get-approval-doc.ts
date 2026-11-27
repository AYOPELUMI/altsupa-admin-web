import { API_KEYS } from "@/constant/apis";
import { useCallback, useState } from "react";
import toast from "react-hot-toast";

export const useGetApprovalDoc = () => {
    const [isLoading, setIsLoading] = useState(false);

    const getApprovalDoc = useCallback(async (): Promise<File | null> => {
        setIsLoading(true);
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_BASE_URL}/${API_KEYS.PUBLIC.APPROVAL_DOC}`,
                { method: "GET" }
            );

            if (!response.ok) {
                throw new Error('Failed to fetch approval document');
            }

            const blob = await response.blob();
            let filename = 'requirements-form.pdf';
            const contentDisposition = response.headers.get('Content-Disposition');
            if (contentDisposition) {
                const match = contentDisposition.match(/filename="(.+)"/);
                if (match) filename = match[1];
            }

            const contentType = response.headers.get('Content-Type') || 'application/pdf';
            return new File([blob], filename, { type: contentType });
        } catch (err) {
            console.error("Error fetching approval doc:", err);
            toast.error("Failed to load requirements form.");
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { getApprovalDoc, isLoading };
};
