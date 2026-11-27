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
            name: "createdAt",
            label: "Created Date Range",
            type: "dateRange",
        },
    ];
};
