import { useState, useEffect } from "react";
import { AxiosInstance } from "axios";
import { useAxios } from "@/hooks/useAxios";

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/**
 * Hook for fetching paginated data from a given endpoint.
 * @param endpoint API endpoint (e.g., "/users")
 * @param initialPage Initial page number
 * @param initialPageSize Initial page size
 */
export function usePaginatedData<T>(
  endpoint: string,
  initialPage = 1,
  initialPageSize = 10
) {
  const axios: AxiosInstance = useAxios();
  const [data, setData] = useState<T[]>([]);
  const [meta, setMeta] = useState<PageMeta>({
    page: initialPage,
    pageSize: initialPageSize,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState<boolean>(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { page, pageSize } = meta;
      const res = await axios.get(
        `${endpoint}?page=${page}&pageSize=${pageSize}&paginate=true`
      );
      // support raw array responses or paginated responses
      const responseData = res.data;
      let items: T[] = [];
      if (Array.isArray(responseData)) {
        items = responseData;
      } else if (Array.isArray(responseData.data)) {
        items = responseData.data;
      }
      setData(items);
      // update pagination meta
      if (responseData.extra) {
        const extra = responseData.extra;
        setMeta({
          page: extra.page,
          pageSize: extra.pageSize,
          total: extra.total,
          totalPages: extra.totalPages,
        });
      } else {
        // fallback for non-paginated array
        setMeta({
          page: 1,
          pageSize: items.length,
          total: items.length,
          totalPages: 1,
        });
      }
    } catch (err) {
      console.error(`Error fetching paginated data from ${endpoint}:`, err);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch on endpoint change
  useEffect(() => {
    fetchData();
  }, [endpoint]);
  // Fetch when pagination parameters change
  useEffect(() => {
    // Skip initial endpoint fetch
    if (meta.page !== initialPage || meta.pageSize !== initialPageSize) {
      fetchData();
    }
  }, [meta.page, meta.pageSize]);

  const setPage = (page: number) => setMeta((m) => ({ ...m, page }));
  const setPageSize = (pageSize: number) => setMeta((m) => ({ ...m, page: 1, pageSize }));

  return { data, meta, loading, setPage, setPageSize };
}
