import { FilterData } from "@/components/datatable/filter";
import { SelectOption } from "../../facility-requests/constants";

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
    channels: SelectOption[];
}

export const getUserFilterData = ({ channels }: FilterDataProps): FilterData[] => {




    return [
        ...(channels.length > 0
            ? [
                {
                    name: "channelId",
                    label: "Channel",
                    type: "select" as const,
                    placeholder: "Select Channel",
                    options: channels,
                },
            ]
            : []),
        {
            name: "isActive",
            label: "Status",
            type: "select",
            options: [
                { value: true, label: "Active" },
                { value: false, label: "Inactive" },
            ],
        },
    ];
};
