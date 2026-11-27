"use client"

import { useEffect, useState } from "react";
import { useVendorLogo } from "../../api/get-vendor-logo";
import { Building2 } from "lucide-react";

interface Props {
    logo: string;
    businessName: string;
    size?: "sm" | "lg";
}

export function VendorLogoImage({ logo, businessName, size = "lg" }: Props) {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const { getVendorLogo } = useVendorLogo({ returnImageUrl: true });

    useEffect(() => {
        getVendorLogo(logo).then((url) => {
            if (url) setImageUrl(url as string);
        });
    }, [logo]);

    const dim = size === "lg" ? "h-20 w-20" : "h-10 w-10";
    const iconDim = size === "lg" ? "h-10 w-10" : "h-5 w-5";

    if (!imageUrl) {
        return (
            <div className={`${dim} rounded-full bg-muted flex items-center justify-center border`}>
                <Building2 className={`${iconDim} text-muted-foreground`} />
            </div>
        );
    }

    return (
        <img
            src={imageUrl}
            alt={businessName}
            className={`${dim} rounded-full object-cover border`}
        />
    );
}
