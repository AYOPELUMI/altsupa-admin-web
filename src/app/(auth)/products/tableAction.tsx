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
import { Product } from "./api/get-all-products";
import { useProductContext } from "./context/productContext";
import { useParams, useRouter } from "next/navigation";

export const TableAction = ({
    data,
}: {
    data: Product;
}): React.JSX.Element => {
    const { setCentralState, setSelected } = useProductContext()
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
                        router.push(`/products/${data.id}`)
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
                        const channelQuery = data.channelId ? `?channelId=${data.channelId}` : "";
                        router.push(`/configuration/credit-policy${channelQuery}`);
                    }}
                    key="credit-policy"
                    className="cursor-pointer px-3 py-2 text-sm"
                >
                    Credit Policy
                </DropdownMenuItem>
                {channelName && (<>
                    <DropdownMenuItem
                        onSelect={(e) => {
                            e.preventDefault();
                            setSelected(data);
                            router.push(`/products/channel/${channelName}/create?id=${data.id}`);
                        }}
                        // disabled={!data.isActive}
                        key="edit"
                        className="cursor-pointer px-3 py-2 text-sm"
                    >
                        Edit
                    </DropdownMenuItem>

                    {data.status == "DRAFTED" && (<>
                        <DropdownMenuItem
                            onSelect={(e) => {
                                e.preventDefault();
                                setSelected({ ...data });
                                setCentralState(STATE_KEYS.APPROVE);
                            }}
                            key="approve"
                            className="cursor-pointer px-3 py-2 text-sm"
                        >
                            Approve
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onSelect={(e) => {
                                e.preventDefault();
                                setSelected({ ...data });
                                setCentralState(STATE_KEYS.REJECT);
                            }}
                            key="reject"
                            className="cursor-pointer px-3 py-2 text-sm"
                        >
                            Reject
                        </DropdownMenuItem>
                    </>)}
                    {data.status == "APPROVED" && (
                        <DropdownMenuItem
                            onSelect={(e) => {
                                e.preventDefault();
                                setSelected({ ...data });
                                setCentralState(STATE_KEYS.REJECT);
                            }}
                            key="reject"
                            className="cursor-pointer px-3 py-2 text-sm"
                        >
                            Reject
                        </DropdownMenuItem>
                    )}
                    {data.status == "REJECTED" && (
                        <DropdownMenuItem
                            onSelect={(e) => {
                                e.preventDefault();
                                setSelected({ ...data });
                                setCentralState(STATE_KEYS.APPROVE);
                            }}
                            key="approve"
                            className="cursor-pointer px-3 py-2 text-sm"
                        >
                            Approve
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
                        Toggle Feature
                        {/* {data.isActive ? "De-activate User" : "Re-activate User"} */}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={(e) => {
                            e.preventDefault();
                            setSelected({ ...data });
                            setCentralState(STATE_KEYS.DELETE_PRODUCT);
                        }}
                        key="delete"
                        className="cursor-pointer px-3 py-2 text-sm"
                    >
                        Delete
                    </DropdownMenuItem>
                </>
                )}


            </DropdownMenuContent>
        </DropdownMenu>
    );
};
