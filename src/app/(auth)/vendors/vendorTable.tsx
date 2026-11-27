import React from "react";
import { columns } from "./column";
import { DataTable } from "@/components/datatable";

import { getUserFilterData } from "./constants";
import PermissionGuard from "@/components/permissions/permission-protected-components";
import { useVendorHook } from "./hooks";
import { useVendorContext } from "./context/vendorContext";
import { STATE_KEYS } from "@/constant/state_key";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const VendorTable = () => {
  const router = useRouter();
  const hook = useVendorHook();

  const { data, isLoading, pagination, handleDeleteAction, handleRestoreAction, actionIsLoading } =
    hook;
  const { centralState, setSelected, selected, setCentralState } =
    useVendorContext();

  return (
    <>
      {STATE_KEYS.DELETE_VENDOR == centralState && (
        <ConfirmDialog
          title={"Deactivate Vendor"}
          description={`Do you want to ? Deactivate Vendor ${selected?.name}?`}
          confirmText={"Deactivate"}
          cancelText="Cancel"
          loading={actionIsLoading}
          onOpenChange={() => {
            if (centralState) {
              setCentralState(null);
            } else {
              setCentralState(STATE_KEYS.DELETE_VENDOR);
            }
          }}
          isOpen={centralState == STATE_KEYS.DELETE_VENDOR}
          onConfirm={async () => {
            //console.log("i am running")
            try {
              await handleDeleteAction();

              // setIsOpen(false); // close after success
            } catch (e) { }
          }}
          buttonText={"Delete Vendor"}
        />
      )}

      {STATE_KEYS.RETRIEVE == centralState && (
        <ConfirmDialog
          title={"Deactivate Vendor"}
          description={`Do you want to ? Deactivate Vendor ${selected?.name}?`}
          confirmText={"Re-activate"}
          cancelText="Cancel"
          loading={actionIsLoading}
          onOpenChange={() => {
            if (centralState) {
              setCentralState(null);
            } else {
              setCentralState(STATE_KEYS.RETRIEVE);
            }
          }}
          isOpen={centralState == STATE_KEYS.RETRIEVE}
          onConfirm={async () => {
            //console.log("i am running")
            try {
              await handleRestoreAction();

              // setIsOpen(false); // close after success
            } catch (e) { }
          }}
          buttonText={"Delete Vendor"}
        />
      )}

      {/* <ModalComponent onOpen={() => {
                if (centralState) {
                    setUserCentralState(null)
                }
                else {
                    setUserCentralState(STATE_KEYS.RESET_PASSWORD)

                }
            }} isOpen={centralState == STATE_KEYS.RESET_PASSWORD} title={'Reset Password'} buttonText={'Reset Password'}>

                <ResetPassword
                    id={selected?.id?.toString() ?? ""}
                />
            </ModalComponent> */}

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        paginationProps={{
          total: data?.pagination?.totalCount ?? 0,
          ...pagination,
        }}
        onRowClick={(row) => router.push(`/vendors/${row.id}`)}
        onRowDoubleClick={(row) => router.push(`/vendors/${row.id}`)}
        tableHeader={{
          isSearchable: true,
          isExportable: true,
          isFilter: true,
          search: pagination.globalSearch,
          sortBy: pagination.sortBy,
          setSortBy: pagination.setSortBy,
          sortDescending: pagination.sortDescending,
          setSortDescending: pagination.setSortDescending,
          searchQuery(e) {
            pagination.setGlobalSearch(e);
          },
          actionButton: (
            <PermissionGuard requiredPermissions={[]}>
              <div className="flex sm:flex-row flex-col  justify-end gap-4">

              </div>
            </PermissionGuard>
          ),
          filterProps: {
            title: "Vendor",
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

export default VendorTable;
