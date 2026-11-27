"use client";
import { useEffect, useState } from "react";
import { useDataTable } from "@/components/datatable/useDataTable";
import { DefaultValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-hot-toast";
import { format, isValid } from "date-fns";
import { useUserContext } from "../user-management/users/context/userContextProvider";
import { useGetAllAppUsersApi } from "./api/get-all-app-users";
import { useActivateUserApi } from "../user-management/users/api/activate-user";
import { useDeactivateUserApi } from "../user-management/users/api/deactivate-user";
import { useDeleteUserApi } from "../user-management/users/api/delete-user";
import { useReinviteUserApi } from "../user-management/users/api/re-invite-user";
import { useUpdateUserApi } from "../user-management/users/api/update-user";
import { useCreateAppUserApi } from "./api/create-app-user";
import { appUserSchema, AppUserFormValues } from "./api/schema";
import { parseDate, parseReverseDate } from "@/lib/utils";



export const useUserHook = (filter?: any) => {
  const {
    page,
    pageSize,
    globalSearch,
    filterBy,
    setGlobalSearch,
    setPage,
    setPageSize,
    setFilterBy,
    setSortBy,
    sortBy,
    sortDescending,
    setSortDescending
  } = useDataTable();

  const pagination = {
    page,
    pageSize,
    paginate: true,
    search: globalSearch,
    ...{
      ...filter,
      "filters[isSystemUser]": false, ...filterBy
    },
    sortDescending,
    sortBy
  };
  const { setUserCentralState, selected } = useUserContext()


  const users = useGetAllAppUsersApi(pagination);
  const createUser = useCreateAppUserApi();
  const updateUser = useUpdateUserApi();
  const deleteUser = useDeleteUserApi();
  const activateUser = useActivateUserApi();
  const deactivateUser = useDeactivateUserApi();
  const reinviteUser = useReinviteUserApi()


  const defaultValue: DefaultValues<AppUserFormValues> = {
    id: null,
    firstName: "",
    lastName: "",
    email: "",
    dateOfBirth: undefined,
    // phoneCountryCode: "+234",
    // phoneNumber: "",
    gender: "",
    maritalStatus: "SINGLE",
    onboardingSource: "",
    bvn: "",
    accountNumber: "",
    isClean: undefined,
    creditScore: undefined,
    eligibleAmount: undefined,
    creditLimitExpiresAt: undefined,
    creditLimitReason: "",
    creditLimitReference: "",
  }
  const form = useForm<AppUserFormValues>({
    resolver: zodResolver(appUserSchema),
    defaultValues: defaultValue,
  });


  const {
    reset

  } = form;

  const createDateFromParts = (year: number, month: number, day: number) => {
    const parsed = new Date(year, month - 1, day);

    if (
      !isValid(parsed) ||
      parsed.getFullYear() !== year ||
      parsed.getMonth() !== month - 1 ||
      parsed.getDate() !== day
    ) {
      return null;
    }

    return parsed;
  };

  const parseDateOfBirthForForm = (value: Date | string): Date | undefined => {
    if (value instanceof Date) {
      return value;
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [year, month, day] = value.split("-").map(Number);
      const parsed = createDateFromParts(year, month, day);
      return parsed ?? undefined;
    }

    if (/^\d{2}-\d{2}-\d{4}$/.test(value)) {
      const [day, month, year] = value.split("-").map(Number);
      const parsed = createDateFromParts(year, month, day);
      return parsed ?? undefined;
    }

    const fallbackParsed = new Date(value);
    return isValid(fallbackParsed) ? fallbackParsed : undefined;
  };

  // In your useUserHook, update the useEffect:
  useEffect(() => {
    let isMounted = true;

    const fetchUserData = async () => {
      if (selected) {
        try {


          if (!isMounted) return; // Prevent state updates if unmounted

          const value = selected
          console.log({ value })
          reset({
            id: value?.id || "",
            firstName: value?.firstName || "",
            lastName: value?.lastName || "",
            email: value?.email || "",
            dateOfBirth: value?.dateOfBirth ? parseDateOfBirthForForm(String(value.dateOfBirth)) : undefined,
            // phoneCountryCode: value?.phone?.countryCode || "+234",
            // phoneNumber: value?.phone?.number || "",
            gender: value?.gender || "",
            maritalStatus: ["SINGLE", "MARRIED", "DIVORCED", "WIDOWED"].includes(value?.maritalStatus ?? "")
              ? value.maritalStatus as AppUserFormValues["maritalStatus"]
              : "SINGLE",
            onboardingSource: value?.onboardingSource || "",
            bvn: value?.bvn || "",
            accountNumber: value?.bankCredentials?.[0]?.accountNumber || "",
            isClean: undefined,
            creditScore: value?.creditScore,
            eligibleAmount: value?.eligibilityAmount,
            creditLimitExpiresAt: undefined,
            creditLimitReason: "",
            creditLimitReference: "",
          });
        } catch (error) {
          console.error("Failed to fetch user data:", error);
          // Handle error appropriately
        }
      } else {
        reset(defaultValue);
      }
    };

    fetchUserData();

    return () => {
      isMounted = false;
    };
  }, [selected]);

  const onSubmit = async (value: AppUserFormValues) => {
    try {
      const isEdit = !!value.id;
      const payload = {
        firstName: value.firstName,
        lastName: value.lastName,
        email: value.email,
        dateOfBirth: parseReverseDate(value.dateOfBirth),
        // phone: {
        //   countryCode: value.phoneCountryCode,
        //   number: value.phoneNumber
        // },
        gender: value.gender,
        maritalStatus: value.maritalStatus,
        onboardingSource: value.onboardingSource,
        bvn: value.bvn,
        accountNumber: value.accountNumber,
        ...(value.isClean !== undefined ? { isClean: value.isClean } : {}),
        ...(value.creditScore !== undefined ? { creditScore: value.creditScore } : {}),
        ...(value.eligibleAmount !== undefined ? { eligibleAmount: value.eligibleAmount } : {}),
        ...(value.creditLimitExpiresAt ? { creditLimitExpiresAt: value.creditLimitExpiresAt.toISOString() } : {}),
        ...(value.creditLimitReason ? { creditLimitReason: value.creditLimitReason } : {}),
        ...(value.creditLimitReference ? { creditLimitReference: value.creditLimitReference } : {}),
      };

      if (isEdit) {
        await updateUser.mutateAsync({ id: value.id, ...payload } as any);
      } else {
        await createUser.mutateAsync(payload);
      }


      toast.success(`User ${isEdit ? "updated" : "created"}!`)
      users.refetch();
      setUserCentralState(null)
      reset(defaultValue)
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error submitting form:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleDeleteAction = async () => {
    try {


      const payload = selected?.id ?? 0;

      const response = await deleteUser.mutateAsync(payload.toString());

      if (response?.statusCode === 400) {
        throw new Error(response?.message || "An unexpected error occurred");
      }

      toast.success("User deleted!")


      users.refetch();

    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error submitting form:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleActivateAction = async (id: string) => {
    try {


      const response = await activateUser.mutateAsync(id.toString());
      toast.success("User activated!")
      setUserCentralState(null)

      users.refetch();

    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error activating user:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleDeactivateAction = async (id: string) => {
    try {


      const response = await deactivateUser.mutateAsync(id.toString());

      if (response?.statusCode === 400) {
        throw new Error(response?.message || "An unexpected error occurred");
      }


      toast.success("User deactivated!")
      setUserCentralState(null)
      users.refetch();

    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error deactivating user:", errorMessage);
      toast.error(errorMessage);
    }
  };


  const handleReInviteUserAction = async () => {
    try {


      //console.log("ln 014", selected?.id);

      await reinviteUser.mutateAsync(selected?.id?.toString() ?? "");


      toast.success("User re-invited!")
      setUserCentralState(null)

      users.refetch();

    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error submitting form:", errorMessage);
      toast.error(errorMessage);
    }
  };

  return {
    data: users?.data,
    isLoading: users?.isLoading,
    actionIsLoading:
      updateUser.isPending ||
      createUser.isPending ||
      deleteUser.isPending ||
      activateUser.isPending ||
      reinviteUser.isPending ||
      deactivateUser.isPending,
    pagination: {
      page,
      pageSize,
      setPage,
      setPageSize,
      globalSearch,
      setGlobalSearch,
      setFilterBy,
      sortBy,
      setSortBy,
      sortDescending,
      setSortDescending
    },
    form: { ...form, onSubmit, defaultValue },
    handleDeleteAction,
    handleActivateAction,
    handleDeactivateAction,
    handleReInviteUserAction,
  };
};

export type UseUserHookType = ReturnType<typeof useUserHook>;
