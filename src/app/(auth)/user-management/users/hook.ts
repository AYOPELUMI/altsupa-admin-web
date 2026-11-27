"use client";
import { useEffect, useState } from "react";
import { useGetAllUsersApi } from "./api/get-all-users";
import { useDataTable } from "@/components/datatable/useDataTable";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-hot-toast";
import { useUpdateUserApi } from "./api/update-user";
import { useCreateUserApi } from "./api/create-user";
import { userSchema } from "./api/schema";
import { useDeleteUserApi } from "./api/delete-user";
import { useActivateUserApi } from "./api/activate-user";
import { useDeactivateUserApi } from "./api/deactivate-user";
import { Role } from "@/types/role";
import z from "zod";
import { format, parse } from "date-fns";
import { useUserContext } from "./context/userContextProvider";
import { useReinviteUserApi } from "./api/re-invite-user";
import { UserProfile } from "@/store/auth";
import { useGetRoleUsersApi } from "./api/get-role-users";
import { parseReverseDate } from "@/lib/utils";



export const useUserHook = (id?: string) => {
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
    ...filterBy,
    sortDescending,
    sortBy
  };
  const { setUserCentralState, selected } = useUserContext()


  const users = useGetAllUsersApi(pagination);
  const roleUsers = useGetRoleUsersApi({ ...(id ? { "filters[role]": id } : {}), ...pagination }, id ?? "");
  const createUser = useCreateUserApi();
  const updateUser = useUpdateUserApi();
  const deleteUser = useDeleteUserApi();
  const activateUser = useActivateUserApi();
  const deactivateUser = useDeactivateUserApi();
  const reinviteUser = useReinviteUserApi()


  const defaultValue = {
    firstName: "",
    middleName: "",
    lastName: "",
    email: "",
    portal: "ADMIN",
    role: [],
    dateOfBirth: "",
    phoneCountryCode: "+234",
    phoneNumber: "",
    gender: ""
  }
  const form = useForm({
    resolver: zodResolver(userSchema),


  });


  const {
    reset

  } = form;
  // In your useUserHook, update the useEffect:
  useEffect(() => {
    let isMounted = true;

    const fetchUserData = async () => {
      if (selected) {
        try {


          // Prevent state updates if unmounted

          const value = selected
          console.log({ value })
          reset({
            id: value?.id || "",
            firstName: value?.firstName || "",
            middleName: value?.middleName || "",
            lastName: value?.lastName || "",
            email: value?.email || "",
            portal: value?.roles?.[0]?.portal ?? "ADMIN",
            roleIds: value?.roles?.map((role: Role) => role.id.toString()) || [],
            dateOfBirth: value?.dateOfBirth
              ? format(parse(value.dateOfBirth, "dd-MM-yyyy", new Date()), "yyyy-MM-dd")
              : "",
            phoneCountryCode: value?.phone?.countryCode || "+234",
            phoneNumber: value?.phone?.number || "",
            gender: value?.gender || ""
          });
        } catch (error) {
          console.error("Failed to fetch user data:", error);
          // Handle error appropriately
        }
      } else {
        reset({
          id: null,
          firstName: "",
          middleName: "",
          lastName: "",
          email: "",
          portal: "ADMIN",
          roleIds: [],
          phoneCountryCode: "+234",
          phoneNumber: "",
          dateOfBirth: "",
          gender: ""
        });
      }
    };

    fetchUserData();

    return () => {
      isMounted = false;
    };
  }, [selected]);

  const onSubmit = async (value: z.infer<typeof userSchema>) => {
    const { onboardingSource, ...formData } = value;
    try {
      const isEdit = !!value.id;
      const mutation = isEdit ? updateUser : createUser;

      const date = parseReverseDate(formData.dateOfBirth);
      console.log({ date }, value.dateOfBirth)
      const payload = {
        ...formData,
        ...(formData.portal === "USER" ? { onboardingSource } : {}),
        dateOfBirth: date,
        phone: {
          countryCode: value.phoneCountryCode,
          number: value.phoneNumber
        },
        roleIds: formData.roleIds.map((id) => Number(id))
      };


      const response = await mutation.mutateAsync({ ...payload } as Partial<UserProfile>);


      toast.success(`User ${isEdit ? "updated" : "created"}!`)
      users.refetch();
      setUserCentralState(null)
      reset(defaultValue)
      // roleUsers.refetch()
      close();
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
    roleUsers: roleUsers?.data,
    roleUsersIsLoading: roleUsers.isLoading,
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
