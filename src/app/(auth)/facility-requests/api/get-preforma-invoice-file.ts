import { API_KEYS } from "@/constant/apis";
import useAuthStore from "@/store/auth";
import { useRef } from "react";
import toast from "react-hot-toast";


export const useGetProformaInvoice = () => {
    const token = useAuthStore((state) => state.user?.accessToken);

    // Helper function to extract file type from filename
    const extractFileType = (filename: string): string => {
        if (!filename) return 'unknown';

        // Get the file extension
        const extension = filename.split('.').pop()?.toLowerCase() || '';

        // Map common image extensions to their MIME types
        const extensionToType: Record<string, string> = {
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'gif': 'image/gif',
            'webp': 'image/webp',
            'svg': 'image/svg+xml',
            'bmp': 'image/bmp',
            'ico': 'image/x-icon',
            'tiff': 'image/tiff',
            'tif': 'image/tiff',
            "pdf": 'application/pdf'
        };

        return extensionToType[extension] || `image/${extension}` || 'application/octet-stream';
    };
    const fileCacheRef = useRef<Map<string, File>>(new Map());

    // Update the getProformaInvoice function to include caching
    const getProformaInvoice = async (fileName: string) => {
        if (!token || !fileName) {
            toast.error("Login required!");
            return null;
        };

        // Check cache first
        if (fileCacheRef.current.has(fileName)) {
            return fileCacheRef.current.get(fileName) || null;
        }

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_BASE_URL}/${API_KEYS.LOAN_APPLICATION.PROFORMA_INVOICE}/${fileName}`,
                {
                    method: "GET",
                    headers: {
                        Authorization: "Bearer " + token,
                    },
                }
            );

            if (!response.ok) {
                throw new Error('Failed to fetch file');
            }

            const blob = await response.blob();
            let filename = `file-${fileName}`;
            const contentDisposition = response.headers.get('Content-Disposition');
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="(.+)"/);
                if (filenameMatch) {
                    filename = filenameMatch[1];
                }
            }

            // Extract file type from filename
            const fileType = extractFileType(filename);

            // Create file object with extracted type
            const file = new File([blob], filename, {
                type: fileType
            });

            // Cache the file
            fileCacheRef.current.set(fileName, file);

            return file;

        } catch (err) {
            console.error("Error loading file:", err);
            return null;
        }
    };

    return { getProformaInvoice };
};