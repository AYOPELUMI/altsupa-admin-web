"use client"
import { columns } from "./column";
import { DataTable } from "@/components/datatable";

import { getUserFilterData } from "./constants";
import PermissionGuard from "@/components/permissions/permission-protected-components";
import { STATE_KEYS } from "@/constant/state_key";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useRouter } from "next/navigation";
import { useTransactionHook } from "./hook";

const TransactionTable = () => {
  const router = useRouter();
  const hook = useTransactionHook();

  const { data, isLoading, pagination } =
    hook;


  return (
    <>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        paginationProps={{
          total: data?.pagination?.totalCount ?? 0,
          ...pagination,
        }}
        tableHeader={{
          isSearchable: true,
          isExportable: true,
          isFilter: true,
          search: pagination.globalSearch,
          searchQuery(e) {
            pagination.setGlobalSearch(e);
          },
          actionButton: (
            <PermissionGuard requiredPermissions={[]}>
              <div className="flex sm:flex-row flex-col  justify-end gap-4"></div>
            </PermissionGuard>
          ),
          filterProps: {
            title: "Payment",
            filterData: getUserFilterData(),
            onFilter: (e) =>
              pagination.setFilterBy(e as Record<string, string>),
          },
        }}
      />

      {/* <ActionModalCompoenent
                title={`Are you sure want to ${selected?.isDeactivated ? "Activate" : "Deactivate"
                    } ${selected?.firstName} ${selected?.lastName}`}
                detail={"This action is reversible"}
                modalState={actionDisclosure.isOpen}
                setModalState={actionDisclosure.onClose}
                takeAction={handleAction}
                isLoading={actionIsLoading}
            ></ActionModalCompoenent> */}
    </>
  );
};

export default TransactionTable;
