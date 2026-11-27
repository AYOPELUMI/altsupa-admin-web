import { useReducer, useMemo } from "react";
import { set } from "react-hook-form";

export interface SortState {
  id: string;
  desc: boolean | string;
}

export interface UseDataTableOptions {
  initialPage?: number;
  initialPageSize?: number;
  initialSortBy?: string;
  initialSearch?: string;
  initialFilterBy?: Record<string, string>;
  totalItems?: number;
  initialSortDescending?: boolean
}

interface DataTableState {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  sortBy: string;
  globalSearch: string;
  filterBy: Record<string, string>;
  selectedDataIds: Set<string>;
  sortDescending: boolean
}

type DataTableAction =
  | { type: "SET_PAGE"; page: number }
  | { type: "SET_PAGE_SIZE"; pageSize: number }
  | { type: "SET_TOTAL_ITEMS"; totalItems: number }
  | { type: "SET_SORT_BY"; sort: string }
  | { type: "SET_SORT_DESCENDING"; sortDescending: boolean }
  | { type: "SET_GLOBAL_SEARCH"; search: string }
  | { type: "SET_FILTER_BY"; filter: Record<string, string> }
  | { type: "RESET_TABLE"; options: UseDataTableOptions }
  | { type: "SET_SELECTED_DATA_IDS"; selectedIds: Set<string> };

function dataTableReducer(
  state: DataTableState,
  action: DataTableAction
): DataTableState {
  switch (action.type) {
    case "SET_PAGE":
      return { ...state, page: action.page };
    case "SET_PAGE_SIZE":
      return { ...state, pageSize: action.pageSize };
    case "SET_TOTAL_ITEMS":
      return {
        ...state,
        totalItems: action.totalItems,
        totalPages: Math.max(1, Math.ceil(action.totalItems / state.pageSize)),
      };
    case "SET_SORT_BY":
      return { ...state, sortBy: action.sort };
    case "SET_SORT_DESCENDING":
      return { ...state, sortDescending: action.sortDescending };
    case "SET_GLOBAL_SEARCH":
      // Reset page to 1 when global search changes
      return { ...state, globalSearch: action.search, page: 1 };
    case "SET_FILTER_BY":
      // Reset page to 1 when filters change
      return { ...state, filterBy: action.filter, page: 1 };
    case "SET_SELECTED_DATA_IDS":
      return { ...state, selectedDataIds: action.selectedIds };
    case "RESET_TABLE": {
      const {
        initialPage = 1,
        initialPageSize = 10,
        initialSortBy = "createdAt",
        initialSearch = "",
        initialFilterBy = {},
        totalItems = 0,
        initialSortDescending = true
      } = action.options || {};
      return {
        page: initialPage,
        pageSize: initialPageSize,
        totalPages: Math.max(1, Math.ceil(totalItems / initialPageSize)),
        totalItems,
        sortBy: initialSortBy,
        globalSearch: initialSearch,
        filterBy: initialFilterBy,
        selectedDataIds: new Set<string>(),
        sortDescending: initialSortDescending
      };
    }
    default:
      return state;
  }
}

export function useDataTable(options?: UseDataTableOptions) {
  const {
    initialPage = 1,
    initialPageSize = 10,
    initialSortBy = "createdAt",
    initialSearch = "",
    initialFilterBy = {},
    totalItems = 0,
    initialSortDescending = true

  } = options || {};

  const [state, dispatch] = useReducer(dataTableReducer, {
    page: initialPage,
    pageSize: initialPageSize,
    totalPages: Math.max(1, Math.ceil(totalItems / initialPageSize)),
    totalItems,
    sortBy: initialSortBy,
    globalSearch: initialSearch,
    filterBy: initialFilterBy,
    selectedDataIds: new Set<string>(),
    sortDescending: initialSortDescending
  });

  // Memoize paginationProps for use in DataTable
  const paginationProps = useMemo(
    () => ({
      page: state.page,
      pageSize: state.pageSize,
      total: state.totalItems,
      setPage: (page: number) => dispatch({ type: "SET_PAGE", page }),
      setPageSize: (size: number) =>
        dispatch({ type: "SET_PAGE_SIZE", pageSize: size }),
    }),
    [state.page, state.pageSize, state.totalItems]
  );

  // Create a memoized setFilterBy that ensures it's a stable reference
  const setFilterBy = useMemo(
    () => (filter: Record<string, string>) => {
      dispatch({ type: "SET_FILTER_BY", filter });
      console.log({ filter });
    },
    []
  );

  // Create a memoized setGlobalSearch that ensures it's a stable reference
  const setGlobalSearch = useMemo(
    () => (search: string) => {
      dispatch({ type: "SET_GLOBAL_SEARCH", search });
    },
    []
  );

  // Expose all state and actions
  return {
    ...state,
    setPage: (page: number) => dispatch({ type: "SET_PAGE", page }),
    setPageSize: (size: number) =>
      dispatch({ type: "SET_PAGE_SIZE", pageSize: size }),
    setTotalItems: (total: number) =>
      dispatch({ type: "SET_TOTAL_ITEMS", totalItems: total }),
    setSortBy: (sort: string) => dispatch({ type: "SET_SORT_BY", sort }),
    setSortDescending: (sortDescending: boolean) => dispatch({ type: "SET_SORT_DESCENDING", sortDescending }),
    setGlobalSearch,
    setFilterBy,
    setSelectedDataIds: (selectedIds: Set<string>) =>
      dispatch({ type: "SET_SELECTED_DATA_IDS", selectedIds }),
    resetTable: () => dispatch({ type: "RESET_TABLE", options: options || {} }),
    paginationProps,
  };
}