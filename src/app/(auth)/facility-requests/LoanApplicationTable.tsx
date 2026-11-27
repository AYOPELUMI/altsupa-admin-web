import React from "react";
import { columns } from "./column";
import { DataTable } from "@/components/datatable";

import { getUserFilterData } from "./constants";
import PermissionGuard from "@/components/permissions/permission-protected-components";
import { useLoanApplicationHook } from "./hook";
import { useRouter } from "next/navigation";
import { useGetRoleUsersApi } from "../user-management/users/api/get-role-users";
import { useGetRoleByNameApi } from "../user-management/roles/api/get-role-by-name";
import { useGetUsersOnboardingSourceApi } from "../user-management/users/api/get-user-onboarding-source";
import { useGetAllChannelsApi } from "../channels/api/get-all-channels";


const LoanApplicationTable = ({ id }: { id?: string }) => {
  const router = useRouter();
  const hook = useLoanApplicationHook(id);

  const {
    data,
    isLoading,
    pagination,

  } = hook;

  const boRoleName = process.env.NEXT_PUBLIC_BO_NAME ?? "";
  const { data: boRoleData } = useGetRoleByNameApi(boRoleName);
  const boRoleId = boRoleData?.data?.id?.toString() ?? "";
  const { data: onboardingOfficersData } = useGetRoleUsersApi(
    { "filters[role]": boRoleId, paginate: false },
    boRoleId,
    { enabled: !!boRoleId }
  );
  const onboardingOfficerOptions = (onboardingOfficersData?.data ?? []).map(
    (user) => ({
      value: user.id as number,
      label: `${user.firstName} ${user.lastName}`,
    })
  );

  const { data: sources } = useGetUsersOnboardingSourceApi();
  const sourceOptions = (sources ?? []).map((source) => ({
    value: source,
    label: source,
  }));

  const { data: channelsData } = useGetAllChannelsApi({ paginate: false });
  const channelOptions = (channelsData?.data ?? []).map((channel) => ({
    value: channel.id,
    label: channel.name,
  }));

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
        onRowClick={(row) => router.push(`/facility-requests/${row.id}`)}
        onRowDoubleClick={(row) => router.push(`/facility-requests/${row.id}`)}
        tableHeader={{
          isSearchable: true,
          isExportable: true,
          exportAdditionalFields: (row) => {
            const application = row as NonNullable<typeof data>["data"][number];
            return {
              BVN: application.bvn ?? "",
              "Account Number": application.accountNumber ?? "",
            };
          },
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
            title: "Facility Requests",
            filterData: getUserFilterData(onboardingOfficerOptions, sourceOptions, id ? [] : channelOptions),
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

export default LoanApplicationTable;
