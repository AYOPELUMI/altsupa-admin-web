import React from "react";
import { columns } from "../column";
import { DataTable } from "@/components/datatable";
import { getUserFilterData } from "../constants";
import { useMyRequestsHook } from "./hook";
import { useRouter } from "next/navigation";
import { useGetAllChannelsApi } from "../../channels/api/get-all-channels";

const MyRequestsTable = () => {
  const router = useRouter();
  const hook = useMyRequestsHook();

  const { data, isLoading, pagination } = hook;

  const { data: channelsData } = useGetAllChannelsApi({ paginate: false });
  const channelOptions = (channelsData?.data ?? []).map((channel) => ({
    value: channel.id,
    label: channel.name,
  }));

  return (
    <DataTable
      columns={columns}
      data={data?.data || []}
      isLoading={isLoading}
      paginationProps={{
        total: data?.pagination?.totalCount ?? 0,
        ...pagination,
      }}
      onRowClick={(row) => router.push(`/facility-requests/${row.id}`)}
      onRowDoubleClick={(row) => router.push(`/facility-requests/${row.id}`)}
      tableHeader={{
        isSearchable: true,
        isExportable: true,
        isFilter: true,
        search: pagination.globalSearch,
        searchQuery(e) {
          pagination.setGlobalSearch(e);
        },
        filterProps: {
          title: "Filter",
          filterData: getUserFilterData([], [], channelOptions),
          onFilter: (e) =>
            pagination.setFilterBy(e as Record<string, string>),
        },
      }}
    />
  );
};

export default MyRequestsTable;
