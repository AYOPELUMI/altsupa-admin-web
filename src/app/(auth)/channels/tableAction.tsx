"use client";
import { SlOptionsVertical } from "react-icons/sl";
import React from "react";
import { useRouter } from "next/navigation";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useChannelContext } from "./context/channelContextProvider";
import { STATE_KEYS } from "@/constant/state_key";
import { ChannelType } from "./api/get-all-channels";
import PermissionGuard from "@/components/permissions/permission-protected-components";

export const TableAction = ({
    data,
}: {
    data: ChannelType;
}): React.JSX.Element => {
    const { setChannelCentralState, setSelected } = useChannelContext()
    const router = useRouter()


    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <button className="p-2 rounded hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <SlOptionsVertical />
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48 h-fit">
                <PermissionGuard requiredPermissions={["read_channels"]}>
                    <DropdownMenuItem
                        onSelect={(e) => {
                            e.preventDefault();
                            router.push(`/channels/${data.id}`);

                        }}

                        className="cursor-pointer px-3 py-2 text-sm"
                    >
                        View
                    </DropdownMenuItem>
                </PermissionGuard>
                <PermissionGuard requiredPermissions={["put_channels"]}>
                    <DropdownMenuItem
                        onSelect={(e) => {
                            e.preventDefault();
                            setSelected({ ...data });
                            router.push(`/channels/edit/${data.id}`);

                        }}

                        className="cursor-pointer px-3 py-2 text-sm"
                    >
                        Update Channel
                    </DropdownMenuItem>
                </PermissionGuard>
                <PermissionGuard requiredPermissions={["update_channels:reactivate"]}>
                    <DropdownMenuItem
                        onSelect={(e) => {
                            e.preventDefault();
                            setSelected({ ...data });
                            setChannelCentralState(STATE_KEYS.TOGGLE_CHANNEL_STATUS);
                        }}

                        className="cursor-pointer px-3 py-2 text-sm"
                    >
                        {data.status.toLocaleLowerCase() == "active" ? "De-activate channel" : "Re-activate channel"}
                    </DropdownMenuItem>
                </PermissionGuard>
                <PermissionGuard requiredPermissions={["update_channels:feature"]}>

                    <DropdownMenuItem
                        onSelect={(e) => {
                            e.preventDefault();
                            setSelected({ ...data });
                            setChannelCentralState(STATE_KEYS.TOGGLE_CHANNEL_FEATURE);
                        }}

                        className="cursor-pointer px-3 py-2 text-sm"
                    >
                        {data.featureFlag ? "De-activate feature" : "Re-activate feature"}
                    </DropdownMenuItem>
                </PermissionGuard>

            </DropdownMenuContent>
        </DropdownMenu >

    );
};