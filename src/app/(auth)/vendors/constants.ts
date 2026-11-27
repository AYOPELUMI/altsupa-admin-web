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
            name: "isactive",
            label: "Status",
            type: "select",
            options: [
                { value: true, label: "Active" },
                { value: false, label: "Inactive" },
            ],
        },





    ];
};
