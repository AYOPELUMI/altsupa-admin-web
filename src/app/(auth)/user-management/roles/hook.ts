"use client";
import { useEffect, useState } from "react";
import { useDataTable } from "@/components/datatable/useDataTable";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-hot-toast";
import { useUpdateRoleApi } from "./api/update-role";
import { useCreateRoleApi } from "./api/create-role";
import { useDeleteRoleApi } from "./api/delete-role";
import { useGetAllRolesApi } from "./api/get-all-roles";
import { roleSchema } from "./schema";
import z from "zod";
import { Permission } from "@/types/role";
import { useGetARoleApi } from "./api/get-a-role";
import { useUserContext } from "../users/context/userContextProvider";

export const useRoleHook = () => {
  const { selectedRole, setUserCentralState } = useUserContext()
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
    sortBy,
    sortDescending
  };

  const roles = useGetAllRolesApi(pagination);
  const createUser = useCreateRoleApi();
  const updateUser = useUpdateRoleApi();
  const deleteUser = useDeleteRoleApi();
  const role = useGetARoleApi(selectedRole?.id?.toString() ?? "", { enabled: !!selectedRole?.id })


  const form = useForm<z.infer<typeof roleSchema>>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      id: "",
      name: "",
      portal: "ADMIN",
      permissionIds: [] as number[]
    }
  });

  const {
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = form;

  // Enhanced reset logic
  useEffect(() => {
    if (selectedRole) {
      reset({
        id: selectedRole?.id?.toString() || "",
        name: selectedRole?.name ?? "",
        portal: selectedRole?.portal ?? "ADMIN",
        permissionIds: selectedRole?.permissions?.map((permission: Permission) => permission.id) || []
      });
    } else {
      reset({
        id: "",
        name: "",
        portal: "ADMIN",
        permissionIds: []
      });
    }
  }, [selectedRole, reset]);

  // Add helper methods for permission management
  const handlePermissionChange = (permissionId: number, checked: boolean) => {
    const currentPermissions = getValues("permissionIds") || [];

    //console.log({ checked }, { permissionId }, { currentPermissions })

    if (checked) {
      // Add permission if not already present

      setValue("permissionIds", [...currentPermissions, permissionId], {
        shouldDirty: true,
        shouldValidate: true,
      });


    } else {
      // Remove permission
      setValue("permissionIds", currentPermissions.filter(id => id !== permissionId), {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };



  const handleCategoryPermissionChange = (categoryPermissions: number[], checked: boolean) => {
    const currentPermissions = getValues("permissionIds") || [];

    if (checked) {
      // Add all category permissions
      const newPermissions = [...currentPermissions];
      categoryPermissions.forEach(id => {
        if (!newPermissions.includes(id)) {
          newPermissions.push(id);
        }
      });
      setValue("permissionIds", newPermissions, {
        shouldDirty: true,
        shouldValidate: true
      },);
    } else {
      // Remove all category permissions
      setValue("permissionIds", currentPermissions.filter(id => !categoryPermissions.includes(id)), {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  const onSubmit = async (value: z.infer<typeof roleSchema>) => {
    const { id, ...formData } = value;
    try {
      const isEdit = !!id;
      const mutation = isEdit ? updateUser : createUser;

      const payload = {

        ...formData,
        permissions: formData?.permissionIds?.map((permission) => Number(permission))
      };
      //console.log({ payload })
      const response = await mutation.mutateAsync(value);
      if (response?.statusCode === 400) {
        throw new Error(response?.message || "An unexpected error occurred");
      }

      // setSuccessState({
      //   title: "Successful",
      //   detail: `Role ${isEdit ? "updated" : "created"} successfully`,
      //   status: true,
      // });
      toast.success(`role ${isEdit ? "updated" : "created"}!`)
      setUserCentralState(null)
      roles.refetch();
      role.refetch()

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


      const payload = selectedRole;

      await deleteUser.mutateAsync({ id: payload?.id.toString() ?? "" });

      toast.success(`role deleted!`)
      setUserCentralState(null)
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "An unexpected error occurred";
      console.error("Error submitting form:", errorMessage);
      toast.error(errorMessage);
    }
  };

  const isPermissionChecked = (permissionId: number): boolean => {
    const currentPermissions = getValues("permissionIds") || [];
    return currentPermissions.includes(permissionId);
  };

  const isCategoryFullyChecked = (categoryPermissions: number[]): boolean => {
    const currentPermissions = getValues("permissionIds") || [];
    return categoryPermissions.every(id => currentPermissions.includes(id));
  };


  return {
    data: roles?.data,
    isLoading: roles?.isLoading,
    actionIsLoading:
      updateUser.isPending ||
      createUser.isPending ||
      deleteUser.isPending,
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
    form: {
      onSubmit,
      handlePermissionChange,
      handleCategoryPermissionChange,
      isPermissionChecked,
      isCategoryFullyChecked,
      ...form
    },
    selectedRole,
    handleDeleteAction,

  };
};

export type UseRoleHookType = ReturnType<typeof useRoleHook>;
