import { FilterData } from "@/components/datatable/filter";

interface Block {
    id: string | number;
    blockName?: string;
}

interface ChannelOptions {
    value: string | number;
    label: string;
}


export const getTransactionFilterData = (channels: ChannelOptions[]): FilterData[] => {
    return [
        {
            name: "channel",
            label: "Channel",
            type: "select",
            placeholder: "Select Channel",
            options: channels,
        },
        {
            name: "status",
            label: "Status",
            type: "select",
            placeholder: "Select Status",
            options: [
                { label: "Pending", value: "PENDING" },
                { label: "Approved", value: "APPROVED" },
                { label: "Failed", value: "FAILED" },
            ],
        },
        {
            name: "type",
            label: "Type",
            type: "select",
            placeholder: "Select Type",
            options: [
                { label: "Credit", value: "CREDIT" },
                { label: "Debit", value: "DEBIT" },
            ],
        },
        {
            name: "duration",
            label: "Duration",
            type: "select",
            placeholder: "Select Duration",
            options: [
                { label: "Today", value: "today" },
                { label: "This Week", value: "week" },
                { label: "This Month", value: "month" },
                { label: "Last 90 Days", value: "90days" },
                { label: "This Year", value: "year" },
            ],
        },
        {
            name: "startDate",
            label: "Start Date",
            type: "input",
            inputType: "date",
            placeholder: "Select start date",
        },
        {
            name: "endDate",
            label: "End Date",
            type: "input",
            inputType: "date",
            placeholder: "Select end date",
        },
    ];
};
