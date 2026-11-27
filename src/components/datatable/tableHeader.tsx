import React, { JSX, useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { debounce } from "lodash";

import { ExportIcon, FilterIcon, SearchIcon } from "@/utils/svg";
import { Filter, FilterData } from "./filter";
import Input from "../Input";
import { Popover, PopoverContent } from "../ui/popover";
import { PopoverTrigger } from "@radix-ui/react-popover";
import { Button } from "../ui/button";
import { SortAscIcon, SortDescIcon } from "lucide-react";
import { SortState } from "./useDataTable";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "../ui/dropdown-menu";

export interface ITableHeader {
  isSearchable?: boolean;
  isExportable?: boolean;
  isFilter?: boolean;
  isSortBy?: boolean
  actionButton?: JSX.Element;
  downloadExportDataFunc?: () => Promise<Record<string, unknown>[]>;
  exportAdditionalFields?: (row: unknown) => Record<string, unknown>;
  headerPayload?: any,
  hasPayload?: boolean,
  searchQuery?: (searchValue: string) => void;
  search?: string;
  filterProps?: {
    title?: string;
    filterData?: FilterData[];
    onFilter?: (data: Record<string, unknown>) => void;
  };
  bulkActions?: { label: string; onClick: () => void }[];
  debounceTime?: number; // Optional debounce time in milliseconds
  setSortBy?: (e: string) => void;
  sortBy?: string
  setSortDescending?: (e: boolean) => void;
  sortDescending?: boolean
}


const sortByList: SortState[] = [
  {
    id: "name",
    desc: "Sort by name"
  },
  {
    id: "id",
    desc: "Sort by id"
  },
  {
    id: "createdAt",
    desc: "Sort by created date"
  },
]

export function TableHeader({
  tableHeader,
  handleExport,
  selectedCount = 0,
  selectedData = [],
}: {
  tableHeader?: ITableHeader;
  handleExport: () => void;
  selectedCount?: number;
  selectedData?: any[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [localSearch, setLocalSearch] = useState(
    searchParams?.get("search") || tableHeader?.search || ""
  );

  // Create debounced search function
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      if (tableHeader?.searchQuery) {
        tableHeader.searchQuery(value);
      }

      // Update URL with search parameter
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) {
        params.set("search", value.trim());
        params.set("page", "1");
      } else {
        params.delete("search");

      }

      // Use router.replace to update URL without adding to history for each keystroke
      router.replace(`?${params.toString()}`);
    }, tableHeader?.debounceTime || 300),
    [searchParams]
  );

  // Handle search input change
  const handleSearchChange = (value: string) => {
    setLocalSearch(value);
    debouncedSearch(value);
  };

  // Handle sort change with toggle functionality
  const handleSortChange = (value: string) => {
    if (tableHeader?.setSortBy && tableHeader?.setSortDescending) {
      // If clicking on the same sort field, toggle the sort direction
      if (tableHeader.sortBy === value) {
        tableHeader.setSortDescending(!tableHeader.sortDescending);
      } else {
        // If clicking on a new sort field, set it to ascending by default
        tableHeader.setSortBy(value);
        tableHeader.setSortDescending(true);
      }
    }
  };

  // Get the current sort icon based on state
  const getSortIcon = () => {
    if (!tableHeader?.sortBy) {
      return <SortAscIcon className="h-4 w-4" />;
    }
    return tableHeader.sortDescending ?
      <SortDescIcon className="h-4 w-4" /> :
      <SortAscIcon className="h-4 w-4" />;
  };

  // Get the display text for the current sort
  const getCurrentSortDisplay = () => {
    if (!tableHeader?.sortBy) return "Sort";
    const currentSort = sortByList.find(sort => sort.id === tableHeader.sortBy);
    const direction = tableHeader.sortDescending ? "desc" : "asc";
    return `${currentSort?.desc || 'Sort'} (${direction})`;
  };

  // Clean up debounce on unmount
  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  // Clear search function
  const clearSearch = () => {
    setLocalSearch("");
    debouncedSearch("");
  };

  return (
    <div>
      {/* Bulk Actions Bar - Show when items are selected */}
      {selectedCount > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-blue-900">
                {selectedCount} item{selectedCount > 1 ? "s" : ""} selected
              </span>
              <div className="flex space-x-2">
                {tableHeader?.bulkActions?.map((bulkAction) => (
                  <button
                    key={bulkAction.label}
                    onClick={bulkAction.onClick}
                    className="px-3 py-1 text-xs font-medium text-blue-700 bg-blue-100 hover:bg-blue-200 rounded-md transition-colors"
                  >
                    {bulkAction.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="flex sm:flex-row flex-col items-center md:space-x-2 space-x-0 space-y-2 md:space-y-0 font-semibold text-md mb-4 bg-white">
        {tableHeader?.isSearchable && (
          <div className="relative flex items-center border rounded-md focus-within:ring-2 focus-within:ring-primary w-full sm:w-4/5 my-1.5 mx-1">
            <span className="pl-3 text-gray-400 mt-2">
              <SearchIcon />
            </span>

            <input
              id="searchInput"
              type="text"
              placeholder="Search..."
              value={localSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="px-1 py-2 w-full! !focus:outline-none bg-transparent !focus:ring-0 in-focus-visible:ring-0 border-0"
            />

            {/* Clear search button */}
            {localSearch && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-3 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Clear search"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        )}

        <div className="flex sm:flex-row flex-col justify-end gap-4 w-full pr-1">
          <div className="flex gap-4">
            {tableHeader?.isFilter && (
              <>
                {tableHeader?.filterProps && (
                  <Filter filterProps={tableHeader.filterProps} />
                )}
              </>
            )}

            {(tableHeader?.isSortBy && (
              <DropdownMenu onOpenChange={() => { }}>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon"
                    variant="outline"
                    className="relative"
                    title={getCurrentSortDisplay()}
                  >
                    {getSortIcon()}
                    {tableHeader.sortBy && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full" />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Sort By</DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                      value={tableHeader.sortBy || ""}
                      onValueChange={handleSortChange}
                    >
                      {sortByList.map((sort: SortState) => (
                        <DropdownMenuRadioItem
                          key={sort.id}
                          value={sort.id}
                          className="flex items-center justify-between gap-4"
                        >
                          <span>{sort.desc}</span>
                          {tableHeader.sortBy === sort.id && (
                            <span className="ml-2">
                              {tableHeader.sortDescending ? (
                                <SortDescIcon className="h-3 w-3" />
                              ) : (
                                <SortAscIcon className="h-3 w-3" />
                              )}
                            </span>
                          )}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>

                    {/* Clear sort option */}
                    {tableHeader.sortBy && (
                      <>

                        <DropdownMenuItem
                          onClick={() => {
                            if (tableHeader.setSortBy) {
                              tableHeader.setSortBy("id");
                              tableHeader.setSortDescending?.(false);
                            }
                          }}
                          className="text-red-600 focus:text-red-600"
                        >
                          Clear sort
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            ))}

            {tableHeader?.isExportable && (
              <div
                onClick={handleExport}
                className="flex items-center justify-center w-10 h-10 rounded-md bg-gray-100 hover:bg-gray-200 cursor-pointer"
                title="Export data"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleExport();
                  }
                }}
              >
                <ExportIcon />
              </div>
            )}
          </div>

          {tableHeader?.actionButton && <div>{tableHeader.actionButton}</div>}
        </div>
      </div>
    </div>
  );
}
