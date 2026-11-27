"use client";

import { useMemo } from "react";
import toast from "react-hot-toast";
import { BulkUpload, FieldConfig } from "@/components/create-bulk/create-bulk";
import { useGetAllChannelsApi } from "@/app/(auth)/channels/api/get-all-channels";
import { useCreateCategoryBulkApi } from "../api/create-category-bulk";

interface BulkCategoryPayload {
    name: string;
    description: string;
    channelName: string;
}

export default function BulkCategoryPage() {
    const channels = useGetAllChannelsApi({});
    const createBulk = useCreateCategoryBulkApi();

    const channelOptions = useMemo(() => {
        return (channels.data?.data ?? []).map((channel) => ({
            label: channel.name,
            value: channel.name,
        }));
    }, [channels.data?.data]);

    const fields: FieldConfig<BulkCategoryPayload>[] = [
        { key: "name", label: "Category Name", type: "text", required: true },
        { key: "description", label: "Description", type: "text", required: true },
        {
            key: "channelName",
            label: "Channel Name",
            type: "select",
            options: channelOptions,
        },
    ];

    const sampleData: BulkCategoryPayload[] = [
        {
            name: "Electronics",
            description: "Electronic devices and accessories",
            channelName: "Sample Channel",
        },
    ];

    return (
        <BulkUpload<BulkCategoryPayload>
            title="Bulk Category Creation"
            description="Upload a CSV file to create multiple categories at once"
            fields={fields}
            templateFilename="product_category_bulk_template.csv"
            templateUrl="/product_category_bulk_template.csv"
            sampleData={sampleData}
            onSubmit={async (data) => {
                const response = await createBulk.mutateAsync(data);
                return response;
            }}
            onSuccess={() => toast.success("Categories created!")}
        />
    );
}
