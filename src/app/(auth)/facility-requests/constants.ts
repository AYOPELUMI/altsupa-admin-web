import { FilterData } from "@/components/datatable/filter";

export type SelectOption = { label: string; value: string | number | boolean };

export const getUserFilterData = (
    onboardingOfficers: SelectOption[] = [],
    sources: SelectOption[] = [],
    channels: SelectOption[] = []
): FilterData[] => {

    return [

        {
            name: "status",
            label: "internalStatus",
            type: "select",
            options: [
                { value: "draft", label: "DRAFT" },
                { value: "submitted", label: "SUBMITTED" },
                { value: "under_review", label: "UNDER REVIEW" },
                {
                    value: "approved",
                    label: "APPROVED",
                },
                { value: "rejected", label: "REJECTED" },
                {
                    value: "awaiting_user_acceptance",
                    label: "AWAITING USER ACCEPTANCE",
                },
                { value: "user_accepted", label: "USER ACCEPTED" },
                { value: "user_ rejected", label: "USER REJECTED" },
                { value: "disbursed", label: "DISBURSED" },
                { value: "cancelled", label: "CANCELLED" },
            ],
        },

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
            name: "onboardingsource",
            label: "Source",
            type: "select",
            placeholder: "Select Source",
            options: sources,
        },

        {
            name: "creatorId",
            label: "Onboarding Officer",
            type: "select",
            placeholder: "Select Onboarding Officer",
            options: onboardingOfficers,
        },

        {
            name: "startdate",
            label: "Start Date",
            type: "input",
            inputType: "date",
        },

        {
            name: "enddate",
            label: "End Date",
            type: "input",
            inputType: "date",
        },

    ];
};
