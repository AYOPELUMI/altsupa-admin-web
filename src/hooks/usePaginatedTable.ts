import { useReactTable, getCoreRowModel, getPaginationRowModel, ColumnDef } from "@tanstack/react-table";
import type { PageMeta } from "@/hooks/usePaginatedData";

/**
 * Hook that combines pagination data fetching with tanstack table instance.
 * @param endpoint API endpoint for fetching data (supports paginate)
 * @param columns Column definitions for react-table
 * @returns table instance, loading state, and meta information
 */

/**
 * Hook to create a paginated table instance.
 * @param data Array of data items for the current page
 * @param meta Pagination metadata (page, pageSize, totalPages)
 * @param setPage Function to update page number
 * @param setPageSize Function to update page size
 * @param columns Column definitions for the table
 */
export function usePaginatedTable<T>(
  data: T[],
  meta: PageMeta,
  setPage: (page: number) => void,
  setPageSize: (size: number) => void,
  columns: ColumnDef<T, any>[]
) {
  const table = useReactTable<T>({
    data,
    columns,
    pageCount: meta.totalPages,
  // Configure for server-side pagination
  manualPagination: true,
    state: {
      pagination: {
        pageIndex: meta.page - 1,
        pageSize: meta.pageSize,
      },
    },
    onPaginationChange: (updater) => {
      const newState =
        typeof updater === "function"
          ? updater({ pageIndex: meta.page - 1, pageSize: meta.pageSize })
          : updater;
      // If pageSize changed, update it first (resets page to 1)
      if (newState.pageSize !== meta.pageSize) {
        setPageSize(newState.pageSize);
      }
      // Then update page index
      setPage(newState.pageIndex + 1);
    },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return { table };
}
