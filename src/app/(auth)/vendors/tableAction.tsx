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
import { Vendor } from "./api/get-all-vendors";
import { useVendorContext } from "./context/vendorContext";
import { useRouter } from "next/navigation";

export const TableAction = ({ data }: { data: Vendor }): React.JSX.Element => {
  const { setCentralState, setSelected } = useVendorContext();
  const router = useRouter();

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
            e.preventDefault();
            setSelected(data);
            router.push(`/vendors/create?id=${data.id}`);
          }}
          // disabled={!data.isActive}
          key="edit-user"
          className="cursor-pointer px-3 py-2 text-sm"
        >
          Update
        </DropdownMenuItem>
        {!data.isActive && (<DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            setSelected({ ...data });
            setCentralState(STATE_KEYS.RETRIEVE);
          }}
          key="delete-vendor"
          className="cursor-pointer px-3 py-2 text-sm"
        >
          Re-activate
        </DropdownMenuItem>)}
        {data.isActive && (<DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            setSelected({ ...data });
            setCentralState(STATE_KEYS.DELETE_VENDOR);
          }}
          key="delete-vendor"
          className="cursor-pointer px-3 py-2 text-sm"
        >
          Delete
        </DropdownMenuItem>)}



      </DropdownMenuContent>
    </DropdownMenu>
  );
};
