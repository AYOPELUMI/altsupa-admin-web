import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { TableAction } from "./tableAction";
import { Badge } from "@/components/ui/badge";
import { Vendor } from "./api/get-all-vendors";
import { dateFormatter } from "@/utils/date-formater";

const columnHelper = createColumnHelper<Vendor>();

export const columns : ColumnDef<Vendor, any>[]= [
  columnHelper.accessor("id", {
    header: "ID",
    cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
  }),

  columnHelper.accessor("businessName", {
    header: "Name",
    cell: (info) => <p className="capitalize">{`${info.getValue() || "-"}`}</p>,
  }),
  columnHelper.accessor("description", {
    header: "Description",
    cell: (info) => (
      <p className="capitalize max-w-48 line-clamp-1">{`${info.getValue() || "-"
        }`}</p>
    ),
  }),

  columnHelper.accessor("isActive", {
    header: "isActive",
    cell: (info) => {
      return (
        <Badge
          variant={info.getValue() ? "active" : "inactive"}
          className=""
        >{`${info.getValue() || "false"}`}</Badge>
      );
    },
  }),
  columnHelper.accessor("createdAt", {
    header: "Created At",
    cell: (info) => {
      return (
        <p className="capitalize">{`${dateFormatter(info.getValue()) || "-"
          }`}</p>
      );
    },
  }),
  columnHelper.accessor("updatedAt", {
    header: "Updated At",
    cell: (info) => {
      return (
        <p className="capitalize">{`${dateFormatter(info.getValue()) || "-"
          }`}</p>
      );
    },
  }),
  columnHelper.display({
    id: "actions",
    header: "Actions",
    cell: (data) => <TableAction data={data?.row?.original} />,
  }),
];
