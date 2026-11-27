import {
    useQuery,
    UseQueryOptions,
    type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import useAuthStore from "@/store/auth";

type Response = Blob;

export type Payload = { productId: string; name: string }

// export const useGetAProductImageApi = (
//     payload: Payload,
//     options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
// ): UseQueryResult<Response, Error> => {
//     const axiosInstance = useAxios(); // 

//     return useQuery<Response, Error>({
//         queryKey: [QUERY_KEYS.PRODUCTIMAGE, payload],
//         queryFn: async () => {
//             const apiUrl = `${API_KEYS.PRODUCT.PRODUCT}/${payload.productId}/${payload.name}`;
//             const response = await axiosInstance.get(apiUrl);
//             return response.data.data;
//         },
//         ...options,
//     });
// };

export const useProductImage = ({ returnImageUrl = true }: { returnImageUrl?: boolean }) => {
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
        };

        return extensionToType[extension] || `image/${extension}` || 'application/octet-stream';
    };

    const getProductImage = async (productId: string, fileName: string) => {
        if (!token || !productId || !fileName) return null;
        const name = fileName.startsWith('/') ? fileName : `/${fileName}`;
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_BASE_URL}/product/image${name}`,
                {
                    method: "GET",
                    headers: {
                        Authorization: "Bearer " + token,
                    },
                }
            );

            if (!response.ok) {
                throw new Error('Failed to fetch image');
            }

            const blob = await response.blob();

            if (returnImageUrl) {
                const imageUrl = URL.createObjectURL(blob);
                return imageUrl;
            } else {
                let filename = `image-${fileName}`;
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

                // Return enhanced file object with additional type information
                return file;
            }
        } catch (err) {
            console.error("Error loading image:", err);
            return null;
        }
    };

    return { getProductImage };
};