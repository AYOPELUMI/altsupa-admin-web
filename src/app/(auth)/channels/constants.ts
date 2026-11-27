import { FilterData } from "@/components/datatable/filter";

interface Block {
    id: string | number;
    blockName?: string;
}

interface Facilities {
    id: string | number;
    name?: string;
}

interface FilterDataProps {
    blocks?: Block[];
    facilities?: Facilities[];
}

export const getUserFilterData = (): FilterData[] => {




    return [

        {
            name: "isActive",
            label: "Status",
            type: "select",
            options: [
                { value: true, label: "Active" },
                { value: false, label: "Inactive" },
            ],
        },
        {
            name: "iscartable",
            label: "Is Cartable",
            type: "select",
            options: [
                { value: true, label: "Cartable" },
                { value: false, label: "inCartable" },
            ],
        },
    ];
};
