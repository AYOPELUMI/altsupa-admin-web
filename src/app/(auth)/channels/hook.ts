"use client";

import { useDataTable } from "@/components/datatable/useDataTable";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { toast } from "react-hot-toast";
// import { Role } from "@/types/role";
// import z from "zod";
// import { parsePhoneNumber } from "libphonenumber-js";
// import { format, parse } from "date-fns";
// import { UserProfile } from "@/store/auth";
import { useGetAllChannelsApi } from "./api/get-all-channels";
import { useChannelContext } from "./context/channelContextProvider";
import { useToggleChannelStatusApi } from "./api/toggle-channel-status";
import { useToggleChannelFeatureApi } from "./api/toggle-channel-feature";
import toast from "react-hot-toast";
import { useDeactivateChannelApi } from "./api/deactivate-channel";



export const useChannelHook = (id?: string) => {
  const {
    page,
    pageSize,
    globalSearch,
    filterBy,
    setGlobalSearch,
    setPage,
    setPageSize,
    setFilterBy,
  } = useDataTable();

  const pagination = {
    page, pageSize,
    search: globalSearch,
    ...filterBy,
    sortDescending: true
  };
  const { setChannelCentralState, selected } = useChannelContext()


  const users = useGetAllChannelsApi(pagination);
  const toggleFeature = useToggleChannelFeatureApi();
  const toggleStatus = useToggleChannelStatusApi();
  const deactgivateStatus = useDeactivateChannelApi();


  const defaultValue = {
    firstName: "",
    lastName: "",
    email: "",
    role: [],
    dateOfBirth: "",
    phone: ""
  }
  // const form = useForm({
  //   resolver: zodResolver(userSchema),


  // });


  // const {
  //   reset

  // } = form;
  // // In your useUserHook, update the useEffect:
  // useEffect(() => {
  //   let isMounted = true;

  //   const fetchUserData = async () => {
  //     if (selected) {
  //       try {


  //         if (!isMounted) return; // Prevent state updates if unmounted

  //         const value = selected
  //         console.log({ value })
  //         reset({
  //           id: value?.id || "",
  //           firstName: value?.firstName || "",
  //           lastName: value?.lastName || "",
  //           email: value?.email || "",
  //           roleIds: value?.roles?.map((role: Role) => role.id.toString()) || [],
  //           dateOfBirth: value?.dateOfBirth ? format(value.dateOfBirth, "yyyy-MM-dd") : "",
  //           phone: value?.phone ? `${value.phone.countryCode}${value.phone.number}` : defaultValue.phone

  //         });
  //       } catch (error) {
  //         console.error("Failed to fetch user data:", error);
  //         // Handle error appropriately
  //       }
  //     } else {
  //       reset({
  //         id: null,
  //         firstName: "",
  //         lastName: "",
  //         email: "",
  //         roleIds: [],
  //         phone: "",
  //         dateOfBirth: ""
  //       });
  //     }
  //   };

  //   fetchUserData();

  //   return () => {
  //     isMounted = false;
  //   };
  // }, [selected]);

  // const onSubmit = async (value: z.infer<typeof userSchema>) => {
  //   const { ...formData } = value;
  //   try {
  //     const isEdit = !!value.id;
  //     const mutation = isEdit ? updateUser : createUser;

  //     //console.log(typeof value.phone)
  //     const phoneNumber = parsePhoneNumber(value.phone)
  //     const date = (typeof value.dateOfBirth === "string")
  //       ? value.dateOfBirth
  //       : new Intl.DateTimeFormat('en-CA', {
  //         day: '2-digit',
  //         month: '2-digit',
  //         year: 'numeric'
  //       }).format(formData.dateOfBirth as Date);

  //     const payload = {

  //       ...formData,

  //       dateOfBirth: date,
  //       phone: {
  //         countryCode: `+${phoneNumber.countryCallingCode}`,
  //         number: phoneNumber.nationalNumber
  //       },
  //       roleIds: formData.roleIds.map((id) => Number(id))
  //     };


  //     const response = await mutation.mutateAsync({ ...payload } as UserProfile);


  //     toast.success(`User ${isEdit ? "updated" : "created"}!`)
  //     users.refetch();
  //     setChannelCentralState(null)
  //     // roleUsers.refetch()
  //     close();
  //   } catch (error: any) {
  //     const errorMessage =
  //       error?.response?.data?.message ||
  //       error.message ||
  //       "An unexpected error occurred";
  //     console.error("Error submitting form:", errorMessage);
  //     toast.error(errorMessage);
  //   }
  // };

  // const handleDeleteAction = async () => {
  //   try {


  //     const payload = selected?.id ?? 0;

  //     const response = await deleteUser.mutateAsync(payload.toString());

  //     if (response?.statusCode === 400) {
  //       throw new Error(response?.message || "An unexpected error occurred");
  //     }

  //     toast.success("User deleted!")


  //     users.refetch();

  //   } catch (error: any) {
  //     const errorMessage =
  //       error?.response?.data?.message ||
  //       error.message ||
  //       "An unexpected error occurred";
  //     console.error("Error submitting form:", errorMessage);
  //     toast.error(errorMessage);
  //   }
  // };

  const handleToggleFeatureAction = async ({ id, iaFeatured }: { id: string; iaFeatured: boolean; }) => {
    try {


      const response = await toggleFeature.mutateAsync({ id, iaFeatured });
      toast.success(`Channel Feature ${selected?.featureFlag ? "deactivated" : "activated"}!`)
      setChannelCentralState(null)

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

  const handleToggleStatusAction = async (id: string) => {
    try {

      const toggleAction = selected?.status.toLocaleLowerCase() == "active" ? deactgivateStatus : toggleStatus;
      const response = await toggleAction.mutateAsync(id.toString());

      if (response?.statusCode === 400) {
        throw new Error(response?.message || "An unexpected error occurred");
      }


      toast.success(`Channel Feature ${selected?.status ? "deactivated" : "activated"}!`)

      setChannelCentralState(null)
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


  // const handleReInviteUserAction = async () => {
  //   try {


  //     //console.log("ln 014", selected?.id);

  //     await reinviteUser.mutateAsync(selected?.id?.toString() ?? "");


  //     toast.success("User re-invited!")
  //     setChannelCentralState(null)

  //     users.refetch();

  //   } catch (error: any) {
  //     const errorMessage =
  //       error?.response?.data?.message ||
  //       error.message ||
  //       "An unexpected error occurred";
  //     console.error("Error submitting form:", errorMessage);
  //     toast.error(errorMessage);
  //   }
  // };

  return {
    data: users?.data,
    isLoading: users?.isLoading,
    actionIsLoading: toggleFeature.isPending || toggleStatus.isPending,

    pagination: {
      page,
      pageSize,
      setPage,
      setPageSize,
      globalSearch,
      setGlobalSearch,
      setFilterBy,
    },
    handleToggleFeatureAction,
    handleToggleStatusAction
  };
};

export type UseChannelHookType = ReturnType<typeof useChannelHook>;
