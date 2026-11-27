import { FilterData } from "@/components/datatable/filter";
import { useGetAllRolesApi } from "../roles/api/get-all-roles";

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
    const { data: roles } = useGetAllRolesApi({ pageSize: 100 })

    const rolesOptions =
        roles?.data?.map((role) => ({
            label: role.name,
            value: role.id.toString(), // Ensure value is string for consistency
        })) || [];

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
            name: "isKycCompleted",
            label: "KYC Verified",
            type: "select",
            options: [
                { value: true, label: "Verified" },
                { value: false, label: "Not Verified" },
            ],
        },
        {
            name: "role",
            label: "Role",
            type: "select",
            options: rolesOptions,
        },
        {
            label: "Account Number",
            name: "accountNumber",
            type: "input"
        }


    ];
};
