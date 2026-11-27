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
import toast from "react-hot-toast";
import { useGetAllCategoriesApi } from "./api/get-all-categories";
import { useCategoryContext } from "./context/CategoryContextProvider";
import { categorySchema } from "./new/schema/schema";
import { useCreateCategoryApi } from "./api/create-category";
import { useEditCategoryApi } from "./api/edit-category";
import z from "zod";
import { useRouter } from "next/navigation";
import { useToggleCategoryStatusApi } from "./api/toggle-category-status";
import { UpdateModeEnum } from "chart.js";
import { useDeleteCategoryApi } from "./api/delete-category";
import { useRestoreCategoryApi } from "./api/restore-category";



export const useCategoryHook = (id?: string) => {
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
  const router = useRouter()

  const pagination = {
    page,
    pageSize,
    paginate: true,
    search: globalSearch,
    ...filterBy,
    sortDescending: true
  };
  const { setCategoryCentralState, selected } = useCategoryContext()


  const categories = useGetAllCategoriesApi(pagination);
  const createCatwgory = useCreateCategoryApi();
  const editCategory = useEditCategoryApi()
  const deleteCategory = useDeleteCategoryApi();
  const toggleStatus = useToggleCategoryStatusApi();
  const restoreCategory = useRestoreCategoryApi()


  const onSubmit = async (value: z.infer<typeof categorySchema>) => {
    const { id, ...formData } = value;
    try {
      const isEdit = !!id;

      const mutation = isEdit ? editCategory : createCatwgory;

      // const payload = {

      //   ...formData,

      //   dateOfBirth: date,
      //   phone: {
      //     countryCode: `+${phoneNumber.countryCallingCode}`,
      //     number: phoneNumber.nationalNumber
      //   },
      //   roleIds: formData.roleIds.map((id) => Number(id))
      // };



      // createCatwgory expects formData alone
      const formData = new FormData();

      // Append each field to FormData
      formData.append("ChannelId", value.ChannelId);
      formData.append("Name", value.Name);
      formData.append("Slug", value.Name.toLocaleLowerCase().replace(/\s+/g, ""));
      formData.append("Description", value.Description);
      formData.append("Status", value.Status);
      if (value.Image) {
        formData.append("Image", value.Image);
      }
      const response = await mutation.mutateAsync({ id: id ?? undefined, formData: formData });


      toast.success(`Category ${isEdit ? "updated" : "created"}!`)
      categories.refetch();
      // setChannelCentralState(null)
      // roleUsers.refetch()
      close();
      router.push("/configuration/categories");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error submitting form:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleToggleStatusAction = async () => {
    try {

      const response = await toggleStatus.mutateAsync({ id: selected?.id.toString() ?? "", status: selected?.status.toLocaleLowerCase() != "active" ? "ACTIVE" : "INACTIVE", channelId: selected?.channelId.toString() ?? "" });

      if (response?.statusCode === 400) {
        throw new Error(response?.message || "An unexpected error occurred");
      }


      toast.success(`Category Status ${selected?.status ? "deactivated" : "activated"}!`)

      setCategoryCentralState(null)
      categories.refetch();

    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error deactivating user:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleDeleteAction = async () => {
    try {


      const payload = { id: selected?.id.toString() ?? "", channelId: selected?.channelId.toString() ?? "" }

      const response = await deleteCategory.mutateAsync(payload);

      if (response?.statusCode === 400) {
        throw new Error(response?.message || "An unexpected error occurred");
      }

      toast.success("Category deleted!")


      categories.refetch();
      setCategoryCentralState(null)

    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error submitting form:", errorMessage);
      toast.error(errorMessage);
    }
  };



  const handleRestoreAction = async (id: string) => {
    try {

      const payload = { id: selected?.id.toString() ?? "", channelId: selected?.channelId.toString() ?? "" }

      const response = await restoreCategory.mutateAsync(payload);

      if (response?.statusCode === 400) {
        throw new Error(response?.message || "An unexpected error occurred");
      }


      toast.success(`Channel Feature ${selected?.status ? "deactivated" : "activated"}!`)

      setCategoryCentralState(null)
      categories.refetch();

    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error deactivating user:", errorMessage);
      toast.error(errorMessage);
    }
  };




  return {
    data: categories?.data,
    isLoading: categories?.isLoading,
    actionIsLoading: createCatwgory.isPending || editCategory.isPending || deleteCategory.isPending || restoreCategory.isPending || toggleStatus.isPending,

    pagination: {
      page,
      pageSize,
      setPage,
      setPageSize,
      globalSearch,
      setGlobalSearch,
      setFilterBy,
    },
    onSubmit,
    handleDeleteAction,
    handleRestoreAction,
    handleToggleStatusAction
  };
};

export type UseCategoryHookType = ReturnType<typeof useCategoryHook>;
