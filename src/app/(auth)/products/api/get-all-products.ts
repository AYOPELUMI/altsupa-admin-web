import {
  useQuery,
  UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constant/api-query-key";
import { API_KEYS } from "@/constant/apis";
import { buildUrlQueryParams } from "@/utils/url-func";
import { useAxios } from "@/hooks/useAxios";
import { Vendor } from "../../vendors/api/get-all-vendors";
import { Tag } from "../../configuration/tags/api/get-all-tag-categories";
import { ProductStatus } from "../hook";

interface Response {
  data: Array<Product>;
  pagination: {
    page: number;
    pageSize: number;
    paginate: boolean;
    totalCount: number;
    totalPages: number;
  };
}

export interface Payload {
  page?: number;
  pageSize?: number;
  name: string
  [key: string]: string | number | boolean | undefined;
}

export interface Product {
  id: 0;
  name: "string";
  description: "string";
  price: 0;
  stock: 0;
  filePaths: string[];
  status: ProductStatus;
  state: ProductStatus;
  categoryName: "string";
  createdAt: "2025-10-21T13:36:30.850Z";
  updatedAt: "2025-10-21T13:36:30.850Z";
  isFeatured: boolean;
  categoryId: number;
  vendor?: Vendor;
  vendorId?: number;
  "category": {
    "id": 4,
    "name": "Phones"
  },
  tags?: Tag[]
  channelId?: number,
  channelName?: string,
  channelImage?: string,
  quantity?: number
}
export const useGetAllProductsApi = (
  payload: Payload,
  options?: Omit<UseQueryOptions<Response, Error>, "queryKey" | "queryFn">
): UseQueryResult<Response, Error> => {
  const axiosInstance = useAxios();

  return useQuery<Response, Error>({
    queryKey: [QUERY_KEYS.ALLPRODUCTS, payload],
    queryFn: async () => {
      const { name, ...newPayload } = payload;
      const apiUrl = buildUrlQueryParams(`${API_KEYS.PRODUCT.PRODUCT}/${name}`, newPayload);
      const response = await axiosInstance.get(apiUrl);
      return response.data.data;
    },
    staleTime: 0,
    refetchOnMount: true,
    ...options,
  });
};
