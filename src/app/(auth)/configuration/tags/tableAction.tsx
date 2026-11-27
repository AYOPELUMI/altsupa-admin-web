"use client";
import { SlOptionsVertical } from "react-icons/sl";
import React from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { STATE_KEYS } from "@/constant/state_key";
import { useParams, useRouter } from "next/navigation";
import { TagCategory } from "./api/get-all-tag-categories";
import { useTagCategoryHook } from "./hook";
import { useTagCategoryContext } from "./context/tagCategoryContext";

export const TableAction = ({
    data,
}: {
    data: TagCategory;
}): React.JSX.Element => {
    const { setCentralState, setSelected } = useTagCategoryContext()
    const router = useRouter()
    const params = useParams()
    const channelName = params?.["channelId"];

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <button className="p-2 rounded hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <SlOptionsVertical />
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48 h-fit">
                <DropdownMenuItem
                    onSelect={(e) => {
                        router.push(`/configuration/tags/${data.id}`)
                    }}
                    // disabled={!data.isActive}
                    key="edit-user"
                    className="cursor-pointer px-3 py-2 text-sm"
                >
                    View
                </DropdownMenuItem>

                <DropdownMenuItem
                    onSelect={(e) => {
                        e.preventDefault();
                        setSelected(data);
                        router.push(`/configuration/tags/new?id=${data.id}`);
                    }}
                    // disabled={!data.isActive}
                    key="edit"
                    className="cursor-pointer px-3 py-2 text-sm"
                >
                    Edit
                </DropdownMenuItem>
                {data.status == "ACTIVE" && (<DropdownMenuItem
                    onSelect={(e) => {
                        e.preventDefault();
                        setSelected({ ...data });
                        setCentralState(STATE_KEYS.DELETE_PRODUCT);
                    }}
                    key="delete"
                    className="cursor-pointer px-3 py-2 text-sm"
                >
                    Delete
                </DropdownMenuItem>)}
                {data.status != "ACTIVE" && (
                    <DropdownMenuItem
                        onSelect={(e) => {
                            e.preventDefault();
                            setSelected({ ...data });
                            setCentralState(STATE_KEYS.RETRIEVE);
                        }}
                        key="delete"
                        className="cursor-pointer px-3 py-2 text-sm"
                    >
                        Retrieve
                    </DropdownMenuItem>
                )}
                <DropdownMenuItem
                    onSelect={(e) => {
                        e.preventDefault();
                        setSelected({ ...data });
                        setCentralState(STATE_KEYS.TOOGLE_FEATURE);
                    }}
                    key="toogle-feature"
                    className="cursor-pointer px-3 py-2 text-sm"
                >
                    Toogle Feature
                    {/* {data.isActive ? "De-activate User" : "Re-activate User"} */}
                </DropdownMenuItem>


            </DropdownMenuContent>
        </DropdownMenu>
    );
};
