import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { dateFormatter, formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Referral } from "./api/get-all-referrals";

const columnHelper = createColumnHelper<Referral>();

export const columns: ColumnDef<Referral, any>[] = [
    columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
    }),


    columnHelper.accessor("referredUser", {
        header: "Referred User",
        cell: (info) => {
            return <p className="">{info.getValue().firstName} {info.getValue().lastName}</p>;
        },
    }),
    columnHelper.accessor("referralCode", {
        header: "Referral Code",
        cell: (info) => {
            return <p className="">{info.getValue()}</p>;
        },
    }),

    columnHelper.accessor("referrer", {
        header: "Referrer",
        cell: (info) => {
            return <p className="">{info.getValue().firstName} {info.getValue().lastName}</p>;
        },
    }),

    columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => {
            console.log(info.getValue());

            return <Badge variant={info?.getValue()?.toLowerCase() as any}>{info?.getValue() ?? ""}</Badge>;
        },
    }),

    columnHelper.accessor("createdAt", {
        header: "Created At",
        cell: (info) => {
            return <p className="capitalize">{`${dateFormatter(info?.getValue()) || "-"}`}</p>;
        },
    }),
    // columnHelper.accessor("updatedAt", {
    //     header: "Updated At",
    //     cell: (info) => {
    //         return <p className="capitalize">{`${dateFormatter(info?.getValue()) || "-"}`}</p>;
    //     },
    // }),
    // columnHelper.display({
    //     id: "actions",
    //     header: "Actions",
    //     cell: (data) => <>
    //         <Button variant={"ghost"} size={"sm"} className="cursor-pointer">
    //             <Link href={`/repayments/${data.row.original.id}`}>
    //                 View
    //             </Link>
    //         </Button>
    //     </>,
    // }),
];
