import { FilterData } from "@/components/datatable/filter";

type SelectOption = {
    label: string;
    value: string | number | boolean;
};

export const getRepaymentFilterData = (
    channels: SelectOption[] = []
): FilterData[] => {
    return [
        {
            name: "loanApplicationId",
            label: "Loan Application ID",
            type: "input",
            inputType: "number",
            placeholder: "Enter loan application ID",
        },
        {
            name: "paymentId",
            label: "Payment ID",
            type: "input",
            inputType: "number",
            placeholder: "Enter payment ID",
        },
        {
            name: "isArchived",
            label: "Archived",
            type: "select",
            placeholder: "Select archive status",
            options: [
                { value: true, label: "Archived" },
                { value: false, label: "Not archived" },
            ],
        },
        {
            name: "isPaid",
            label: "Payment Status",
            type: "select",
            placeholder: "Select payment status",
            options: [
                { value: true, label: "Paid" },
                { value: false, label: "Unpaid" },
            ],
        },
        {
            name: "channelId",
            label: "Channel",
            type: "select",
            placeholder: "Select channel",
            options: channels,
        },
        {
            name: "scheduleFrom",
            label: "Schedule From",
            type: "input",
            inputType: "date",
        },
        {
            name: "scheduleTo",
            label: "Schedule To",
            type: "input",
            inputType: "date",
        },
    ];
};
