"use client";
import { SlOptionsVertical } from "react-icons/sl";
import React from "react";
import { useUserHook, UseUserHookType } from "./hook";
import { useRouter } from "next/navigation";
import { UserProfile } from "@/store/auth";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { STATE_KEYS } from "@/constant/state_key";
import { useUserContext } from "../user-management/users/context/userContextProvider";
import PermissionGuard from "@/components/permissions/permission-protected-components";

export const TableAction = ({
    data,
}: {
    data: UserProfile;
}): React.JSX.Element => {
    const { setUserCentralState, setSelected } = useUserContext()
    const router = useRouter()

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <button className="p-2 rounded hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <SlOptionsVertical />
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48 h-fit">
                <PermissionGuard requiredPermissions={["read_users"]}>
                    <DropdownMenuItem
                        onSelect={(e) => {
                            e.preventDefault();
                            setSelected(data);
                            router.push(`/user-management/profile/${data.id}`)
                        }}

                        key="view-user"
                        className="cursor-pointer px-3 py-2 text-sm"
                    >
                        View User
                    </DropdownMenuItem>
                </PermissionGuard>
                <DropdownMenuItem
                    onSelect={(e) => {
                        e.preventDefault();
                        setSelected(data);
                        setUserCentralState(STATE_KEYS.CREATE_USER);
                    }}
                    disabled={!data.isActive}
                    key="edit-user"
                    className="cursor-pointer px-3 py-2 text-sm"
                >
                    Edit User
                </DropdownMenuItem>




                {(<DropdownMenuItem
                    onSelect={(e) => {
                        e.preventDefault();
                        setSelected({ ...data });
                        setUserCentralState(STATE_KEYS.RE_INVITE_USER);
                    }}
                    key="re-invite"
                    className="cursor-pointer px-3 py-2 text-sm"
                >
                    Re-invite User
                </DropdownMenuItem>)}
                <DropdownMenuItem
                    onSelect={(e) => {
                        e.preventDefault();
                        setSelected({ ...data });
                        setUserCentralState(STATE_KEYS.ACTIVAITON_USER);
                    }}
                    key="activate"
                    className="cursor-pointer px-3 py-2 text-sm"
                >
                    {data.isActive ? "De-activate User" : "Re-activate User"}
                </DropdownMenuItem>

            </DropdownMenuContent>
        </DropdownMenu>

    );
};