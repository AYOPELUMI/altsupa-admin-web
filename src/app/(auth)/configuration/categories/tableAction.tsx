"use client";
import { SlOptionsVertical } from "react-icons/sl";
import React from "react";
import { useRouter } from "next/navigation";
import { UserProfile } from "@/store/auth";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { STATE_KEYS } from "@/constant/state_key";
import { Category } from "./api/get-all-categories";
import { useCategoryContext } from "./context/CategoryContextProvider";

export const TableAction = ({
    data,
}: {
    data: Category;
}): React.JSX.Element => {
    const { setCategoryCentralState, setSelected } = useCategoryContext()
    const router = useRouter();


    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <button className="p-2 rounded hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <SlOptionsVertical />
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48 h-fit">
                {/* <DropdownMenuItem
                    onSelect={(e) => {
                        e.preventDefault();
                        setSelected({ ...data });
                        setCategoryCentralState(STATE_KEYS.CREATE_USER);
                    }}
                    disabled={!data.isActive}
                    key="edit-user"
                    className="cursor-pointer px-3 py-2 text-sm"
                >
                    Edit User
                </DropdownMenuItem> */}
                <DropdownMenuItem
                    onSelect={(e) => {
                        e.preventDefault();
                        setSelected({ ...data });
                        // setCategoryCentralState(STATE_KEYS.TOGGLE_CHANNEL_STATUS);
                        router.push(`/configuration/categories/new?id=${data.id}`);
                    }}

                    className="cursor-pointer px-3 py-2 text-sm"
                >
                    Edit Category
                </DropdownMenuItem>
                <DropdownMenuItem
                    onSelect={(e) => {
                        e.preventDefault();
                        setSelected({ ...data });
                        setCategoryCentralState(STATE_KEYS.TOGGLE_CHANNEL_STATUS);
                    }}

                    className="cursor-pointer px-3 py-2 text-sm"
                >
                    {data.status == "ACTIVE" ? "De-activate Category" : "Re-activate Category"}
                </DropdownMenuItem>
                {/* <DropdownMenuItem
                    onSelect={(e) => {
                        e.preventDefault();
                        setSelected({ ...data });
                        setCategoryCentralState(STATE_KEYS.DELETE_PRODUCT);
                    }}

                    className="cursor-pointer px-3 py-2 text-sm"
                >
                    Delete Category
                </DropdownMenuItem>
                <DropdownMenuItem
                    onSelect={(e) => {
                        e.preventDefault();
                        setSelected({ ...data });
                        setCategoryCentralState(STATE_KEYS.TOGGLE_CHANNEL_FEATURE);
                    }}

                    className="cursor-pointer px-3 py-2 text-sm"
                >
                </DropdownMenuItem> */}

            </DropdownMenuContent>
        </DropdownMenu>

    );
};