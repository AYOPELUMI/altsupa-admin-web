import React, { useMemo, useState, useEffect } from "react";
import { useRoleHook, UseRoleHookType } from "./hook";
import { useGetAllRolesApi } from "../roles/api/get-all-roles";
import { useGetARoleApi } from "./api/get-a-role";
import { DropDownArrow } from "@/utils/svg";
import { Controller } from "react-hook-form";
import ModalComponent from "@/components/modals/ModalComponent";
import { Permission } from "@/types/role";
import FormFieldInput from "@/components/form fields/formFieldInput";
import { useAxios } from "@/hooks/useAxios";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import FormFieldTextArea from "@/components/form fields/formFieldTextArea";
import FormFieldSelect from "@/components/form fields/formFieldSelect";
import { useUserContext } from "../users/context/userContextProvider";
import { STATE_KEYS } from "@/constant/state_key";
import { Input } from "@/components/ui/input";

export function RoleForm() {
    const {
        form,
        actionIsLoading,
    } = useRoleHook();
    const { selectedRole, setUserCentralState, centralState, setSelectedRole } = useUserContext()
    const [permissionSearch, setPermissionSearch] = useState("");
    const {
        control,
        handleSubmit,
        onSubmit,
        watch,
        handlePermissionChange,
        handleCategoryPermissionChange,
        isPermissionChecked,
        isCategoryFullyChecked,
        reset
    } = form;

    const { data } = useGetARoleApi(selectedRole?.id ?? "", { enabled: !!selectedRole?.id });

    useEffect(() => {
        if (data?.data) {
            setSelectedRole({
                ...data?.data,
                id: data.data.id,
            })
        }
    }, [data])

    const [permissions, setPermissions] = useState<Permission[]>([]);

    const isEdit = !!watch("id");
    const activeRowId = selectedRole?.id;

    // Group permissions by category
    const groupPermissions = (permissions: Permission[]) => {
        return permissions.reduce((groups, permission) => {
            const category = permission.permissionString.split(":")[0].split("_")[1];
            if (!groups[category]) {
                groups[category] = [];
            }
            groups[category].push(permission);
            return groups;
        }, {} as Record<string, Permission[]>);
    };

    const axiosInstance = useAxios();

    // Fetch all permissions
    const getPermissions = async () => {
        try {
            const response = await axiosInstance.get("/permissions");
            setPermissions(response.data.data);
        } catch (error) {
            console.error("Error fetching permissions:", error);
        }
    };

    // Fetch permissions on component mount
    useEffect(() => {
        getPermissions();
    }, []);

    const filteredPermissions = useMemo(() => {
        if (!permissionSearch.trim()) return permissions;

        const search = permissionSearch.toLowerCase();

        return permissions.filter((permission) => {
            return (
                permission.permissionString.toLowerCase().includes(search) ||
                permission.description?.toLowerCase().includes(search)
            );
        });
    }, [permissions, permissionSearch]);

    const groupedPermissions = useMemo(
        () => groupPermissions(filteredPermissions),
        [filteredPermissions]
    );

    //console.log(form.control._fields)
    return (
        <ModalComponent
            title={`${isEdit ? "Edit" : "Create"} Role`}
            buttonText={`${isEdit ? "Edit" : "Create"} Role`}
            onOpen={() => {
                if (centralState) {
                    setUserCentralState(null)
                }
                else {
                    setUserCentralState(STATE_KEYS.CREATE_ROLE)

                }
            }}
            isOpen={STATE_KEYS.CREATE_ROLE == centralState}
            variant={"default"}
        >
            <Form {...form}>

                <div className="mt-12 px-6 max-w-full sm:mt-6 pb-12">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 block">
                        {/* Role Name Field */}

                        <FormFieldInput label="Name of Role"
                            name="name"
                            control={control}
                            placeholder="Enter a name" />
                        <FormFieldTextArea label="Description (Optional)"
                            name="description"
                            control={control}
                            placeholder="Enter description" />

                        <FormFieldSelect
                            label="Portal"
                            name="portal"
                            control={control}
                            values={[
                                { value: "ADMIN", label: "ADMIN PORTAL" },
                                { value: "PARTNER", label: "PARTNER PORTAL" },
                                { value: "USER", label: "USER APP" },
                            ]}
                            placeholder="Select role portal"
                            clearable={false}
                        />


                        {/* Permission Menu */}
                        <div className="font-semibold text-md mt-10 mb-4">Permission Menu</div>
                        <div className="mb-6">
                            <Input
                                type="text"
                                value={permissionSearch}
                                onChange={(e) => setPermissionSearch(e.target.value)}
                                placeholder="Search permissions..."
                            />
                        </div>
                        {Object.keys(groupedPermissions).map((category) => {
                            const categoryPermissions = groupedPermissions[category];
                            const categoryPermissionIds = categoryPermissions.map(p => p.id);

                            return (
                                <details
                                    key={category}
                                    className="border border-gray-200 rounded-lg px-4 py-5 relative group mt-4"
                                >
                                    <summary className="flex justify-between items-center text-base font-semibold cursor-pointer">
                                        {category.charAt(0).toUpperCase() + category.slice(1)}{" "}
                                        <span className="transform transition-transform duration-100 group-open:rotate-180">
                                            <DropDownArrow />
                                        </span>
                                    </summary>
                                    <nav className="mt-4 pt-9 pb-6 border-t border-gray-300">
                                        {/* Select All checkbox */}
                                        <div className="mb-4 flex items-center">
                                            <input
                                                type="checkbox"
                                                className="form-checkbox h-4 w-4 text-[#A8353A] border-gray-300 rounded focus:ring-[#A8353A]"
                                                checked={isCategoryFullyChecked(categoryPermissionIds)}
                                                onChange={(e) =>
                                                    handleCategoryPermissionChange(categoryPermissionIds, e.target.checked)
                                                }
                                            />
                                            <span className="ml-3 text-sm font-medium text-gray-700">
                                                Select All{" "}
                                                {category.charAt(0).toUpperCase() + category.slice(1)}{" "}
                                                Permissions
                                            </span>
                                        </div>

                                        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                            {categoryPermissions.map((permission: Permission) => (
                                                <li
                                                    key={permission.id}
                                                    className="flex items-start space-x-3"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        className="form-checkbox h-4 w-4 text-[#A8353A] border-gray-300 rounded focus:ring-[#A8353A]"
                                                        checked={isPermissionChecked(permission.id)}
                                                        onChange={(e) =>
                                                            handlePermissionChange(permission.id, e.target.checked)
                                                        }
                                                    />
                                                    <div className="flex flex-col flex-1">
                                                        <span
                                                            className="text-xs text-gray-700 flex-1 overflow-hidden overflow-ellipsis whitespace-normal"
                                                            title={permission.permissionString}
                                                        >
                                                            {permission.permissionString}
                                                        </span>
                                                        <span
                                                            className="text-xs italic text-gray-500 flex-1 overflow-hidden overflow-ellipsis whitespace-normal"

                                                        >
                                                            {permission?.description || "No Description"}
                                                        </span>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </nav>
                                </details>
                            );
                        })}

                        {/* Hidden ID field for edits */}
                        <Controller
                            name="id"
                            control={control}
                            render={({ field }) => (
                                <input
                                    type="hidden"
                                    {...field}
                                    value={Array.isArray(field.value) ? JSON.stringify(field.value) : field.value}
                                />
                            )}
                        />

                        {/* Permissions array (hidden but managed by React Hook Form) */}
                        <Controller
                            name="permissionIds"
                            control={control}
                            render={({ field, fieldState }) => (
                                <>
                                    <input
                                        type="hidden"
                                        {...field}
                                        value={Array.isArray(field.value) ? JSON.stringify(field.value) : field.value}
                                    />
                                    {fieldState.error?.message && (<p>fieldState.error?.message</p>)}
                                </>
                            )}
                        />

                        <div className="mt-6 flex justify-end">
                            <Button
                                type="submit"
                                disabled={actionIsLoading}
                            // className="block rounded-md bg-[#A8353A] px-4 py-3.5 text-center text-xs font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {actionIsLoading ? "Processing..." : (activeRowId ? "Update Role" : "Create Role")}
                            </Button>
                        </div>
                    </form>
                </div>
            </Form>
        </ModalComponent>
    );
}
