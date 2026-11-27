import { FilterData } from "@/components/datatable/filter";

interface Block {
    id: string | number;
    blockName?: string;
}

interface Facilities {
    id: string | number;
    name?: string;
}


export const getUserFilterData = (): FilterData[] => {


    return [

        {
            name: "status",
            label: "Status",
            type: "select",
            options: [
                { value: "COMPLETED", label: "COMPLETED" },
                { value: "PENDING", label: "PENDING" },
                { value: "FAILED", label: "FAILED" },
                { value: "EXPIRED", label: "EXPIRED" },
                { value: "REJECTED", label: "REJECTED" },
            ],
        },





    ];
};
