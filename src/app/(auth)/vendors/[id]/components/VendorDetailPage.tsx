"use client"

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    Building2,
    MapPin,
    User,
    FileText,
    Calendar,
    Hash,
    ArrowLeft,
    Edit,
    ExternalLink,
} from "lucide-react";
import { Vendor } from "../../api/get-all-vendors";
import { VendorLogoImage } from "./VendorLogoImage";
import { VendorProductsTable } from "./VendorProductsTable";

interface Props {
    vendor: Vendor;
}

function InfoRow({ label, value }: { label: string; value?: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-0.5">
            <span className="text-xs text-muted-foreground uppercase tracking-wide">{label}</span>
            <span className="text-sm font-medium">{value ?? "—"}</span>
        </div>
    );
}

export function VendorDetailPage({ vendor }: Props) {
    const router = useRouter();

    const formattedCreatedAt = vendor.createdAt
        ? new Date(vendor.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
        : null;
    const formattedUpdatedAt = vendor.updatedAt
        ? new Date(vendor.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
        : null;

    return (
        <div className="space-y-6 p-6">
            {/* Page Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                    <Button variant="outline" size="sm" onClick={() => router.back()}>
                        <ArrowLeft className="h-4 w-4 mr-1" />
                        Back
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">{vendor.businessName}</h1>
                        <p className="text-sm text-muted-foreground">Vendor Details</p>
                    </div>
                </div>
                <Button onClick={() => router.push(`/vendors/create?id=${vendor.id}`)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Vendor
                </Button>
            </div>

            {/* Top info grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Identity Card */}
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                            Business Identity
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                            {vendor.logo ? (
                                <VendorLogoImage logo={vendor.logo} businessName={vendor.businessName} />
                            ) : (
                                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center border">
                                    <Building2 className="h-8 w-8 text-muted-foreground" />
                                </div>
                            )}
                            <div className="space-y-1">
                                <p className="font-semibold text-base leading-tight">{vendor.businessName}</p>
                                <div className="flex items-center gap-2 flex-wrap">
                                    <Badge variant="outline">{vendor.type}</Badge>
                                    {vendor.isActive ? (
                                        <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                                            Active
                                        </Badge>
                                    ) : (
                                        <Badge variant="secondary">Inactive</Badge>
                                    )}
                                </div>
                            </div>
                        </div>
                        <Separator />
                        <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div>
                                <p className="text-xs text-muted-foreground">Assigned User</p>
                                <p className="text-sm font-medium">{vendor.user?.userName ?? "—"}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Registration Card */}
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                            Registration Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-start gap-2">
                            <Hash className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                            <InfoRow
                                label="Tax Identification Number"
                                value={vendor.taxIdentificationNumber || undefined}
                            />
                        </div>
                        <div className="flex items-start gap-2">
                            <Hash className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                            <InfoRow
                                label="Business Registration Number"
                                value={vendor.businessRegistrationNumber || undefined}
                            />
                        </div>
                        <div className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                            <InfoRow label="Address" value={vendor.address || undefined} />
                        </div>
                    </CardContent>
                </Card>

                {/* Timeline Card */}
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                            Timeline
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-start gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                            <InfoRow label="Created" value={formattedCreatedAt ?? undefined} />
                        </div>
                        <div className="flex items-start gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                            <InfoRow label="Last Updated" value={formattedUpdatedAt ?? undefined} />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Description */}
            {vendor.description && (
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                            Description
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground leading-relaxed">{vendor.description}</p>
                    </CardContent>
                </Card>
            )}

            {/* Documents */}
            {(vendor.cacDocumentUrl || (vendor.otherDocumentsUrls && vendor.otherDocumentsUrls.length > 0)) && (
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                            Documents
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {vendor.cacDocumentUrl && (
                            <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30">
                                <FileText className="h-4 w-4 text-primary shrink-0" />
                                <span className="text-sm font-medium flex-1">CAC Registration Document</span>
                                <a
                                    href={vendor.cacDocumentUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 text-primary text-sm hover:underline"
                                >
                                    View <ExternalLink className="h-3 w-3" />
                                </a>
                            </div>
                        )}
                        {vendor.otherDocumentsUrls?.map((url, i) => (
                            <div key={i} className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30">
                                <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                                <span className="text-sm font-medium flex-1">Additional Document {i + 1}</span>
                                <a
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 text-primary text-sm hover:underline"
                                >
                                    View <ExternalLink className="h-3 w-3" />
                                </a>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}

            {/* Products */}
            <VendorProductsTable vendorId={vendor.id} />
        </div>
    );
}
