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
                { value: "draft", label: "DRAFT" },
                { value: "submitted", label: "SUBMITTED" },
                { value: "under review", label: "UNDER REVIEW" },
                {
                    value: "approved",
                    label: "APPROVED",
                },
                { value: "rejected", label: "REJECTED" },
                {
                    value: "awaiting user acceptance",
                    label: "AWAITING USER ACCEPTANCE",
                },
                { value: "user accepted", label: "USER ACCEPTED" },
                { value: "user rejected", label: "USER REJECTED" },
                { value: "disbursed", label: "DISBURSED" },
                { value: "cancelled", label: "CANCELLED" },
            ],
        },





    ];
};
