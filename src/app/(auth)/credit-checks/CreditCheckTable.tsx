import React from "react";
import { columns } from "./column";
import { DataTable } from "@/components/datatable";

import { getUserFilterData } from "./constants";
import PermissionGuard from "@/components/permissions/permission-protected-components";
import { useCreditCheckHook } from "./hook";
import { useRouter } from "next/navigation";

const CreditCheckTable = () => {
  const router = useRouter();
  const hook = useCreditCheckHook();

  const {
    data,
    isLoading,
    pagination,

  } = hook;

  return (
    <>
      {/* {STATE_KEYS.DELETE_PRODUCT == centralState && (
        <ConfirmDialog
          title={"Delete Tag Category"}
          description={`Do you want to ? delete tag category ${selected?.name}?`}
          confirmText={"Delete"}
          cancelText="Cancel"
          loading={actionIsLoading}
          onOpenChange={() => {
            if (centralState) {
              setCentralState(null);
            } else {
              setCentralState(STATE_KEYS.RETRIEVE);
            }
          }}
          isOpen={centralState == STATE_KEYS.DELETE_PRODUCT}
          onConfirm={async () => {
            //console.log("i am running")
            try {
              await handleDeleteAction();

              // setIsOpen(false); // close after success
            } catch (e) { }
          }}
          buttonText={"Delete Tag Category"}
        />
      )}
      {STATE_KEYS.RETRIEVE == centralState && (
        <ConfirmDialog
          title={"Retrieve Tag Category"}
          description={`Do you want to ? delete tag category ${selected?.name}?`}
          confirmText={"Retrieve"}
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
              await handleRetrieveAction();

              // setIsOpen(false); // close after success
            } catch (e) { }
          }}
          buttonText={"Retrieve Tag Category"}
        />
      )}
      {STATE_KEYS.TOOGLE_FEATURE == centralState && (
        <ConfirmDialog
          title={"Toggle Feature"}
          description={`Do you want to toogle product feature ${selected?.name}?`}
          confirmText={"Toogle"}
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
            //console.log("i am running")
            try {
              await handleToggleProductFeature(selected?.id?.toString() ?? "");

              // setIsOpen(false); // close after success
            } catch (e) { }
          }}
          buttonText={"Toogle"}
        />
      )} */}

      {/* {STATE_KEYS.ACTIVAITON_USER == centralState && (
                <ConfirmDialog
                    title={selected?.isActive ? "De-activate User" : "Re-activate User"}
                    description={`Do you want to ${selected?.isActive ? "De-activate User" : "Re-activate User"} ${selected?.firstName} ${selected?.lastName}?`}
                    confirmText={selected?.isActive ? "Deactivate" : "Reactivate"}
                    cancelText="Cancel"
                    loading={actionIsLoading}
                    onOpenChange={() => {
                        if (centralState) {
                            setUserCentralState(null)
                        }
                        else {
                            setUserCentralState(STATE_KEYS.ACTIVAITON_USER)

                        }
                    }}
                    isOpen={centralState == STATE_KEYS.ACTIVAITON_USER}
                    onConfirm={async () => {

                        //console.log("i am running")
                        try {
                            selected?.isActive
                                ? await handleDeactivateAction(selected?.id?.toString() ?? "")
                                : await handleActivateAction(selected?.id?.toString() ?? "")

                            // setIsOpen(false); // close after success
                        } catch (e) {

                        }
                    }}
                    buttonText={selected?.isActive ? "De-activate User" : "Re-activate User"}
                />
            )}
            {STATE_KEYS.RE_INVITE_USER == centralState && (
                <ConfirmDialog
                    title={"Re-invite"}
                    description={`Do you want to re-invite user ${selected?.firstName} ${selected?.lastName} ?`}
                    confirmText={"Re-invite"}
                    cancelText="Cancel"
                    loading={actionIsLoading}
                    onOpenChange={() => {
                        if (centralState) {
                            setUserCentralState(null)
                        }
                        else {
                            setUserCentralState(STATE_KEYS.RE_INVITE_USER)

                        }
                    }}
                    isOpen={centralState == STATE_KEYS.RE_INVITE_USER}
                    onConfirm={async () => {

                        //console.log("i am running")
                        try {
                            await handleReInviteUserAction()

                            // setIsOpen(false); // close after success
                        } catch (e) {

                        }
                    }}
                    buttonText={""}
                />
            )} */}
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
        onRowClick={(row) => row.id !== null && router.push(`/credit-checks/${row.id}`)}
        onRowDoubleClick={(row) => row.id !== null && router.push(`/credit-checks/${row.id}`)}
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
            title: "User",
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

export default CreditCheckTable;
