"use client";

import { useMemo } from "react";
import toast from "react-hot-toast";
import { BulkUpload, FieldConfig } from "@/components/create-bulk/create-bulk";
import { useGetAllChannelsApi } from "@/app/(auth)/channels/api/get-all-channels";
import { useCreateTagCategoryBulkApi } from "../api/create-tag-category-bulk";

interface BulkTagCategoryPayload {
    name: string;
    channelName: string;
    description: string;
    tags: string[];
}

export default function BulkTagCategoryPage() {
    const channels = useGetAllChannelsApi({});
    const createBulk = useCreateTagCategoryBulkApi();

    const channelOptions = useMemo(() => {
        return (channels.data?.data ?? []).map((channel) => ({
            label: channel.name,
            value: channel.name,
        }));
    }, [channels.data?.data]);

    const fields: FieldConfig<BulkTagCategoryPayload>[] = [
        { key: "name", label: "Tag Name", type: "text", required: true },
        { key: "description", label: "Description", type: "text", required: true },
        {
            key: "channelName",
            label: "Channel Name",
            type: "select",
            options: channelOptions,
        },
        {
            key: "tags",
            label: "Tags",
            type: "multiselect",
            multiselectSeparator: ";",
        },
    ];

    const sampleData: BulkTagCategoryPayload[] = [
        {
            name: "Electronics Tags",
            description: "Tags for electronic products",
            channelName: "Sample Channel",
            tags: ["new;sale;featured"],
        },
    ];

    return (
        <BulkUpload<BulkTagCategoryPayload>
            title="Bulk Tag Creation"
            description="Upload a CSV file to create multiple tag categories at once. Separate multiple tags with semicolons (;)"
            fields={fields}
            templateFilename="tag_bulk_template.csv"
            templateUrl="/tag_bulk_template.csv"
            sampleData={sampleData}
            onSubmit={async (data) => {
                const response = await createBulk.mutateAsync(data);
                return response;
            }}
            onSuccess={() => toast.success("Tag categories created!")}
        />
    );
}
