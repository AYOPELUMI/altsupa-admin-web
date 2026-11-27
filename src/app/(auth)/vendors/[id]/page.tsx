"use client"

import { useParams, useRouter } from "next/navigation";
import { useGetVendorApi } from "../api/get-vendor";
import { VendorDetailPage } from "./components/VendorDetailPage";
import { Button } from "@/components/ui/button";

const Page = () => {
    const params = useParams();
    const router = useRouter();
    const id = params?.id as string;

    const { data, isLoading, error, refetch } = useGetVendorApi(id);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
                <h2 className="text-2xl font-bold text-destructive">Error Loading Vendor</h2>
                <p className="text-muted-foreground">
                    {error.message || "Failed to load vendor details"}
                </p>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => router.push("/vendors")}>
                        Back to Vendors
                    </Button>
                    <Button onClick={() => refetch()}>Retry</Button>
                </div>
            </div>
        );
    }

    const vendor = data?.data;

    if (!vendor) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-6">
                <h2 className="text-2xl font-bold">Vendor Not Found</h2>
                <p className="text-muted-foreground">
                    The vendor you&apos;re looking for doesn&apos;t exist or has been removed.
                </p>
                <Button onClick={() => router.push("/vendors")}>Back to Vendors</Button>
            </div>
        );
    }

    return <VendorDetailPage vendor={vendor} />;
};

export default Page;
