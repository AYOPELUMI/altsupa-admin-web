"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRoleHook, UseRoleHookType } from "./hook";
import { useRouter } from "next/navigation";
import PermissionGuard from "@/components/permissions/permission-protected-components";
import { TrashIcon, TrashIconGray } from "@/utils/svg";
import ViewPermissionModal from "./modals/ViewPermissionModal";
import { useUserContext } from "../users/context/userContextProvider";
import { Role } from "@/types/role";
import { STATE_KEYS } from "@/constant/state_key";
import { Button } from "@/components/ui/button";
import { ButtonWithPermission } from "@/components/permissions/ButtonWithPermission";

export const TableAction = ({
    data,
}: {
    data: Role;
}): React.JSX.Element => {
    const [open, setOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const { } = useRoleHook()
    const { setUserCentralState, setSelectedRole } = useUserContext()
    // Close menu on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        }
        if (open) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [open]);

    return (

        <>
            <div className="flex items-center space-x-2 w-full justify-end">
                <Button

                    variant={"outline"}
                    onClick={() => router.push(`/user-management/${data?.id}`)}

                > View Users</Button>


                <PermissionGuard requiredPermissions={["read_permissions"]}>
                    <ViewPermissionModal id={data.id as number} />
                </PermissionGuard>

                <ButtonWithPermission

                    variant={"outline"}
                    onClick={() => {
                        // toggleActions(row.id);
                        // setUserCentralState("createRole");
                        setSelectedRole({
                            ...data
                        })
                        setUserCentralState(STATE_KEYS.CREATE_ROLE)
                    }}
                    requiredPermissions={[]}
                    className="px-2.5 py-1  text-sm  border border-gray-200 rounded-md"
                >   Edit Role</ButtonWithPermission>

                <PermissionGuard requiredPermissions={["delete_roles"]}>
                    {data.userCount > 0 ? (
                        <div>
                            <TrashIconGray />
                        </div>
                    ) : (
                        <div
                            onClick={() => {
                                setSelectedRole({
                                    ...data
                                })
                                setUserCentralState(STATE_KEYS.DELETE_ROLE)
                            }}
                        >
                            <TrashIcon />
                        </div>
                    )}
                </PermissionGuard>
            </div >
        </>

    );
};
