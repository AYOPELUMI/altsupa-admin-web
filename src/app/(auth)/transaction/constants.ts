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
                { value: "pending", label: "PENDING" },
                { value: "success", label: "SUCCESS" },
                { value: "failed", label: "FAILED" },
            ],
        },

        {
            name: "category",
            label: "Category",
            type: "select",
            options: [
                { label: 'Product', value: 'PRODUCT' },
                { label: 'Credit Check', value: 'CREDITCHECK' },
                { label: 'Loan', value: 'LOAN' },
                { label: 'Token', value: 'TOKEN' },
                { label: 'Loan Requirement', value: 'LOAN_REQUIREMENT' },
                { label: 'Disbursement', value: 'DISBURSEMENT' },
            ]
        },

        {
            name: "provider",
            label: "Provider",
            type: "select",
            options: [
                { label: 'Paystack', value: 'PAYSTACK' },
                { label: 'Flutterwave', value: 'FLUTTERWAVE' },
                { label: 'AltPay', value: 'ALTPAY' },
                { label: 'Monnify', value: 'MONNIFY' },
                { label: 'Internal Wallet', value: 'INTERNAL_WALLET' },
                { label: 'Manual', value: 'MANUAL' },
                { label: 'Mock', value: 'MOCK' },
            ]
        },
        {
            name: "createdAt",
            label: "Created Date Range",
            type: "dateRange",
        },

    ];
};
