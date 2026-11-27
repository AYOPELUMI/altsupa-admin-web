import React from "react";
import { columns } from "./column";
import { DataTable } from "@/components/datatable";
import { getUserFilterData } from "./constants";
import PermissionGuard from "@/components/permissions/permission-protected-components";
import { ProductStatus, useProductHook } from "./hook";
import { useProductContext } from "./context/productContext";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { STATE_KEYS } from "@/constant/state_key";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "next/navigation";

// If you don't have a tabs component, you can use this simple implementation
const StatusTabs = ({
  activeStatus,
  onStatusChange
}: {
  activeStatus: string;
  onStatusChange: (status: string | ProductStatus) => void
}) => {
  const statusTabs = [
    { value: "ALL", label: "All Products" },
    { value: "DRAFTED", label: "Draft" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
    { value: "ACTIVE", label: "active" },
    { value: "INACTIVE", label: "Inactive" },
  ];

  return (
    <Tabs value={activeStatus} onValueChange={onStatusChange} className="w-full">
      <TabsList className="">
        {statusTabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};

const ProductTable = ({ id }: { id: string }) => {
  const router = useRouter();
  const hook = useProductHook(id);

  const {
    data,
    isLoading,
    pagination,
    handleDeleteAction,
    handleToggleProductFeature,
    handleToggleProductStatus,
    actionIsLoading,
    status,
    handleApproveProduct,
    handleRejectProduct
  } = hook;

  const { centralState, setSelected, selected, setCentralState } =
    useProductContext();

  return (
    <>
      {STATE_KEYS.DELETE_PRODUCT == centralState && (
        <ConfirmDialog
          title={"Delete product"}
          description={`Do you want to delete product ${selected?.name}?`}
          confirmText={"Delete"}
          cancelText="Cancel"
          loading={actionIsLoading}
          onOpenChange={() => {
            if (centralState) {
              setCentralState(null);
            } else {
              setCentralState(STATE_KEYS.DELETE_PRODUCT);
            }
          }}
          isOpen={centralState == STATE_KEYS.DELETE_PRODUCT}
          onConfirm={async () => {
            try {
              await handleDeleteAction();
            } catch (e) { }
          }}
          buttonText={"Delete Product"}
        />
      )}

      {STATE_KEYS.APPROVE == centralState && (
        <ConfirmDialog
          title={"Approve product"}
          description={`Do you want to approve product ${selected?.name}?`}
          confirmText="Approve"
          cancelText="Cancel"
          loading={actionIsLoading}
          onOpenChange={() => {
            if (centralState) {
              setCentralState(null);
            } else {
              setCentralState(STATE_KEYS.APPROVE);
            }
          }}
          isOpen={centralState == STATE_KEYS.APPROVE}
          onConfirm={async () => {
            try {
              await handleApproveProduct(selected?.id.toString() ?? "");
            } catch (e) { }
          }}
          buttonText={"Delete Product"}
        />
      )}
      {STATE_KEYS.REJECT == centralState && (
        <ConfirmDialog
          title={"Reject product"}
          description={`Do you want to reject product ${selected?.name}?`}
          confirmText="Reject"
          cancelText="Cancel"
          loading={actionIsLoading}
          onOpenChange={() => {
            if (centralState) {
              setCentralState(null);
            } else {
              setCentralState(STATE_KEYS.REJECT);
            }
          }}
          isOpen={centralState == STATE_KEYS.REJECT}
          onConfirm={async () => {
            try {
              await handleRejectProduct(selected?.id.toString() ?? "");
            } catch (e) { }
          }}
          buttonText={"Delete Product"}
        />
      )}
      {STATE_KEYS.DELETE_PRODUCT == centralState && (
        <ConfirmDialog
          title={"Delete product"}
          description={`Do you want to delete product ${selected?.name}?`}
          confirmText={"Delete"}
          cancelText="Cancel"
          loading={actionIsLoading}
          onOpenChange={() => {
            if (centralState) {
              setCentralState(null);
            } else {
              setCentralState(STATE_KEYS.DELETE_PRODUCT);
            }
          }}
          isOpen={centralState == STATE_KEYS.DELETE_PRODUCT}
          onConfirm={async () => {
            try {
              await handleDeleteAction();
            } catch (e) { }
          }}
          buttonText={"Delete Product"}
        />
      )}

      {STATE_KEYS.TOOGLE_FEATURE == centralState && (
        <ConfirmDialog
          title={"Toggle Feature"}
          description={`Do you want to toggle product feature ${selected?.name}?`}
          confirmText={"Toggle"}
          cancelText="Cancel"
          loading={actionIsLoading}
          onOpenChange={() => {
            if (centralState) {
              setCentralState(null);
            } else {
              setCentralState(STATE_KEYS.TOOGLE_FEATURE);
            }
          }}
          isOpen={centralState == STATE_KEYS.TOOGLE_FEATURE}
          onConfirm={async () => {
            try {
              await handleToggleProductFeature(selected?.id?.toString() ?? "");
            } catch (e) { }
          }}
          buttonText={"Toggle"}
        />
      )}

      {/* Status Tabs */}
      <div className="mb-6">
        <StatusTabs
          activeStatus={status.activeStatus}
          onStatusChange={status.setActiveStatus}
        />
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        paginationProps={{
          total: data?.pagination?.totalCount ?? 0,
          ...pagination,
        }}
        onRowClick={(row) => router.push(`/products/${row.id}`)}
        onRowDoubleClick={(row) => router.push(`/products/${row.id}`)}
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
              <div className="flex sm:flex-row flex-col justify-end gap-4">

              </div>
            </PermissionGuard>
          ),
          filterProps: {
            title: "Product",
            filterData: getUserFilterData(),
            onFilter: (e) =>
              pagination.setFilterBy(e as Record<string, string>),
          },
        }}
      />
    </>
  );
};

export default ProductTable;