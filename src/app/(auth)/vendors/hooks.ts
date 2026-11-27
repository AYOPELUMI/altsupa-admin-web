"use client";
import { useDataTable } from "@/components/datatable/useDataTable";
import { toast } from "react-hot-toast";
import z from "zod";
import { useGetAllVendorsApi } from "./api/get-all-vendors";
import { useCreateVendorApi } from "./api/create-vendor";
import { useDeleteVendorApi } from "./api/delete-vendor";
import { useUpdateVendorApi } from "./api/update-vendor";
import { useVendorContext } from "./context/vendorContext";
import { useRouter } from "next/navigation";
import { vendorSchema } from "./create/schema";
import { useRestoreVendorApi } from "./api/restore-vendor";

export const useVendorHook = (id?: string) => {
  const {
    page,
    pageSize,
    globalSearch,
    filterBy,
    setGlobalSearch,
    setPage,
    setPageSize,
    setFilterBy,
    sortBy,
    sortDescending,
    setSortBy,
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
  const { setCentralState, selected } = useVendorContext();
  const router = useRouter();

  const vendors = useGetAllVendorsApi(pagination);
  // const roleUsers = useGetRoleUsersApi(pagination, id ?? "");
  const createVendor = useCreateVendorApi();
  const updateVendor = useUpdateVendorApi();
  const deleteVendor = useDeleteVendorApi();
  const restoreVendor = useRestoreVendorApi();

  const onSubmit = async (value: z.infer<typeof vendorSchema>) => {
    const { id, RegisterationDocument, Logo, ...data } = value;

    try {
      const isEdit = !!id;
      const mutation = isEdit ? updateVendor : createVendor;

      const formData = new FormData();

      // Append basic fields
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (typeof value === 'boolean') {
            formData.append(key, value.toString());
          } else {
            formData.append(key, value as string);
          }
        }
      });

      // Append Logo file if exists
      if (Logo instanceof File) {
        formData.append('Logo', Logo);
      }

      // Append registration documents
      if (RegisterationDocument) {
        // Append CAC Registration file
        if (RegisterationDocument.CacRegisteration instanceof File) {
          formData.append('RegisterationDocument.CacRegisteration',
            RegisterationDocument.CacRegisteration);
        }

        // Append Other documents as array
        if (RegisterationDocument.Others && RegisterationDocument.Others.length > 0) {
          RegisterationDocument.Others.forEach((file, index) => {
            if (file instanceof File) {
              formData.append(`RegisterationDocument.Others[${index}]`, file);
            }
          });
        }
      }
      // Debug: Log all FormData entries
      console.log('FormData entries:');
      for (let [key, val] of formData.entries()) {
        console.log(key, val instanceof File ? `${val.name} (${val.type})` : val);
      }

      const response = await mutation.mutateAsync({
        id: id ?? undefined,
        formData: formData
      });

      toast.success(`Vendor ${isEdit ? "updated" : "created"}!`);
      vendors.refetch();
      setCentralState(null);
      router.push("/vendors");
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

      const response = await deleteVendor.mutateAsync(payload.toString());

      if (response?.statusCode === 400) {
        throw new Error(response?.message || "An unexpected error occurred");
      }

      toast.success("Vendor deleted!");
      setCentralState("");
      vendors.refetch();
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error submitting form:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleRestoreAction = async () => {
    try {
      const payload = selected?.id ?? 0;

      const response = await restoreVendor.mutateAsync(payload.toString());



      toast.success("Vendor Restored!");
      setCentralState("");
      vendors.refetch();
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
    data: vendors?.data,
    isLoading: vendors?.isLoading,
    // roleUsers: roleUsers?.data,
    // roleUsersIsLoading: roleUsers.isLoading,
    actionIsLoading:
      updateVendor.isPending ||
      createVendor.isPending ||
      deleteVendor.isPending || restoreVendor.isPending,
    pagination: {
      page,
      pageSize,
      setPage,
      setPageSize,
      globalSearch,
      setGlobalSearch,
      setFilterBy,
      sortBy,
      sortDescending,
      setSortBy,
      setSortDescending
    },
    handleDeleteAction,
    handleRestoreAction,
    onSubmit,
  };
};

export type UseProductHookType = ReturnType<typeof useVendorHook>;
