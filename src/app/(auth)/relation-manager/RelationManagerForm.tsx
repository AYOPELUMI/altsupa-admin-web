import ModalComponent from '@/components/modals/ModalComponent'
import React, { useMemo, useState } from 'react'
import { relationManagerSchema } from './relation_manager_schema';
import { Controller, FieldValues, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form } from '@/components/ui/form';
import { CustomSelect } from '@/components/form fields/custom-select';
import { useGetAllUsersApi } from '../user-management/users/api/get-all-users';
import { useGetRoleUsersApi } from '../user-management/users/api/get-role-users';
import { useGetRoleByNameApi } from '../user-management/roles/api/get-role-by-name';
import z from 'zod';
import { useAssignUsersToRelationManagerApi } from './api/assign-users-to-relation-manager';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';

const RelationManagerForm = ({ isOpen, onRefresh, toggle }: { isOpen: boolean, onRefresh: () => void, toggle: () => void }) => {
    const assignUser = useAssignUsersToRelationManagerApi()
    const [userSearchQuery, setUserSearchQuery] = useState("");
    const [managerSearchQuery, setManagerSearchQuery] = useState("");
    const usersQuery = useGetAllUsersApi({
        pageSize: 300,
        search: userSearchQuery
    });
    const boRoleName = process.env.NEXT_PUBLIC_BO_NAME ?? "";
    const { data: boRoleData } = useGetRoleByNameApi(boRoleName);
    const boRoleId = boRoleData?.data?.id?.toString() ?? "";
    const managersQuery = useGetRoleUsersApi({
        pageSize: 300,
        search: managerSearchQuery

    }, boRoleId, { enabled: !!boRoleId });

    const users = usersQuery.data?.data ?? [];
    const managers = managersQuery.data?.data ?? [];
    // Memoized user options for initial display
    const userOptions = useMemo(() =>
        users.map((user) => ({
            label: `${user.firstName} ${user.lastName}`,
            value: user.id?.toString() ?? "",
        })),
        [users]
    );

    const managerOptions = useMemo(() =>
        managers.map((user) => ({
            label: `${user.firstName} ${user.lastName}`,
            value: user.id?.toString() ?? "",
        })),
        [managers]
    );

    const form = useForm({
        resolver: zodResolver(relationManagerSchema),
        defaultValues: {
            userIds: [],
            managerId: ""
        }


    });

    // Load options function for react-select async search
    const loadUserOptions = (inputValue: string) => {
        setUserSearchQuery(inputValue);
    };

    const loadManagerOptions = (inputValue: string) => {
        setManagerSearchQuery(inputValue);
    };
    const { handleSubmit, control, setValue, watch, formState: { errors } } = form;



    const baseFieldProps = (name: keyof z.infer<typeof relationManagerSchema>) => ({
        required: true,
        invalid: !!errors[name],
        error: errors[name]?.message ? String(errors[name].message) : undefined,
    });


    const onSubmit = async (data: z.infer<typeof relationManagerSchema>) => {
        try {
            await assignUser.mutateAsync(data)
            toast.success("Users assigned!")
            toggle()
            onRefresh()
        } catch (error) {

        }
    }
    return (
        <div>
            <ModalComponent buttonText={""} onOpen={toggle} isOpen={isOpen} title={"Assign Users to Relationship Manager"} >

                <Form {...form}>
                    <form
                        onSubmit={handleSubmit(onSubmit as SubmitHandler<FieldValues>)}
                        className="mt-6 max-w-full sm:mt-4 pb-8 space-y-6"
                    >
                        <CustomSelect
                            data={managerOptions}
                            value={managerOptions.find(option => option.value === watch("managerId"))?.value || ""}
                            onChange={(value) => {
                                setValue("managerId", value?.toString() ?? "");
                            }}
                            label={"Manager"}
                            selectProp={{
                                isClearable: true,
                                isSearchable: true,
                                onInputChange: loadManagerOptions,
                                isLoading: managersQuery.isLoading,
                            }}
                        />
                        <Controller
                            control={control}
                            name="userIds"
                            render={({ field }) => {
                                // Handle value normalization for both string and array formats


                                return (
                                    <CustomSelect
                                        label="Users"
                                        name="userIds"
                                        control={control}
                                        data={userOptions}
                                        value={field.value}
                                        fieldProp={baseFieldProps("userIds")}
                                        selectProp={{
                                            placeholder: "Select Role",
                                            isMultiple: true,
                                            isClearable: true,
                                            isSearchable: true,
                                            onInputChange: loadUserOptions,
                                            isLoading: usersQuery.isLoading,


                                        }}
                                    />
                                );
                            }}

                        />
                        <div className='flex items-center gap-4 justify-end'>
                            <Button variant={"outline"} disabled={assignUser.isPending}>
                                Cancel
                            </Button>
                            <Button disabled={assignUser.isPending}>
                                Assign
                            </Button>
                        </div>
                    </form>
                </Form>

            </ModalComponent>
        </div>
    )
}

export default RelationManagerForm